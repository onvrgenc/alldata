import "server-only";
import { herkeseAcikIp } from "./adres";
import { ipBul, iste, type Yanit } from "./ag";
import { adaOzel, altAlanKontrol, derinKontrol, KISA, sirBul, YOLLAR, type AltSonuc, type DerinOlcum } from "./derinKural";
import { baglantilar, formlar, Kuyruk, sayfaKontrol, type Gezilen } from "./sayfaKural";
import { adrestenKitaplik, eski, kitaplik, sunucuYazilim, wpEklenti, yazilimKontrol, type Acik, type Wp, type Yazilim } from "./yazilimKural";
import type { Kutu } from "./girisKural";
import type { Bilgi, Kontrol, ModulKod, Sayfa, Varlik } from "./tur";

/* Yalnızca DNS onayı sunucuda yeniden doğrulanan alan adında çağrılır. GET ve bir OPTIONS isteği gönderir.
   POST yalnızca kullanıcının kendi hesabıyla giriş yapmak içindir (icTara.ts); parola tahmini yapmaz, bulduğu açığı kullanmaz. */
export type Site = { yanit: Yanit; konak: string; ip: string };
type Yaz = (m: ModulKod, metin: string) => void;
const OKU = 6000, SAYFA_SINIRI = 150, BETIK_SINIRI = 60, ALT_SINIR = 15;
export const basligi = (h: string) => (h.match(/<title[^>]{0,200}>([^<]{0,300})/i)?.[1] ?? "").replace(/&[lr]saquo;/g, "›").replace(/&#8212;|&mdash;/g, "—").replace(/&#8211;|&ndash;/g, "–").replace(/&#0?39;|&rsquo;|&#8217;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 100);
export const duzBaslik = (b: Yanit["basliklar"]) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : v]));
export const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function havuz<T>(l: T[], n: number, f: (x: T) => Promise<void>) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < l.length) await f(l[i++]); })); }

/* Tek siteye giden bütün istekler buradan geçer: eşzamanlılık, süre ve hız sınırı ortaktır. */
export class Istemci {
  giden = 0; engelli = 0; dur = false; private acik = 0; private sira: (() => void)[] = [];
  constructor(private konak: string, private ip: string, private bitis: number, private iptal: () => boolean, private es = 5, readonly cerez?: Kutu) {}
  get engel() { return this.dur || this.giden === 0 || this.engelli > this.giden * 0.6; }
  get kapali() { return this.dur || Date.now() > this.bitis || this.iptal(); }
  async al(yol: string, ustBoy = OKU, yontem: "GET" | "OPTIONS" | "POST" = "GET", ek: { veri?: string; geldigi?: string } = {}): Promise<Yanit | null> {
    if (this.acik >= this.es) await new Promise<void>((r) => this.sira.push(r)); else this.acik++;
    try {
      if (this.kapali) return null;
      const r = await iste("https:", this.konak, yol, this.ip, yontem !== "OPTIONS", { ustBoy, yontem, veri: ek.veri, katiSertifika: !!this.cerez, baslik: { ...(this.cerez?.baslik() ?? {}), ...(ek.geldigi ? { Referer: `https://${this.konak}${ek.geldigi}`, Origin: `https://${this.konak}` } : {}) } });
      this.cerez?.isle(r.basliklar["set-cookie"] ?? []);
      this.giden++;
      if ([403, 406, 429, 503].includes(r.durum)) this.engelli++;
      if (r.durum === 429) this.dur = true;
      await bekle(30);
      return r;
    } catch { return null; }
    finally { const s = this.sira.shift(); if (s) s(); else this.acik--; }
  }
}
export const vercelMi = (y: Yanit) => !!y.basliklar["x-vercel-id"];
/* Siteye derin tarama yapılabilir mi? Yapılamıyorsa nedeni döner. */
export function engelNedeni(site: Site | null, kok: string): string | null {
  if (!site) return "Siteye HTTPS ile ulaşılamadı";
  if (site.konak !== kok && !site.konak.endsWith(`.${kok}`)) return `Site onaylı olmayan ${site.konak} adresine yönleniyor`;
  return vercelMi(site.yanit) ? "Barındırma sağlayıcısı bu testi yalnızca ücretli planlarda kabul ediyor, yapılmadı" : null;
}

