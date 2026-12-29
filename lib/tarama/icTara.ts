import "server-only";
import { alanAdi } from "./adres";
import { ipBul, type Yanit } from "./ag";
import { basligi, duzBaslik, havuz, Istemci, vercelMi } from "./derin";
import { parametreTest } from "./etkin";
import { etkinKontrol, hedefler } from "./etkinKural";
import { benzer, cikisBul, cikisIzi, girisFormu, icGezilir, kodIstiyor, Kutu, oturumAdi, oturumKontrol, parolaVar, sistemBul, wpEklentiSayfasi, type OturumOlcum, type WpEk } from "./girisKural";
import { baglantilar, formlar, Kuyruk, sayfaKontrol, type Gezilen } from "./sayfaKural";
import { eski } from "./yazilimKural";
import type { Bilgi, Kontrol, Olay } from "./tur";

/* Kullanıcının verdiği hesapla bir kez giriş yapar ve içeriyi tarar. Bilgiler yalnızca bu isteğin belleğinde durur;
   kayda, rapora ve hata iletisine yazılmaz. Sertifikası geçersiz siteye gönderilmez. */
export type GirisBilgisi = { adres: string; ad?: string; parola?: string; cerez?: string };
const BUTCE = 230_000, SINIR = 120, BOY = 500_000;
class Durdu extends Error {}
const eklentiBilgisi = async (ad: string) => { try { const r = await fetch(`https://api.wordpress.org/plugins/info/1.0/${encodeURIComponent(ad)}.json`, { signal: AbortSignal.timeout(9000), cache: "no-store" }); return (await r.json()) as { version?: string; error?: string; closed?: boolean }; } catch { return null; } };

export async function icTara(alan: string, g: GirisBilgisi, yay: (o: Olay) => void, iptal: () => boolean): Promise<void> {
  const bas = Date.now(), ms = () => Date.now() - bas, yaz = (metin: string) => yay({ t: "gunluk", m: "oturum", ms: ms(), metin });
  const kok = alanAdi(alan)?.kok; let u: URL | null = null; try { u = new URL(g.adres); } catch { /* aşağıda bildirilir */ }
  if (!kok || !u || u.protocol !== "https:" || u.port || u.username || (u.hostname !== kok && !u.hostname.endsWith(`.${kok}`)) || !alanAdi(u.hostname)) return yay({ t: "hata", metin: "Giriş adresi, onaylı alan adında ve https ile başlayan bir adres olmalı." });
  yay({ t: "modul", m: "oturum", durum: "basladi", ms: ms() });
  try {
    const r = await calis(kok, u, g, yaz, iptal);
    yay({ t: "modul", m: "oturum", durum: "bitti", ms: ms(), kontrol: r.kontroller.length, sorun: r.kontroller.filter((x) => x.sonuc === "kaldi" || x.sonuc === "uyari").length });
    yay({ t: "oturum", sonuc: r });
  } catch (e) { yay({ t: "hata", metin: e instanceof Durdu ? e.message : "Oturumla tarama tamamlanamadı. Biraz sonra yeniden deneyin." }); }
}

