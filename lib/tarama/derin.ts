import "server-only";
import { iste, type Yanit } from "./ag";
import { derinKontrol, kitaplik, sirBul, YOLLAR, DERIN_AD, type DerinOlcum } from "./derinKural";
import { olculemedi } from "./kural";
import type { Kontrol } from "./tur";

const ESZAMAN = 4, BUTCE = 35_000, OKU = 6000;

/* Yalnızca DNS onayı sunucuda yeniden doğrulanan alan adında çağrılır.
   Az sayıda, sıradan GET isteği gönderir; parola denemez, veri değiştirmez, bulduğu açığı kullanmaz. */
export async function derinTara(site: { yanit: Yanit; konak: string; ip: string } | null, kok: string, yaz: (m: string) => void): Promise<Kontrol[]> {
  const hepsi = (d: string) => Object.entries(DERIN_AD).slice(0, 8).map(([k, a]) => olculemedi("derin", k, a, d));
  if (!site) return hepsi("Siteye HTTPS ile ulaşılamadı");
  if (site.konak !== kok && !site.konak.endsWith(`.${kok}`)) { yaz(`Site ${site.konak} adresine yönleniyor, onay dışı olduğu için durduruldu`); return hepsi(`Site onaylı olmayan ${site.konak} adresine yönleniyor`); }
  if (site.yanit.basliklar["x-vercel-id"]) { yaz("Barındırma sağlayıcısının kuralları gereği durduruldu"); return hepsi("Barındırma sağlayıcısı bu testi yalnızca ücretli planlarda kabul ediyor, yapılmadı"); }

  const bitis = Date.now() + BUTCE; let engelli = 0, giden = 0, dur = false;
  const al = async (yol: string, ustBoy = OKU, yontem: "GET" | "OPTIONS" = "GET") => {
    if (dur || Date.now() > bitis) return null;
    try {
      const r = await iste("https:", site.konak, yol, site.ip, yontem === "GET", { ustBoy, yontem });
      giden++;
      if ([403, 406, 429, 503].includes(r.durum)) engelli++;
      if (r.durum === 429) { dur = true; yaz("Site hız sınırı uyguladı, istekler durduruldu"); }
      return r;
    } catch { return null; }
  };
  const havuz = async <T,>(l: T[], f: (x: T) => Promise<void>) => { let i = 0; await Promise.all(Array.from({ length: ESZAMAN }, async () => { while (i < l.length) await f(l[i++]); })); };

  const o: DerinOlcum = { engel: false, bulunan: [], bakilan: new Set(), betik: 0, kitap: [], sirlar: [], harita: [], wpKullanici: null, yontem: null };
  yaz(`${YOLLAR.length} hassas adres denetleniyor`);
  await havuz(YOLLAR, async (y) => {
    const r = await al(y.yol);
    if (!r) return;
    o.bakilan.add(y.yol);
    if (r.durum === 200 && y.esles({ durum: r.durum, tur: String(r.basliklar["content-type"] ?? ""), govde: r.govde })) { o.bulunan.push({ grup: y.grup, ad: y.ad, yol: y.yol }); yaz(`Bulgu: ${y.yol}`); }
  });
  /* Kendi güvenlik duvarı bütün isteği kesiyorsa "bulunmadı" demek yanıltıcı olur. */
  o.engel = dur || giden === 0 || engelli > giden * 0.6;

  const betik = [...new Set([...site.yanit.govde.matchAll(/<script\b[^>]{0,1000}?\bsrc\s*=\s*["']?([^"'\s>]{1,500})/gi)].flatMap(([, u]) => { try { const x = new URL(u, `https://${site.konak}/`); return x.protocol === "https:" && x.hostname === site.konak && !x.port ? [x.pathname + x.search] : []; } catch { return []; } }))].slice(0, 12);
  yaz(`${betik.length} yerel betik inceleniyor`);
  const kitap = new Map<string, DerinOlcum["kitap"][number]>(), sir = new Set<string>();
  const js = (m: string, yer: string) => { for (const k of kitaplik(m)) kitap.set(`${k.ad} ${k.surum}`, k); for (const s of sirBul(m)) sir.add(`${s} (${yer})`); };
  js(site.yanit.govde, "ana sayfa");
  await havuz(betik, async (b) => {
    const r = await al(b, 900_000);
    if (!r || r.durum !== 200) return;
    o.betik++; js(r.govde, b.split("?")[0].slice(0, 120));
    const h = r.govde.slice(-400).match(/\/\/[#@]\s*sourceMappingURL=([^\s'"]{1,300})\s*$/)?.[1];
    if (h && !h.startsWith("data:")) try { const u = new URL(h, `https://${site.konak}${b}`); if (u.hostname === site.konak && !u.port) { const m = await al(u.pathname, 2000); if (m?.durum === 200 && /^\s*\{[\s\S]{0,300}"(version|sources|file)"/.test(m.govde)) o.harita.push(u.pathname.slice(0, 160)); } } catch { /* geçersiz adres */ }
  });
  o.kitap = [...kitap.values()]; o.sirlar = [...sir];
  o.php = String(site.yanit.basliklar["x-powered-by"] ?? "").match(/PHP\/(\d+\.\d+(?:\.\d+)?)/i)?.[1];
  if (/\/wp-(content|includes)\//.test(site.yanit.govde)) { const r = await al("/wp-json/wp/v2/users?per_page=20&_fields=slug", 20_000); if (r) { let n = 0; try { const j = JSON.parse(r.govde) as unknown; if (r.durum === 200 && Array.isArray(j)) n = j.length; } catch { /* liste değil */ } o.wpKullanici = n; } }
  const m = await al("/", 0, "OPTIONS"); if (m) o.yontem = String(m.basliklar.allow ?? "").split(",").map((x) => x.trim().toUpperCase()).filter(Boolean);
  yaz(`${giden} istek gönderildi, ${o.bulunan.length} açık adres${o.engel ? ", istekler büyük ölçüde engellendi" : ""}`);
  return derinKontrol(o);
}