export type Gezi = { sayfalar: Gezilen[]; betikler: { yer: string; metin: string }[]; disBetik: string[] };
export async function gez(site: Site, ist: Istemci, yaz: Yaz): Promise<Gezi> {
  const k = new Kuyruk(), sayfalar: Gezilen[] = [], betik = new Set<string>(), dis = new Set<string>();
  const isle = (yol: string, r: Yanit) => {
    if (!/html/i.test(String(r.basliklar["content-type"] ?? "")) && !/^\s*<(!doctype|html)/i.test(r.govde)) return;
    sayfalar.push({ yol, durum: r.durum, baslik: basligi(r.govde), html: r.govde, basliklar: duzBaslik(r.basliklar), cerezler: r.basliklar["set-cookie"] ?? [] });
    if (r.durum < 400) k.ekle(baglantilar(r.govde, site.konak, yol));
    for (const [, , u] of r.govde.matchAll(/<(script|link)\b[^>]{0,1500}?\b(?:src|href)\s*=\s*["']?([^"'\s>]{1,600})/gi)) try { const x = new URL(u.replace(/&amp;/g, "&"), `https://${site.konak}${yol}`); if (!/\.(js|css)$/i.test(x.pathname) || x.protocol !== "https:" || x.port) continue; if (x.hostname === site.konak) { if (/\.js$/i.test(x.pathname) || /bootstrap/i.test(x.pathname)) betik.add(x.pathname + x.search); } else dis.add(x.href.slice(0, 300)); } catch { /* geçersiz adres */ }
  };
  k.ekle(["/"]); k.al(); isle("/", site.yanit);
  const rb = await ist.al("/robots.txt", 60_000);
  if (rb?.durum === 200 && !/^\s*</.test(rb.govde)) { const b = baglantilar([...rb.govde.matchAll(/^\s*(?:dis)?allow:\s*(\/[^\s*$#]{1,200})/gim)].slice(0, 100).map(([, u]) => `<a href="${u}">`).join(""), site.konak, "/"); k.ekle(b); if (b.length) yaz("kesif", `robots.txt içinde ${b.length} adres`); }
  const harita = await ist.al("/sitemap.xml", 400_000);
  if (harita?.durum === 200) { const l = [...harita.govde.matchAll(/<loc>\s*([^<\s]{1,600})/gi)].slice(0, 400).map(([, u]) => `<a href="${u}">`).join(""); const b = baglantilar(l, site.konak, "/"); k.ekle(b); yaz("kesif", `Site haritasında ${b.length} adres`); }
  let istenen = 1;
  await havuz(Array.from({ length: 5 }), 5, async () => {
    let bos = 0;
    while (istenen < SAYFA_SINIRI && !ist.kapali && bos < 40) {
      const y = k.al(); if (!y) { bos++; await bekle(150); continue; }
      bos = 0; istenen++;
      const r = await ist.al(y, 500_000); if (!r) continue;
      if (r.durum >= 300 && r.durum < 400) { const l = r.basliklar.location; if (l) k.ekle(baglantilar(`<a href="${l}">`, site.konak, y)); continue; }
      isle(y, r);
      if (sayfalar.length % 10 === 0) yaz("kesif", `${sayfalar.length} sayfa gezildi, sırada ${k.kalan} adres`);
    }
  });
  const l = [...betik].slice(0, BETIK_SINIRI), betikler: Gezi["betikler"] = [];
  yaz("kesif", `${sayfalar.length} sayfa, ${l.length} yerel betik`);
  await havuz(l, 5, async (b) => { const r = await ist.al(b, 900_000); if (r?.durum === 200 && !/^\s*<(!doctype|html)/i.test(r.govde)) betikler.push({ yer: b, metin: r.govde }); });
  return { sayfalar, betikler, disBetik: [...dis] };
}
export function gezKontrol(g: Gezi, site: Site, ist: Istemci): { kontrol: Kontrol[]; sayfa: Sayfa[] } {
  return { kontrol: sayfaKontrol(g.sayfalar, site.konak, ist.engel), sayfa: g.sayfalar.map((s) => ({ yol: s.yol, durum: s.durum, baslik: s.baslik, form: formlar(s.html, site.konak, s.yol).length })).sort((a, b) => a.yol.localeCompare(b.yol)) };
}

export async function dosyaTara(site: Site, ist: Istemci, geziSoz: Promise<Gezi | null>, yaz: Yaz): Promise<Kontrol[]> {
  const liste = [...YOLLAR, ...adaOzel(site.konak)], o: DerinOlcum = { engel: false, liste, bulunan: [], bakilan: new Set(), betik: 0, sirlar: [], harita: [], yontem: null };
  yaz("dosya", `${liste.length} hassas adres denetleniyor`);
  await havuz(liste, 5, async (y) => {
    const r = await ist.al(y.yol); if (!r) return;
    o.bakilan.add(y.yol);
    if (o.bakilan.size % 40 === 0) yaz("dosya", `${o.bakilan.size}/${liste.length} adres`);
    if (r.durum === 200 && y.esles({ durum: 200, tur: String(r.basliklar["content-type"] ?? ""), govde: r.govde })) { o.bulunan.push({ grup: y.grup, ad: y.ad, yol: y.yol }); yaz("dosya", `Bulgu: ${y.yol}`); }
  });
  const g = await geziSoz, sir = new Set<string>();
  if (g) {
    o.betik = g.betikler.length;
    for (const b of g.betikler) for (const s of sirBul(b.metin)) sir.add(`${s} (${b.yer.split("?")[0].slice(0, 120)})`);
    for (const s of g.sayfalar) for (const x of sirBul(s.html)) sir.add(`${x} (${s.yol})`);
    await havuz(g.betikler, 5, async (b) => { const h = b.metin.slice(-400).match(/\/\/[#@]\s*sourceMappingURL=([^\s'"]{1,300})\s*$/)?.[1]; if (!h || h.startsWith("data:")) return; try { const u = new URL(h, `https://${site.konak}${b.yer}`); if (u.hostname !== site.konak || u.port) return; const m = await ist.al(u.pathname, 2000); if (m?.durum === 200 && /^\s*\{[\s\S]{0,300}"(version|sources|file)"/.test(m.govde)) o.harita.push(u.pathname.slice(0, 160)); } catch { /* geçersiz adres */ } });
  }
  o.sirlar = [...sir];
  const m = await ist.al("/", 0, "OPTIONS"); if (m) o.yontem = String(m.basliklar.allow ?? "").split(",").map((x) => x.trim().toUpperCase()).filter(Boolean);
  o.engel = ist.engel;
  yaz("dosya", `${ist.giden} istek, ${o.bulunan.length} açık adres${o.engel ? ", istekler büyük ölçüde engellendi" : ""}`);
  return derinKontrol(o);
}

const json = async <T,>(u: string, ek?: RequestInit): Promise<T | null> => { try { const r = await fetch(u, { signal: AbortSignal.timeout(9000), cache: "no-store", ...ek }); return r.ok ? ((await r.json()) as T) : null; } catch { return null; } };
/* Güncel açık kaydı. Gönderilen tek bilgi paket adı ve sürümüdür, sitenin adı gitmez. */
async function osv(y: Yazilim): Promise<Acik[] | null> {
  type V = { id: string; aliases?: string[]; withdrawn?: string; database_specific?: { severity?: string }; affected?: { package?: { name?: string }; ranges?: { events?: { introduced?: string; fixed?: string }[] }[] }[] };
  const j = await json<{ vulns?: V[] }>("https://api.osv.dev/v1/query", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: y.surum, package: { name: y.paket, ecosystem: "npm" } }) });
  if (!j) return null;
  return (j.vulns ?? []).filter((v) => !v.withdrawn).map((v): Acik => {
    const s = v.database_specific?.severity?.toUpperCase(), cve = (v.aliases ?? []).filter((x) => x.startsWith("CVE-")), d = (v.affected ?? []).filter((a) => a.package?.name === y.paket).flatMap((a) => (a.ranges ?? []).flatMap((r) => (r.events ?? []).map((e) => e.fixed))).filter((f): f is string => !!f && eski(y.surum, f)).sort((a, b) => (eski(a, b) ? -1 : 1))[0];
    return { kimlik: cve.length ? cve : [v.id], onem: s === "CRITICAL" || s === "HIGH" ? "yuksek" : s === "LOW" ? "dusuk" : "orta", duzelten: d };
  }).sort((a, b) => Number(b.onem === "yuksek") - Number(a.onem === "yuksek"));
}
/* null: destekleniyor, undefined: öğrenilemedi */
async function destekSonu(y: Yazilim): Promise<string | null | undefined> {
  const j = await json<{ cycle: string; eol: string | boolean }[]>(`https://endoflife.date/api/${y.paket}.json`), p = y.surum.split(".");
  const c = Array.isArray(j) ? (j.find((x) => x.cycle === `${p[0]}.${p[1]}`) ?? j.find((x) => x.cycle === p[0])) : undefined;
  if (!c) return undefined;
  if (typeof c.eol === "boolean") return c.eol ? "geçmiş" : null;
  return Date.parse(c.eol) < Date.now() ? new Date(c.eol).toLocaleDateString("tr-TR", { dateStyle: "long" }) : null;
}
export async function yazilimTara(site: Site, ist: Istemci, geziSoz: Promise<Gezi | null>, yaz: Yaz): Promise<{ kontrol: Kontrol[]; bilgi: Bilgi[] }> {
  const g = await geziSoz, m = new Map<string, Yazilim>(), ekle = (l: Yazilim[]) => l.forEach((x) => m.set(`${x.paket} ${x.surum}`, x));
  for (const b of g?.betikler ?? []) { ekle(kitaplik(b.metin.slice(0, 200_000))); ekle(adrestenKitaplik(b.yer.split("?")[0])); }
  for (const u of g?.disBetik ?? []) ekle(adrestenKitaplik(new URL(u).pathname));
  const liste = [...m.values()].slice(0, 25), sunucu = sunucuYazilim(duzBaslik(site.yanit.basliklar));
  yaz("yazilim", `${liste.length} kitaplık, ${sunucu.length} sunucu yazılımı tanındı, zafiyet kayıtlarına bakılıyor`);
  const kitap: (Yazilim & { acik: Acik[] | null })[] = []; await havuz(liste, 5, async (x) => { kitap.push({ ...x, acik: await osv(x) }); });
  const sn = await Promise.all(sunucu.map(async (x) => ({ ...x, bitti: await destekSonu(x) })));
  const html = (g?.sayfalar ?? []).map((s) => s.html).join("\n"); let wp: Wp | null = null;
  if (/\/wp-(content|includes)\//.test(html)) {
    const ek = [...wpEklenti(html)].slice(0, 30); yaz("yazilim", `WordPress, ${ek.length} eklenti`);
    const [vc, bes, kul] = await Promise.all([json<{ offers?: { version: string }[] }>("https://api.wordpress.org/core/version-check/1.7/"), ist.al("/feed/", 20_000), ist.al("/wp-json/wp/v2/users?per_page=20&_fields=slug", 20_000)]);
    let n: number | null = kul ? 0 : null; try { const j = kul?.durum === 200 ? (JSON.parse(kul.govde) as unknown) : null; if (Array.isArray(j)) n = j.length; } catch { /* liste değil */ }
    wp = { surum: html.match(/<meta[^>]{0,100}content\s*=\s*["']WordPress (\d+\.\d+(?:\.\d+)?)/i)?.[1] ?? bes?.govde.match(/wordpress\.org\/\?v=(\d+\.\d+(?:\.\d+)?)/)?.[1], guncel: vc?.offers?.[0]?.version, eklenti: [], kullanici: n };
    await havuz(ek, 5, async ([ad, gorulen]) => {
      const oku = await ist.al(`/wp-content/plugins/${ad}/readme.txt`, 8000), kararli = oku?.durum === 200 ? oku.govde.match(/^\s*Stable tag:\s*(\d+(?:\.\d+){1,3})/im)?.[1] : undefined;
      const j = await json<{ version?: string; error?: string; closed?: boolean }>(`https://api.wordpress.org/plugins/info/1.0/${encodeURIComponent(ad)}.json`);
      wp!.eklenti.push({ ad, surum: kararli ?? gorulen, guncel: j?.version, kapali: j?.closed === true || j?.error === "closed" });
    });
    wp.eklenti.sort((a, b) => a.ad.localeCompare(b.ad));
  }
  const satir: [string, string][] = [...sn.map((x): [string, string] => [x.ad, x.surum]), ...(wp ? [["WordPress", wp.surum ?? "Sürüm bilinmiyor"] as [string, string], ...wp.eklenti.map((x): [string, string] => [`Eklenti: ${x.ad}`, x.surum ?? "Sürüm bilinmiyor"])] : []), ...kitap.map((x): [string, string] => [x.ad, x.surum])];
  yaz("yazilim", `${kitap.reduce((t, x) => t + (x.acik?.length ?? 0), 0)} kayıtlı açık eşleşti`);
  return { kontrol: yazilimKontrol({ kitap, sunucu: sn, wp, okundu: !!g?.sayfalar.length }), bilgi: satir.length ? [{ baslik: "Tanınan yazılımlar", satir }] : [] };
}

export async function altAlanTara(varlik: Varlik[], kok: string, ana: string, bitis: number, iptal: () => boolean, yaz: Yaz): Promise<{ kontrol: Kontrol[]; bilgi: Bilgi[] }> {
  /* Başka kuruluşun hizmetine yönlenen adlar onayın dışındadır. */
  const disarida = (v: Varlik) => !!v.hedef && v.hedef !== kok && !v.hedef.endsWith(`.${kok}`);
  const yayinda = varlik.filter((v) => v.durum === "acik" && v.ad !== ana && v.ad !== kok && v.ad !== `www.${kok}`), atlanan = yayinda.filter(disarida).map((v) => v.ad), l = yayinda.filter((v) => !disarida(v)).slice(0, ALT_SINIR), sonuc: AltSonuc[] = [], vercel: string[] = [];
  yaz("altalan", `${l.length} alt alan adı taranacak${atlanan.length ? `, ${atlanan.length} tanesi dış hizmette olduğu için atlandı` : ""}`);
  await havuz(l, 3, async (v) => {
    if (Date.now() > bitis || iptal()) return;
    const ip = await ipBul(v.ad).catch(() => null); if (!ip || !herkeseAcikIp(ip)) return;
    const s: AltSonuc = { ad: v.ad, cevap: false, httpsYok: false, acik: [], surum: [], engel: false }, r = await iste("https:", v.ad, "/", ip, true, { ustBoy: 100_000 }).catch(() => null);
    if (r && vercelMi(r)) { vercel.push(v.ad); return; }
    if (!r) { const h = await iste("http:", v.ad, "/", ip, true, { ustBoy: 50_000 }).catch(() => null); if (h) { s.cevap = true; s.durum = h.durum; s.baslik = basligi(h.govde); s.httpsYok = !/^https:/i.test(h.basliklar.location ?? ""); s.surum = [String(h.basliklar.server ?? ""), String(h.basliklar["x-powered-by"] ?? "")].filter((x) => /\d/.test(x)); } sonuc.push(s); return; }
    s.cevap = true; s.durum = r.durum; s.baslik = basligi(r.govde);
    if (r.sertifika && !r.sertifika.gecerli) s.sertifika = r.sertifika.bitis && Date.parse(r.sertifika.bitis) < Date.now() ? "Süresi dolmuş" : `Geçersiz (${r.sertifika.hata})`;
    s.surum = [String(r.basliklar.server ?? ""), String(r.basliklar["x-powered-by"] ?? "")].filter((x) => /\d/.test(x));
    const c = new Istemci(v.ad, ip, bitis, iptal, 3);
    await havuz(YOLLAR.filter((y) => KISA.includes(y.yol)), 3, async (y) => { const q = await c.al(y.yol); if (q?.durum === 200 && y.esles({ durum: 200, tur: "", govde: q.govde })) { s.acik.push(y.yol); yaz("altalan", `Bulgu: ${v.ad}${y.yol}`); } });
    s.engel = c.engel; sonuc.push(s); yaz("altalan", `${v.ad}: ${r.durum}${s.baslik ? `, ${s.baslik.slice(0, 50)}` : ""}`);
  });
  sonuc.sort((a, b) => a.ad.localeCompare(b.ad));
  const satir: [string, string][] = sonuc.map((s) => [s.ad, !s.cevap ? "Web yanıtı yok" : `${s.durum}${s.baslik ? `, ${s.baslik}` : ""}${s.engel ? ", dosya denetimi engellendi" : ""}`]);
  if (atlanan.length) satir.push(["Dış hizmette olduğu için atlanan", atlanan.slice(0, 20).join(", ")]); if (vercel.length) satir.push(["Barındırma kuralı nedeniyle atlanan", vercel.join(", ")]);
  if (yayinda.length - atlanan.length > ALT_SINIR) satir.push(["Sınır", `İlk ${ALT_SINIR} alt alan adı tarandı`]);
  return { kontrol: altAlanKontrol(sonuc, atlanan), bilgi: satir.length ? [{ baslik: "Taranan alt alan adları", satir }] : [] };
}
