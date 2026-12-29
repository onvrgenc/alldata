import "server-only";
import { alanAdi, herkeseAcikIp } from "./adres";
import { dns, ipBul, iste, kayit, sertifikaAdlari, tlsDene, type Yanit } from "./ag";
import { olculemedi, dkim, dmarc, dnsKontrol, kontrol, mtaSts, notla, sayfaCoz, spf, tlsKontrol, tlsRpt, varlikKontrol, webKontrol, type Sayfa } from "./kural";
import { altAlanTara, dosyaTara, engelNedeni, gez, gezKontrol, Istemci, yazilimTara, type Gezi } from "./derin";
import { etkinTara, girisAra } from "./etkin";
import type { Bilgi, Giris, Kontrol, ModulKod, Olay, Sayfa as GezilenSayfa, Varlik } from "./tur";

const DKIM = ["default", "google", "selector1", "selector2", "k1", "k2", "s1", "s2", "mail", "dkim", "smtp", "zoho", "resend", "mx", "email", "cf2024-1"];
const VARLIK_SINIRI = 100, DERIN_BUTCE = 240_000;
/* Sertifika kayıtlarında görünmeyebilen yaygın adlar; yalnızca DNS'e sorulur. */
const YAYGIN = ["www", "mail", "webmail", "posta", "eposta", "smtp", "imap", "autodiscover", "vpn", "uzak", "remote", "portal", "intranet", "destek", "helpdesk", "api", "app", "test", "dev", "staging", "ftp", "ebys", "bim", "cdn", "panel", "giris", "sso", "ns1", "ns2", "blog"];
const dene = <T,>(p: Promise<T>): Promise<T | null> => p.catch(() => null);
const tarih = (x?: string) => (x && !Number.isNaN(Date.parse(x)) ? new Date(x).toLocaleDateString("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }) : "bilinmiyor");
const nokta = (l: string[]) => l.map((x) => x.replace(/\.$/, ""));

async function sirayla<T, R>(l: T[], n: number, f: (x: T) => Promise<R>): Promise<R[]> {
  const r: R[] = new Array(l.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, l.length) }, async () => { while (i < l.length) { const k = i++; r[k] = await f(l[k]); } }));
  return r;
}

type Site = { yanit: Yanit; protokol: string; konak: string; ip: string; adim: string[] };
/* Yönlendirmeleri kendimiz izleriz; her adımda ad ve IP yeniden denetlenir. */
async function izle(protokol: "http:" | "https:", konak: string, govde = false): Promise<Site> {
  let u = new URL(`${protokol}//${konak}/`); const adim: string[] = [];
  for (let i = 0; i < 6; i++) {
    const p = u.protocol;
    if ((p !== "http:" && p !== "https:") || u.port || u.username || !alanAdi(u.hostname)) throw new Error("Yönlendirme izlenemedi");
    const ip = await ipBul(u.hostname);
    if (!ip) throw new Error("Site adresi bulunamadı");
    const yanit = await iste(p, u.hostname, u.pathname + u.search, ip, govde), yer = yanit.basliklar.location;
    adim.push(`${yanit.durum} ${u.origin}${u.pathname}`.slice(0, 160));
    if (yanit.durum >= 300 && yanit.durum < 400 && yer && !(protokol === "http:" && p === "https:")) { u = new URL(yer, u); continue; }
    return { yanit, protokol: p, konak: u.hostname, ip, adim };
  }
  throw new Error("Çok fazla yönlendirme");
}

/* SPF kaydının gerektirdiği DNS sorgu sayısı. Döngüye karşı sınırlıdır. */
async function spfSorgu(txt: string[]): Promise<number | null> {
  let n = 0, tur = 0;
  const gez = async (k: string): Promise<void> => {
    for (const m of k.split(/\s+/).slice(1)) {
      const e = m.replace(/^[-~?+]/, "").toLowerCase();
      if (/^(a|mx|ptr|exists)([:/]|$)/.test(e)) n++;
      const alt = e.match(/^(?:include:|redirect=)([a-z0-9._-]+)$/)?.[1];
      if (alt) { n++; if (++tur > 25) return; const s = (await kayit(alt, "TXT")).find((x) => /^v=spf1(\s|$)/i.test(x)); if (s) await gez(s); }
    }
  };
  const s = txt.filter((x) => /^v=spf1(\s|$)/i.test(x));
  if (s.length !== 1) return null;
  try { await gez(s[0]); return n; } catch { return null; }
}

