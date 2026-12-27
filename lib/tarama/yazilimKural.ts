/* Yazılım sürümlerini tanıyan saf kurallar. Zafiyet bilgisi güncel veritabanından gelir. */
import { kontrol, olculemedi } from "./kural.ts";
import type { Kontrol } from "./tur";

export type Yazilim = { ad: string; paket: string; surum: string };
export type Acik = { kimlik: string[]; onem: "yuksek" | "orta" | "dusuk"; duzelten?: string };
/* a < b */
export const eski = (a: string, b: string) => { const x = a.split(".").map((v) => parseInt(v) || 0), y = b.split(".").map((v) => parseInt(v) || 0); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
const V = "(\\d{1,3}\\.\\d{1,3}\\.\\d{1,3})";
/* ad, npm paketi, dosya içindeki imza */
const KITAP: [string, string, RegExp][] = [
  ["jQuery", "jquery", new RegExp(`jQuery (?:JavaScript Library )?v${V}`)], ["jQuery UI", "jquery-ui", new RegExp(`jQuery UI - v${V}`)], ["Bootstrap", "bootstrap", new RegExp(`Bootstrap (?:[\\w.]{1,30} )?v${V}`)],
  ["AngularJS", "angular", new RegExp(`AngularJS v${V}`)], ["Moment.js", "moment", new RegExp(`//! version : ${V}`)], ["Vue", "vue", new RegExp(`Vue\\.js v${V}`)], ["Axios", "axios", new RegExp(`[Aa]xios v${V}`)],
  ["DOMPurify", "dompurify", new RegExp(`DOMPurify ${V}`)], ["Swiper", "swiper", new RegExp(`Swiper ${V}`)], ["Select2", "select2", new RegExp(`Select2 ${V}`)], ["Handlebars", "handlebars", new RegExp(`handlebars v${V}`, "i")],
  ["Underscore", "underscore", new RegExp(`Underscore\\.js ${V}`)], ["DataTables", "datatables.net", new RegExp(`DataTables ${V}`)], ["Chart.js", "chart.js", new RegExp(`Chart\\.js v${V}`)], ["Lodash", "lodash", /$^/],
];
export function kitaplik(js: string): Yazilim[] { return KITAP.flatMap(([ad, paket, r]) => { const s = js.match(r)?.[1]; return s ? [{ ad, paket, surum: s }] : []; }); }
/* CDN ve dosya adlarındaki sürümler: jquery-3.4.1.min.js, bootstrap@4.0.0, /jquery/3.4.1/ */
export function adrestenKitaplik(u: string): Yazilim[] {
  return KITAP.flatMap(([ad, paket]) => { const p = paket.replace(/[.]/g, "\\$&"), s = u.match(new RegExp(`(?:^|/)${p}(?:\\.js)?[@/-]v?${V}(?=[/.]|$)`, "i"))?.[1]; return s ? [{ ad, paket, surum: s }] : []; });
}
export const sunucuYazilim = (b: Record<string, string | undefined>): Yazilim[] => {
  const t = `${b.server ?? ""} ${b["x-powered-by"] ?? ""}`;
  return ([["PHP", "php", /PHP\/(\d+\.\d+(?:\.\d+)?)/i], ["nginx", "nginx", /nginx\/(\d+\.\d+(?:\.\d+)?)/i], ["Apache", "apache-http-server", /Apache\/(\d+\.\d+(?:\.\d+)?)/i], ["Tomcat", "tomcat", /Tomcat\/(\d+\.\d+(?:\.\d+)?)/i]] as [string, string, RegExp][]).flatMap(([ad, paket, r]) => { const s = t.match(r)?.[1]; return s ? [{ ad, paket, surum: s }] : []; });
};
export type Wp = { surum?: string; guncel?: string; eklenti: { ad: string; surum?: string; guncel?: string; kapali?: boolean }[]; kullanici: number | null };
export function wpEklenti(html: string) { const m = new Map<string, string | undefined>(); for (const [, ad, kalan] of html.matchAll(/\/wp-content\/plugins\/([a-z0-9_-]{2,80})\/([^"'\s>]{0,300})/gi)) { const v = kalan.match(/[?&](?:amp;|#038;)?ver=(\d+(?:\.\d+){1,3})(?=["'&\s]|$)/)?.[1]; m.set(ad.toLowerCase(), m.get(ad.toLowerCase()) ?? v); } return m; }

export function yazilimKontrol(o: { kitap: (Yazilim & { acik: Acik[] | null })[]; sunucu: (Yazilim & { bitti: string | null | undefined })[]; wp: Wp | null; okundu: boolean }): Kontrol[] {
  const r: Kontrol[] = [], a = o.kitap.filter((x) => x.acik?.length), bilinmeyen = o.kitap.filter((x) => x.acik === null);
  if (!o.okundu && !o.kitap.length) r.push(olculemedi("yazilim", "YZ-01", "Kitaplıklardaki bilinen açıklar", "Betikler okunamadı"));
  else if (!a.length && bilinmeyen.length) r.push(olculemedi("yazilim", "YZ-01", "Kitaplıklardaki bilinen açıklar", "Zafiyet veritabanına ulaşılamadı"));
  else r.push(kontrol("yazilim", "YZ-01", "Kitaplıklardaki bilinen açıklar", a.some((x) => x.acik!.some((y) => y.onem === "yuksek")) ? "yuksek" : "orta", a.length ? 0 : 6, 6, {
    durum: a.length ? `${a.length} kitaplıkta ${a.reduce((t, x) => t + x.acik!.length, 0)} kayıtlı açık` : o.kitap.length ? `${o.kitap.length} kitaplıkta kayıtlı açık yok` : "Sürümü tanınan kitaplık yok",
    kanit: a.length ? a.flatMap((x) => [`${x.ad} ${x.surum}`, ...x.acik!.slice(0, 8).map((y) => `  ${y.kimlik.join(", ")}${y.duzelten ? `, düzelten sürüm ${y.duzelten}` : ""}`)]) : o.kitap.length ? o.kitap.map((x) => `${x.ad} ${x.surum}`) : undefined,
    etki: "Sürüme göre eşleştirilmiştir. Açığın bu sitede kullanılabilir olup olmadığı ayrıca incelenmelidir.", cozum: "Kitaplıkları düzelten sürüme veya sonrasına yükseltin.", kaynak: "OSV zafiyet veritabanı, OWASP A06" }));
  if (o.sunucu.length) {
    const b = o.sunucu.filter((x) => x.bitti), bil = o.sunucu.filter((x) => x.bitti === undefined);
    r.push(!b.length && bil.length ? olculemedi("yazilim", "YZ-02", "Sunucu yazılımı desteği", "Destek takvimine ulaşılamadı") : kontrol("yazilim", "YZ-02", "Sunucu yazılımı desteği", "orta", b.length ? 0 : 4, 4, { durum: b.length ? `${b.map((x) => `${x.ad} ${x.surum}`).join(", ")}: destek bitmiş` : "Desteklenen sürümler", kanit: o.sunucu.map((x) => `${x.ad} ${x.surum}${x.bitti ? `, destek sonu ${x.bitti}` : ""}`), etki: "Desteği biten sürüme güvenlik düzeltmesi gelmez. Linux dağıtımınız kendi düzeltmelerini veriyor olabilir.", cozum: "Desteklenen bir sürüme geçin.", kaynak: "endoflife.date, CWE-1104" }));
  }
  if (o.wp) {
    const w = o.wp, g = w.surum && w.guncel ? eski(w.surum, w.guncel) : null;
    r.push(g === null ? olculemedi("yazilim", "YZ-03", "WordPress sürümü", "Sürüm belirlenemedi") : kontrol("yazilim", "YZ-03", "WordPress sürümü", "orta", g ? 0 : 3, 3, { durum: g ? `${w.surum} kullanılıyor, güncel sürüm ${w.guncel}` : `${w.surum}, güncel`, kanit: [`WordPress ${w.surum}`], etki: "Eski sürümlerin açıkları herkesçe bilinir ve otomatik taranır.", cozum: "Yedek alıp WordPress'i güncelleyin.", kaynak: "wordpress.org" }));
    const e = w.eklenti.filter((x) => x.kapali || (x.surum && x.guncel && eski(x.surum, x.guncel)));
    if (w.eklenti.length) r.push(kontrol("yazilim", "YZ-04", "WordPress eklentileri", e.some((x) => x.kapali) ? "yuksek" : "orta", e.length ? 0 : 4, 4, { durum: e.length ? `${w.eklenti.length} eklentinin ${e.length} tanesi eski veya mağazadan kaldırılmış` : `${w.eklenti.length} eklenti görüldü, eski olan yok`, kanit: (e.length ? e : w.eklenti).slice(0, 25).map((x) => `${x.ad} ${x.surum ?? "sürüm bilinmiyor"}${x.kapali ? ", mağazadan kaldırılmış" : x.guncel && x.surum && eski(x.surum, x.guncel) ? `, güncel ${x.guncel}` : ""}`), etki: "WordPress sitelerine en çok eski eklentiler üzerinden girilir. Yalnızca sayfada iz bırakan eklentiler görülebilir.", cozum: "Eklentileri güncelleyin, kullanılmayanları ve mağazadan kaldırılanları silin.", kaynak: "wordpress.org" }));
    if (w.kullanici !== null) r.push(kontrol("yazilim", "YZ-05", "Kullanıcı adı sızıntısı", "dusuk", w.kullanici ? 0 : 1, 1, { durum: w.kullanici ? `${w.kullanici} kullanıcı adı listeleniyor` : "Listelenmiyor", kanit: w.kullanici ? ["/wp-json/wp/v2/users"] : undefined, etki: "Kullanıcı adlarını bilen saldırganın yalnızca parolayı denemesi yeter.", cozum: "Kullanıcı listesini oturum açmamış ziyaretçiye kapatın.", kaynak: "CWE-200" }));
  }
  return r;
}