async function calis(kok: string, u: URL, g: GirisBilgisi, yaz: (m: string) => void, iptal: () => boolean) {
  const konak = u.hostname, ip = await ipBul(konak).catch(() => null); if (!ip) throw new Durdu("Giriş adresine ulaşılamadı.");
  const bitis = Date.now() + BUTCE, kutu = new Kutu(g.cerez ?? ""), ist = new Istemci(konak, ip, bitis, iptal, 4, kutu), dis = new Istemci(konak, ip, bitis, iptal, 3);
  const yerel = (yer: string, yol: string) => { let y: URL; try { y = new URL(yer, `https://${konak}${yol}`); } catch { throw new Durdu("Site geçersiz bir adrese yönlendirdi."); } if (y.protocol !== "https:" || y.hostname !== konak || y.port) throw new Durdu(`Giriş sonrası ${y.hostname} adresine yönlendi. Bu adresi giriş adresi olarak yazıp yeniden deneyin.`); return y.pathname + y.search; };
  const izle = async (r: Yanit | null, yol: string, c = ist): Promise<{ r: Yanit; yol: string }> => { for (let i = 0; i < 6; i++) { if (!r) throw new Durdu("Site yanıt vermedi ya da sertifikası geçersiz. Giriş bilgisi gönderilmedi veya oturum kurulamadı."); if (r.durum < 300 || r.durum >= 400 || !r.basliklar.location) return { r, yol }; yol = yerel(r.basliklar.location, yol); r = await c.al(yol, BOY); } throw new Durdu("Site sürekli yönlendiriyor, giriş tamamlanamadı."); };

  const yol0 = u.pathname + u.search; let inis: { r: Yanit; yol: string }, ayniKimlik: string[] | null = null; const girisCerez: string[] = [];
  yaz(`Giriş ekranı açılıyor: ${u.pathname}`);
  const ilk = await izle(await ist.al(yol0, BOY), yol0);
  if (vercelMi(ilk.r)) throw new Durdu("Barındırma sağlayıcısı bu testi yalnızca ücretli planlarda kabul ediyor, yapılmadı.");
  const sistem = sistemBul(ilk.r.govde);
  if (g.cerez) inis = ilk;
  else {
    const f = girisFormu(ilk.r.govde, `https://${konak}${ilk.yol}`);
    if (!f) throw new Durdu(parolaVar(ilk.r.govde) ? "Giriş formu tanınamadı. Tarayıcınızdan giriş yapıp oturum çerezi seçeneğini kullanın." : "Bu adreste giriş formu görünmüyor. Form betikle açılıyorsa oturum çerezi seçeneğini kullanın.");
    if (f.captcha) throw new Durdu("Giriş ekranında robot doğrulaması var. Tarayıcınızdan giriş yapıp oturum çerezi seçeneğini kullanın.");
    if (!f.post || f.hedef.protocol !== "https:" || f.hedef.hostname !== konak || f.hedef.port) throw new Durdu("Form bilgileri güvenli olmayan ya da farklı bir adrese gönderiyor. Bilgileriniz gönderilmedi.");
    girisCerez.push(...(ilk.r.basliklar["set-cookie"] ?? []));
    const once = new Map(kutu.degerler()), hedef = f.hedef.pathname + f.hedef.search;
    yaz(`Form bulundu${sistem ? ` (${sistem})` : ""}, verdiğiniz hesapla bir kez giriş yapılıyor`);
    const y = await ist.al(hedef, BOY, "POST", { veri: new URLSearchParams([...f.alan, [f.ad, g.ad ?? ""], [f.parola, g.parola ?? ""]]).toString(), geldigi: ilk.yol });
    girisCerez.push(...(y?.basliklar["set-cookie"] ?? []));
    inis = await izle(y, hedef);
    const ortak = [...once].filter(([a]) => oturumAdi(a)); if (ortak.length) ayniKimlik = ortak.filter(([a, d]) => kutu.degerler().get(a) === d).map(([a]) => a);
    /* Aynı adda çerez dursa bile girişte yeni bir oturum çerezi verildiyse kimlik yenilenmiştir. */
    if (ayniKimlik?.length && [...kutu.degerler().keys()].some((a) => oturumAdi(a) && !once.has(a))) ayniKimlik = [];
  }
  if (kodIstiyor(inis.r.govde)) throw new Durdu("Site iki adımlı doğrulama istiyor. Tarayıcınızdan giriş yapıp oturum çerezi seçeneğini kullanın.");
  if (inis.r.durum >= 400 || girisFormu(inis.r.govde, `https://${konak}${inis.yol}`)) throw new Durdu(g.cerez ? "Bu çerezle oturum açık görünmüyor. Çerezi yeniden kopyalayıp deneyin." : "Giriş kabul edilmedi. Kullanıcı adını ve parolayı kontrol edin. Hesabın kilitlenmemesi için yeniden denenmedi.");
  const anon = await dis.al(inis.yol, BOY);
  if (!cikisIzi(inis.r.govde) && anon?.durum === 200 && benzer(anon.govde, inis.r.govde) > 0.97) throw new Durdu("Giriş yapıldığı doğrulanamadı, içerisi dışarıyla aynı görünüyor. Giriş sonrası açılan sayfanın adresini yazıp oturum çereziyle deneyin.");
  yaz(`Oturum açıldı, içerideki sayfalar geziliyor: ${inis.yol.split("?")[0]}`);

  /* ---- İçeride gezinti ---- */
  const k = new Kuyruk(), sayfalar: Gezilen[] = []; let cikisYol: string | null = null, cikisSayfa = inis.yol, dusen = 0;
  const isle = (yol: string, r: Yanit) => { sayfalar.push({ yol, durum: r.durum, baslik: basligi(r.govde), html: r.govde, basliklar: duzBaslik(r.basliklar), cerezler: r.basliklar["set-cookie"] ?? [] }); if (!cikisYol) { cikisYol = cikisBul(r.govde, konak, yol); cikisSayfa = yol; } if (r.durum < 400) k.ekle(baglantilar(r.govde, konak, yol).filter(icGezilir)); };
  k.ekle([inis.yol]); k.al(); isle(inis.yol, inis.r);
  const gezBitis = Date.now() + 100_000; let istenen = 1;
  await havuz(Array.from({ length: 4 }), 4, async () => {
    let bos = 0;
    while (istenen < SINIR && !ist.kapali && Date.now() < gezBitis && bos < 30 && dusen < 5) {
      const y = k.al(); if (!y) { bos++; await new Promise((r) => setTimeout(r, 150)); continue; }
      bos = 0; istenen++;
      const r = await ist.al(y, BOY); if (!r) continue;
      if (r.durum >= 300 && r.durum < 400) { const l = r.basliklar.location; if (l) k.ekle(baglantilar(`<a href="${l.replace(/"/g, "")}">`, konak, y).filter(icGezilir)); continue; }
      if (!/html/i.test(String(r.basliklar["content-type"] ?? ""))) continue;
      if (girisFormu(r.govde, `https://${konak}${y}`)) { dusen++; continue; }
      isle(y, r); if (sayfalar.length % 10 === 0) yaz(`${sayfalar.length} iç sayfa gezildi, sırada ${k.kalan} adres`);
    }
  });
  yaz(`${sayfalar.length} iç sayfa gezildi${dusen >= 5 ? ", oturum yarıda düştü" : ""}`);

  /* ---- Yetki denetimi: iç sayfalar bir de oturumsuz istenir ---- */
  const anaDis = await dis.al("/", BOY), herkese = new Set(["/", ...(anaDis ? baglantilar(anaDis.govde, konak, "/") : [])]), ilkKlasor = inis.yol.split("?")[0].match(/^\/[^/]+(?=\/)/)?.[0];
  const ozel = sayfalar.filter((s) => s.durum === 200 && !herkese.has(s.yol) && (s.yol === inis.yol || (ilkKlasor && s.yol.startsWith(`${ilkKlasor}/`)) || /(admin|panel|yonetim|dashboard|account|hesab|profil|user|uye|kullanici|order|siparis|ayar|setting|rapor|report)/i.test(s.yol))), acikSayfa: string[] = []; let denenen = 0;
  yaz(`${Math.min(ozel.length, 40)} iç sayfa oturumsuz deneniyor`);
  await havuz(ozel.slice(0, 40), 3, async (s) => { const r = await dis.al(s.yol, BOY); if (!r) return; denenen++; if (r.durum === 200 && !parolaVar(r.govde) && benzer(r.govde, s.html) > 0.9) { acikSayfa.push(`${s.yol}${s.baslik ? `  ${s.baslik}` : ""}`); yaz(`Belirti: girişsiz açılıyor ${s.yol}`); } });

  /* ---- WordPress paneli ---- */
  let wp: OturumOlcum["wp"] = null; const bilgi: [string, string][] = [["Giriş adresi", `https://${konak}${u.pathname}`], ["Tanınan sistem", sistem ?? "Belirlenemedi"], ["Gezilen iç sayfa", String(sayfalar.length)]];
  if (sayfalar.some((s) => /\/wp-admin\//.test(s.html)) && !ist.kapali) {
    yaz("WordPress paneli inceleniyor");
    const [p, d, a, y] = await Promise.all([ist.al("/wp-admin/plugins.php", 2_000_000), ist.al("/wp-admin/plugin-editor.php", BOY), ist.al("/wp-admin/options-general.php", BOY), ist.al("/wp-admin/users.php?role=administrator", BOY)]);
    const yetkili = p?.durum === 200 && /data-plugin=/.test(p.govde), ek: WpEk[] | null = yetkili ? wpEklentiSayfasi(p!.govde) : null;
    if (ek) await havuz(ek.slice(0, 60), 5, async (x) => { const j = await eklentiBilgisi(x.ad); if (j) { x.bakildi = true; x.guncel = j.version; x.kapali = j.closed === true || j.error === "closed"; } });
    const vc = await fetch("https://api.wordpress.org/core/version-check/1.7/", { signal: AbortSignal.timeout(9000), cache: "no-store" }).then((q) => q.json() as Promise<{ offers?: { version: string }[] }>).catch(() => null), surum = sayfalar.map((s) => s.html.match(/<body[^>]{0,800}\bversion-(\d+-\d+(?:-\d+)?)\b/)?.[1]).find(Boolean)?.replace(/-/g, ".");
    if (surum) bilgi.push(["WordPress", surum]);
    wp = { surum, guncel: vc?.offers?.[0]?.version, eklenti: ek, duzenleyici: yetkili && d ? d.durum === 200 && /id=["']newcontent["']/.test(d.govde) : null, uyelik: a?.durum === 200 && /name=["']users_can_register["']/.test(a.govde) ? /<input[^>]{0,300}users_can_register[^>]{0,300}checked/i.test(a.govde) : null, yonetici: y?.durum === 200 && /id=["']user-\d+["']/.test(y.govde) ? new Set([...y.govde.matchAll(/<tr[^>]{0,200}id=["']user-(\d+)["']/g)].map((x) => x[1])).size : null };
    if (ek) bilgi.push(...ek.slice(0, 60).map((x): [string, string] => [`Eklenti: ${x.ad}`, `${x.surum ?? "Sürüm bilinmiyor"}${x.etkin ? "" : ", pasif"}`]));
  }

  /* ---- İçerideki parametreler ---- */
  /* Dışarıdan da görülen parametreler ilk aşamada denendi. */
  const anahtar = (x: { yol: string; ad: string }) => `${x.yol}|${x.ad}`, disHedef = new Set(anaDis ? hedefler([{ yol: "/", html: anaDis.govde }], konak).map(anahtar) : []);
  const h = hedefler(sayfalar, konak, 100, icGezilir).filter((x) => !disHedef.has(anahtar(x))).slice(0, 40); yaz(`İçeride ${h.length} parametre deneniyor`);
  const et = await parametreTest(ist, h, yaz);

  /* ---- Çıkış: hem oturumu kapatır hem eski çerezin geçersizleştiğini ölçer ---- */
  let cikis: OturumOlcum["cikis"] = "atlandi";
  if (!g.cerez) {
    cikis = "bulunamadi";
    const eskiKutu = kutu.kopya(), son = new Istemci(konak, ip, Date.now() + 25_000, iptal, 1, kutu), sonra = new Istemci(konak, ip, Date.now() + 25_000, iptal, 1, eskiKutu);
    /* Çıkış bağlantısı tek kullanımlık belirteç taşıyabilir, bu yüzden sayfadan yeniden okunur. */
    const t = cikisYol ? await son.al(cikisSayfa, BOY) : null, cy = t && cikisBul(t.govde, konak, cikisSayfa);
    if (cy && (await son.al(cy, BOY))) { const y = await sonra.al(inis.yol, BOY); if (y) cikis = y.durum === 200 && !parolaVar(y.govde) && benzer(y.govde, inis.r.govde) > 0.85 ? "yasiyor" : "gecersiz"; yaz("Oturum kapatıldı"); }
    else yaz("Çıkış bağlantısı bulunamadı, oturum kendi süresi dolunca kapanır");
  }

  const cerez = girisCerez.flatMap((c) => { const ad = c.split("=")[0].trim(); if (!oturumAdi(ad) || /max-age=0|expires=thu, 01[- ]jan[- ]1970/i.test(c)) return []; const e = [/;\s*secure/i.test(c) ? "" : "Secure", /;\s*httponly/i.test(c) ? "" : "HttpOnly", /;\s*samesite\s*=/i.test(c) ? "" : "SameSite"].filter(Boolean); return e.length ? [`${ad.slice(0, 60).replace(/[0-9a-f]{16,}/gi, "…")}: ${e.join(", ")} eksik`] : []; });
  const ozelYol = new Set(ozel.map((s) => s.yol)), onbellek = sayfalar.filter((s) => ozelYol.has(s.yol) && !/no-store|private|no-cache/i.test(s.basliklar["cache-control"] ?? "")).map((s) => s.yol);
  /* Dışarıdaki sayfa kuralları içeride de işler; kimlik numarası kuralı yetkili ekranda olağan olabileceği için alınmaz. */
  const sayfa = sayfaKontrol(sayfalar, konak, ist.engel).filter((x) => !["SG-04", "SG-06", "SG-07"].includes(x.kod)).map((x): Kontrol => ({ ...x, modul: "oturum", kod: x.kod.replace("SG", "IS"), ad: `İçeride: ${x.ad}` }));
  const kontroller = [...oturumKontrol({ cerez: [...new Set(cerez)], ayniKimlik, onbellek, icSayfa: ozel.length, acikSayfa, denenen, cikis, wp }, eski), ...etkinKontrol(et, "oturum", "IE"), ...sayfa].filter((x) => !(g.cerez && x.kod === "OT-03"));
  const bilgiler: Bilgi[] = [{ baslik: "Oturumla tarama", satir: bilgi }];
  return { kontroller, bilgiler, sayfalar: sayfalar.map((s) => ({ yol: s.yol, durum: s.durum, baslik: s.baslik, form: formlar(s.html, konak, s.yol).length, ic: true })).sort((a, b) => a.yol.localeCompare(b.yol)) };
}