export async function tara(girdi: string, yay: (o: Olay) => void, derin = false, iptal: () => boolean = () => false): Promise<void> {
  const bas = Date.now(), ms = () => Date.now() - bas;
  const a = alanAdi(girdi);
  if (!a) return yay({ t: "hata", metin: "Geçerli bir alan adı yazın. Örnek: kurum.com.tr" });
  const { kok } = a, yaz = (m: ModulKod | "sistem", metin: string) => yay({ t: "gunluk", m, ms: ms(), metin });
  yaz("sistem", `Hedef: ${kok}${derin ? ", derin tarama, alan adı onaylı" : ""}`);
  const nsy = await dene(dns(kok, "NS"));
  if (nsy?.durum === 3) return yay({ t: "hata", metin: `${kok} adında kayıtlı bir alan adı bulunamadı.` });

  const kontroller: Kontrol[] = [], bilgiler: Partial<Record<ModulKod, Bilgi[]>> = {}; let varliklar: Varlik[] = [], varlikNotu = "", sayfalar: GezilenSayfa[] = [], girisler: Giris[] = [], varlikBitti = () => {};
  const varlikSoz = new Promise<void>((r) => { varlikBitti = r; });
  /* Bir modülün hatası diğerlerini durdurmaz. */
  const modul = async (m: ModulKod, is: () => Promise<Kontrol[]>) => {
    yay({ t: "modul", m, durum: "basladi", ms: ms() });
    let k: Kontrol[] = [];
    try { k = await is(); } catch { yaz(m, "Modül tamamlanamadı"); }
    if (m === "varlik") varlikBitti();
    kontroller.push(...k);
    yay({ t: "modul", m, durum: "bitti", ms: ms(), kontrol: k.length, sorun: k.filter((x) => x.sonuc === "kaldi" || x.sonuc === "uyari").length });
  };

  let httpsHata: string | undefined, konak = a.konak;
  const siteSoz: Promise<Site | null> = (async () => {
    /* Çıplak alan adı yanıt vermiyorsa www denenir. */
    for (const k of a.konak === kok ? [kok, `www.${kok}`] : [a.konak]) {
      try { const r = await izle("https:", k, true); konak = k; r.adim.forEach((x) => yaz("web", x)); return r; }
      catch (e) { const h = e instanceof Error && /özel bir ağ|adresi bulunamadı|Zaman aşımı|yönlendirme/i.test(e.message) ? e.message : "HTTPS bağlantısı kurulamadı"; httpsHata ??= h; yaz("web", `${k}: ${h}`); }
    }
    return null;
  })();
  const mxSoz = dene(kayit(kok, "MX")).then((x) => x && nokta(x.filter((y) => !/^\d+\s+\.$/.test(y))).sort((p, q) => parseInt(p) - parseInt(q)));

  /* Derin modüller aynı siteye tek istemci üzerinden gider; toplam yük bununla sınırlanır. */
  const DERIN_BOS: Record<string, [string, string]> = { kesif: ["SG-00", "Site gezintisi"], dosya: ["DR-00", "Açık kalmış dosyalar"], yazilim: ["YZ-00", "Yazılım ve CVE"], etkin: ["ET-00", "Etkin testler"] };
  function derinModuller() {
    const bitis = Date.now() + DERIN_BUTCE;
    const hazir = siteSoz.then((s) => {
      const site = s && s.protokol === "https:" ? s : null, neden = engelNedeni(site, kok);
      if (neden) yaz("kesif", neden);
      return { neden, is: site && !neden ? { site, ist: new Istemci(site.konak, site.ip, bitis, iptal) } : null };
    });
    const geziSoz: Promise<Gezi | null> = hazir.then(({ is }) => (is ? gez(is.site, is.ist, yaz) : null)).catch(() => null);
    const kos = (m: "kesif" | "dosya" | "yazilim" | "etkin", f: (site: Site, ist: Istemci) => Promise<Kontrol[]>) => modul(m, async () => { const { is, neden } = await hazir; return is ? f(is.site, is.ist) : [olculemedi(m, ...DERIN_BOS[m], neden!)]; });
    return [
      kos("kesif", async (site, ist) => { const g = await geziSoz; if (!g) return [olculemedi("kesif", ...DERIN_BOS.kesif, "Sayfalar gezilemedi")]; const r = gezKontrol(g, site, ist); sayfalar = r.sayfa; return r.kontrol; }),
      kos("etkin", async (site, ist) => { const g = await geziSoz; if (!g) return [olculemedi("etkin", ...DERIN_BOS.etkin, "Sayfalar gezilemedi")]; const e = (x: string) => yaz("etkin", x); girisler = await girisAra(site.konak, ist, g, e); return etkinTara(site.konak, ist, g, e); }),
      kos("dosya", (site, ist) => dosyaTara(site, ist, geziSoz, yaz)),
      kos("yazilim", async (site, ist) => { const r = await yazilimTara(site, ist, geziSoz, yaz); bilgiler.yazilim = r.bilgi; return r.kontrol; }),
      modul("altalan", async () => { const s = await siteSoz; await varlikSoz; const r = await altAlanTara(varliklar, kok, s?.konak ?? kok, bitis, iptal, yaz); bilgiler.altalan = r.bilgi; return r.kontrol; }),
    ];
  }

  await Promise.all([
    modul("dns", async () => {
      const [ds, soa, caa] = await Promise.all([dene(kayit(kok, "DS")), dene(dns(kok, "SOA")), dene(kayit(kok, "CAA"))]);
      const ns = nsy?.durum === 0 ? nokta(nsy.kayit).sort() : null;
      yaz("dns", `${ns?.length ?? 0} ad sunucusu, ${ds?.length ? "DS kaydı var" : "DS kaydı yok"}`);
      bilgiler.dns = [{ baslik: "DNS", satir: [["Ad sunucuları", ns?.join(", ") || "Bilinmiyor"], ["Birincil sunucu", soa?.kayit[0]?.split(" ")[0]?.replace(/\.$/, "") ?? "Bilinmiyor"]] }];
      return dnsKontrol({ ds: soa ? ds : null, dogrulandi: !!soa?.dogrulandi, caa, ns });
    }),
    modul("eposta", async () => {
      const [mx, txt, d, sts, rpt, dk] = await Promise.all([mxSoz, dene(kayit(kok, "TXT")), dene(kayit(`_dmarc.${kok}`, "TXT")), dene(kayit(`_mta-sts.${kok}`, "TXT")), dene(kayit(`_smtp._tls.${kok}`, "TXT")),
        Promise.all(DKIM.map(async (x) => ((await dene(kayit(`${x}._domainkey.${kok}`, "TXT")))?.some((y) => /(^|;)\s*p=[A-Za-z0-9+/]/.test(y)) ? x : null)))]);
      const sorgu = txt ? await spfSorgu(txt) : null, dkVar = dk.filter((x) => x !== null);
      yaz("eposta", `${mx?.length ?? 0} e-posta sunucusu, ${dkVar.length} DKIM anahtarı`);
      bilgiler.eposta = [{ baslik: "E-posta", satir: [["Alıcı sunucular", mx?.map((x) => x.split(" ").at(-1)).join(", ") || "Yok"], ["DKIM adları", dkVar.join(", ") || "Bilinen adlarda yok"]] }];
      return [...spf(txt, sorgu), dmarc(d), dkim(dkVar), mtaSts(sts, !!mx?.length), tlsRpt(rpt, !!mx?.length)];
    }),
    modul("tls", async () => {
      const s = await siteSoz, sifreli = s?.protokol === "https:" ? s : null;
      const [http, ...v] = await Promise.all([dene(izle("http:", konak)), ...(["TLSv1", "TLSv1.1", "TLSv1.2", "TLSv1.3"] as const).map((x) => (sifreli ? tlsDene(sifreli.konak, sifreli.ip, x) : null))]);
      const surum = { TLSv1: v[0], "TLSv1.1": v[1], "TLSv1.2": v[2], "TLSv1.3": v[3] }, c = sifreli?.yanit.sertifika;
      yaz("tls", c ? `Sertifika: ${c.veren ?? "bilinmiyor"}, ${c.surum}` : "Sertifika okunamadı");
      if (c) bilgiler.tls = [{ baslik: "Sertifika", satir: [["Konu", c.konu ?? "Bilinmiyor"], ["Veren", c.veren ?? "Bilinmiyor"], ["Geçerlilik", `${tarih(c.baslangic)} ile ${tarih(c.bitis)} arası`], ["Bağlantı", `${c.surum}, ${c.sifre}`], ["Kapsadığı adlar", (c.adlar ?? []).slice(0, 20).join(", ") + ((c.adlar?.length ?? 0) > 20 ? ` ve ${c.adlar!.length - 20} ad daha` : "")]] }];
      return tlsKontrol({ s: c, hata: s && !sifreli ? "Site HTTPS yerine HTTP'ye yönleniyor" : httpsHata, yonlenme: http ? http.protokol === "https:" : null, surum }, Date.now());
    }),
    modul("web", async () => {
      const s = await siteSoz;
      if (!s) return webKontrol(null);
      const b = Object.fromEntries(Object.entries(s.yanit.basliklar).map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : v]));
      const sayfa: Sayfa = { basliklar: b, cerezler: s.yanit.basliklar["set-cookie"] ?? [], govde: s.yanit.govde, konak: s.konak, html: /html/i.test(b["content-type"] ?? "") };
      const h = sayfaCoz(sayfa);
      yaz("web", `${Object.keys(b).length} başlık, ${sayfa.cerezler.length} çerez, ${h.disKonak.length} dış kaynak`);
      bilgiler.web = [{ baslik: "Web", satir: [["Yönlendirme yolu", s.adim.join(" → ")], ["Sunucu", b.server ?? "Belirtilmiyor"], ["Üretici", h.uretici ?? "Belirtilmiyor"], ["Dış kaynaklar", h.disKonak.slice(0, 30).join(", ") || "Yok"]] }];
      return webKontrol(sayfa);
    }),
    modul("varlik", async () => {
      /* Rastgele bir ad da çözülüyorsa joker kayıt vardır; yaygın ad denemesi yanıltıcı olur. */
      const joker = dene(dns(`yok-${Math.random().toString(36).slice(2, 12)}.${kok}`, "A")).then((r) => r === null || r.kayit.length > 0 || r.cname.length > 0);
      const yayginSoz = joker.then(async (j) => { yaz("varlik", j ? "Joker DNS kaydı var veya ölçülemedi, yaygın adlar atlandı" : `${YAYGIN.length} yaygın ad DNS'te aranıyor`); return j ? [] : (await sirayla(YAYGIN, 10, async (x) => { const r = await dene(dns(`${x}.${kok}`, "A")); return r && (r.kayit.length || r.cname.length) ? `${x}.${kok}` : ""; })).filter(Boolean); });
      const [adlar, yaygin, s] = await Promise.all([sertifikaAdlari(kok), yayginSoz, siteSoz]);
      const alt = [...new Set([...yaygin, ...(adlar ?? [])])].filter((x) => x !== kok), bakilan = alt.slice(0, VARLIK_SINIRI);
      yaz("varlik", adlar ? `Toplam ${alt.length} alt alan adı bulundu` : "Sertifika kayıtlarına ulaşılamadı");
      varliklar = await sirayla(bakilan, 12, async (ad): Promise<Varlik> => {
        const r = await dene(dns(ad, "A")), hedef = r?.cname.at(-1);
        if (r?.durum === 3 && hedef) return { ad, ip: [], hedef, durum: "kopuk" };
        if (r?.kayit.length) return { ad, ip: r.kayit, hedef, durum: r.kayit.some((ip) => !herkeseAcikIp(ip)) ? "ozel" : "acik" };
        return { ad, ip: [], hedef, durum: "yok" };
      });
      varlikNotu = !adlar ? "Sertifika şeffaflık kayıtlarına şu an ulaşılamadı, yalnızca yaygın adlara bakıldı. Tam liste için biraz sonra yeniden deneyin." : alt.length > VARLIK_SINIRI ? `${alt.length} ad bulundu, ilk ${VARLIK_SINIRI} tanesi incelendi.` : `${alt.length} ad bulundu. Liste sertifika şeffaflık kayıtlarından ve yaygın adlardan oluşur, bütün alt alan adlarını kapsamayabilir.`;
      yaz("varlik", `${varliklar.filter((v) => v.durum === "acik").length} tanesi yayında`);
      let guvenlikTxt: boolean | null = null;
      if (s?.protokol === "https:") { const r = await dene(iste("https:", s.konak, "/.well-known/security.txt", s.ip, true)); guvenlikTxt = r ? r.durum === 200 && /^contact:/im.test(r.govde.slice(0, 20000)) : null; }
      return varlikKontrol({ kopuk: adlar && varliklar.filter((v) => v.durum === "kopuk").map((v) => `${v.ad} → ${v.hedef}`), ozel: varliklar.filter((v) => v.durum === "ozel").map((v) => `${v.ad}: ${v.ip.join(", ")}`), guvenlikTxt });
    }),
    modul("altyapi", async () => {
      const s = await siteSoz, ad = s?.konak ?? konak;
      const [a4, a6] = await Promise.all([dene(kayit(ad, "A")), dene(kayit(ad, "AAAA"))]);
      const ip = (a4 ?? []).filter(herkeseAcikIp).slice(0, 4), satir: [string, string][] = [["Site adresi", ad], ["IPv4", a4?.join(", ") || "Yok"], ["IPv6", a6?.join(", ") || "Yok"]];
      /* Ağ sahibi bilgisi, IP'den AS numarasına çeviren herkese açık DNS hizmetinden gelir. */
      const ag = await dene(ip[0] ? kayit(`${ip[0].split(".").reverse().join(".")}.origin.asn.cymru.com`, "TXT") : Promise.resolve([]));
      const [no, blok, ulke] = ag?.[0]?.split("|").map((x) => x.trim()) ?? [];
      if (/^\d+/.test(no ?? "")) { const asn = no.split(" ")[0], t = await dene(kayit(`AS${asn}.asn.cymru.com`, "TXT")); satir.push(["Ağ", `AS${asn} ${t?.[0]?.split("|").at(-1)?.trim() ?? ""}`], ["IP bloğu", blok], ["Kayıtlı ülke", ulke || "Bilinmiyor"]); }
      yaz("altyapi", satir.at(-3)?.[0] === "Ağ" ? satir.at(-3)![1] : "Ağ sahibi bulunamadı");
      bilgiler.altyapi = [{ baslik: "Sunucu ve ağ", satir }];
      return [kontrol("altyapi", "AL-01", "IPv6 erişimi", "bilgi", 0, 0, { durum: a6 === null ? "Ölçülemedi" : a6.length ? "Var" : "Yok", etki: "Yalnızca bilgi amaçlıdır, puanı etkilemez." })];
    }),
    ...(derin ? derinModuller() : []),
  ]);

  const sira: ModulKod[] = ["altyapi", "yazilim", "altalan", "tls", "dns", "eposta", "web", "varlik"];
  kontroller.sort((x, y) => x.kod.localeCompare(y.kod));
  yaz("sistem", `${kontroller.length} kontrol tamamlandı`);
  yay({ t: "rapor", rapor: { alan: kok, konak, ...notla(kontroller), zaman: new Date().toISOString(), sureMs: ms(), derin, kontroller, varliklar: varliklar.sort((x, y) => Number(y.durum === "kopuk") - Number(x.durum === "kopuk") || x.ad.localeCompare(y.ad)), varlikNotu, sayfalar, girisler, bilgiler: sira.flatMap((m) => bilgiler[m] ?? []) } });
}
