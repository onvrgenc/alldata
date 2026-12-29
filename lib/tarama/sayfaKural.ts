/* Gezilen sayfalardan çıkarım yapan saf kurallar. Bulunan kişisel veri ya da gizli değer hiçbir zaman rapora yazılmaz. */
import { kontrol, olculemedi, sayfaCoz } from "./kural.ts";
import type { Kontrol, Onem } from "./tur";

export type Gezilen = { yol: string; durum: number; baslik: string; html: string; basliklar: Record<string, string | undefined>; cerezler: string[] };
/* Durum değiştirebilecek bağlantılara gidilmez. */
const TEHLIKE = /(log-?out|sign-?out|cikis|oturum-?kapat|delete|remove|destroy|[/=_-]sil([/=_&?.-]|$)|unsubscribe|iptal|add-to-cart|sepete|action=|confirm|onayla|vote|oyla|download|indir)/i;
const DOSYA = /\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|docx?|xlsx?|pptx?|zip|rar|7z|gz|mp[34]|webm|woff2?|ttf|css|js|json|xml|rss|exe|apk|dmg)$/i;

export const tehlikeli = (yol: string) => { let t = yol; try { t = decodeURIComponent(yol); } catch { /* bozuk kodlama */ } return TEHLIKE.test(t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i")); };
export function baglantilar(html: string, konak: string, yol: string): string[] {
  const r = new Set<string>();
  for (const [, u] of html.matchAll(/<a\b[^>]{0,1500}?\bhref\s*=\s*["']?([^"'\s>]{1,800})/gi)) {
    let x: URL; try { x = new URL(u.replace(/&(amp|#0?38|#x26);/gi, "&"), `https://${konak}${yol}`); } catch { continue; }
    if (!/^https?:$/.test(x.protocol) || x.hostname !== konak || x.port || x.username) continue;
    if (tehlikeli(x.pathname + x.search) || DOSYA.test(x.pathname)) continue;
    r.add(x.pathname + x.search);
  }
  return [...r];
}
/* Aynı kalıptaki sayfaların (haber/1, haber/2…) taramayı doldurmasını önler. */
export class Kuyruk {
  private gorulen = new Set<string>(); private kalip = new Map<string, number>(); private sira: string[] = [];
  ekle(l: string[]) { for (const y of l) { const u = new URL(y, "https://x"), k = `${u.pathname.replace(/[^/]*$/, "")}|${[...u.searchParams.keys()].sort().join(",")}`, n = this.kalip.get(k) ?? 0; if (this.gorulen.has(y) || n >= (u.search ? 3 : u.pathname.split("/").length > 2 ? 8 : 40)) continue; this.gorulen.add(y); this.kalip.set(k, n + 1); this.sira.push(y); } }
  al() { return this.sira.shift(); }
  get kalan() { return this.sira.length; }
}

/* Açılış ve kapanış etiketi arasını doğrusal sürede ayırır; bozuk HTML geri izlemeye yol açmaz. */
export function bloklar(html: string, ac: string, kapa: string, sinir = 200): { bas: number; son: number; ic: string }[] {
  const k = html.toLowerCase(), r: { bas: number; son: number; ic: string }[] = []; let i = 0;
  while (r.length < sinir) { const b = k.indexOf(ac, i); if (b < 0) break; const s = k.indexOf(kapa, b + ac.length); if (s < 0) break; r.push({ bas: b, son: s + kapa.length, ic: html.slice(b + ac.length, s) }); i = s + kapa.length; }
  return r;
}
export const betiksiz = (html: string) => { let r = "", i = 0; for (const b of bloklar(html, "<script", "</script>", 2000)) { r += html.slice(i, b.bas) + " "; i = b.son; } return r + html.slice(i); };

export type Form = { yontem: string; hedef: string; parola: boolean; dosya: boolean; belirtec: boolean };
export function formlar(html: string, konak: string, yol: string): Form[] {
  const meta = /<meta[^>]{0,200}name\s*=\s*["']?(csrf|_token|xsrf)/i.test(html);
  return bloklar(html, "<form", "</form>", 20).flatMap((b) => {
    const s = b.ic.indexOf(">"); if (s < 0) return [];
    const oz = b.ic.slice(0, s), ic = b.ic.slice(s + 1, s + 60000);
    const e = oz.match(/\baction\s*=\s*["']?([^"'\s>]{1,500})/i)?.[1] ?? ""; let h: URL; try { h = new URL(e, `https://${konak}${yol}`); } catch { return []; }
    const alan = [...ic.matchAll(/<input\b([^>]{0,1500})>/gi)].map((x) => x[1]);
    return [{ yontem: /\bmethod\s*=\s*["']?post/i.test(oz) ? "POST" : "GET", hedef: h.origin + h.pathname, parola: alan.some((a) => /type\s*=\s*["']?password/i.test(a)), dosya: alan.some((a) => /type\s*=\s*["']?file/i.test(a)), belirtec: meta || alan.some((a) => /name\s*=\s*["']?[^"'>\s]*(csrf|xsrf|token|nonce|__RequestVerification|__VIEWSTATE|form_build_id|captcha)/i.test(a)) }];
  });
}
export function tcMi(s: string) {
  if (!/^[1-9]\d{10}$/.test(s)) return false;
  const d = [...s].map(Number), t = d[0] + d[2] + d[4] + d[6] + d[8], c = d[1] + d[3] + d[5] + d[7];
  return (((t * 7 - c) % 10) + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}
/* Sağlaması tutan numara tek başına yetmez; yakınında kimlik ifadesi ya da birden çok numara aranır. */
export function tcSay(html: string) {
  const m = betiksiz(html).replace(/<[^>]{0,2000}>/g, " "), l = [...m.matchAll(/(?<![\d.,])\d{11}(?![\d.,]*\d)/g)].filter((x) => tcMi(x[0])), tek = new Set(l.map((x) => x[0]));
  return l.some((x) => /(t\.?\s?c\.?|kimlik|vatanda)/i.test(m.slice(Math.max(0, x.index - 100), x.index))) || tek.size >= 5 ? tek.size : 0;
}
const HATA: [string, RegExp][] = [["Veritabanı hatası", /(You have an error in your SQL syntax|Warning: (mysqli?|pg)_\w+\(|ORA-\d{5}: |Unclosed quotation mark after|SQLSTATE\[\w+\]|Microsoft OLE DB Provider)/], ["PHP hatası", /<b>(Warning|Fatal error|Parse error|Notice)<\/b>:\s{1,3}[^<]{3,300} in <b>[^<]{3,300}<\/b> on line/], ["ASP.NET hatası", /Server Error in '[^']{0,100}' Application|\[(\w+Exception)[^\]]{0,300}\]\s{0,20}\n?\s{0,20}System\./], ["Yığın izi", /Traceback \(most recent call last\)|at [\w.$]{3,120}\([\w]{1,80}\.java:\d+\)|Whoops, looks like something went wrong|DisallowedHost at \//]];
export const hataBul = (html: string) => HATA.filter(([, r]) => r.test(html)).map(([a]) => a);
const IC_IP = /(?<![\d.])(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?![\d.])/;
export const yorumIzi = (html: string) => bloklar(html, "<!--", "-->", 500).some(({ ic: b }) => /\b(password|passwd|parola|şifre|sifre)\s*[:=]\s*\S{3,}|\b(TODO|FIXME|HACK)\b/i.test(b.slice(0, 5000)));

export function sayfaKontrol(l: Gezilen[], konak: string, engel: boolean): Kontrol[] {
  const AD: [string, string][] = [["SG-01", "Form gönderim güvenliği"], ["SG-02", "Form sahteciliği koruması"], ["SG-03", "Hata iletisi sızıntısı"], ["SG-04", "Kişisel veri görünürlüğü"], ["SG-05", "Sitedeki şifresiz içerik"], ["SG-06", "Sitedeki çerezler"], ["SG-07", "Başlık tutarlılığı"], ["SG-08", "Kod yorumlarındaki izler"], ["SG-09", "Sayfalarda iç ağ adresi"]];
  const tamam = l.filter((s) => s.durum < 400);
  if (!tamam.length) return AD.map(([k, a]) => olculemedi("kesif", k, a, engel ? "Site istekleri engelledi, sayfalar gezilemedi" : "Gezilecek sayfa bulunamadı"));
  const r: Kontrol[] = [], y = (i: number, onem: Onem, kotu: string[], tavan: number, iyi: string, sorun: string, etki: string, cozum: string, kaynak: string) => r.push(kontrol("kesif", AD[i][0], AD[i][1], onem, kotu.length ? 0 : tavan, tavan, { durum: kotu.length ? sorun : iyi, kanit: kotu.length ? [...kotu.slice(0, 15), ...(kotu.length > 15 ? [`ve ${kotu.length - 15} tane daha`] : [])] : undefined, etki, cozum, kaynak }));
  const n = `${tamam.length} sayfada bulunmadı`, f = tamam.flatMap((s) => formlar(s.html, konak, s.yol).map((x) => ({ ...x, yol: s.yol })));
  const tek = (x: string[]) => [...new Set(x)];
  const acik = tek(f.filter((x) => x.hedef.startsWith("http:") || (x.parola && x.yontem === "GET")).map((x) => `${x.hedef.startsWith("http:") ? "Şifresiz hedef" : "Parola adres satırında gidiyor"}: ${x.hedef}`));
  y(0, "yuksek", acik, 5, f.length ? `${tek(f.map((x) => x.hedef)).length} form hedefi uygun` : "Form bulunmadı", `${acik.length} form güvensiz gönderiyor`, "Formdaki bilgi yolda okunabilir ya da sunucu kayıtlarına düşebilir.", "Formu HTTPS adresine ve POST yöntemiyle gönderin.", "CWE-319, CWE-598");
  const cs = tek(f.filter((x) => x.yontem === "POST" && !x.belirtec && new URL(x.hedef).hostname === konak).map((x) => `${x.hedef} (${x.yol})`));
  y(1, "dusuk", cs, 2, f.some((x) => x.yontem === "POST") ? "POST formlarında belirteç görüldü" : "POST formu bulunmadı", `${cs.length} formda belirteç görülmedi`, "Başka bir site, oturumu açık kullanıcı adına bu formu gönderebilir. SameSite çerez veya kaynak denetimi varsa risk düşer, elle doğrulanmalıdır.", "Formlara her oturuma özel belirteç ekleyin.", "CWE-352");
  const ht = l.flatMap((s) => hataBul(s.html).map((h) => `${s.yol}: ${h}`));
  y(2, "orta", ht, 4, `${l.length} sayfada bulunmadı`, `${ht.length} sayfada hata ayrıntısı var`, "Hata ayrıntıları veritabanı yapısı ve dosya yolları hakkında bilgi verir.", "Yayın ortamında ayrıntılı hata gösterimini kapatın.", "CWE-209");
  const tc = tamam.map((s) => [s.yol, tcSay(s.html)] as const).filter(([, a]) => a);
  y(3, "yuksek", tc.map(([a, b]) => `${a}: ${b} numara`), 5, n, `${tc.length} sayfada T.C. kimlik numarası biçiminde veri var`, "Kişisel verinin herkese açık olması KVKK ihlali olabilir. Biçime göre bulunmuştur, elle doğrulanmalıdır.", "Sayfayı kaldırın veya numaraları gizleyin, KVKK bildirim yükümlülüğünü değerlendirin.", "CWE-359, KVKK md. 12");
  const kr = tek(tamam.flatMap((s) => sayfaCoz({ basliklar: {}, cerezler: [], govde: s.html, konak, html: true }).karisik.map((k) => `${s.yol}: ${k}`)));
  y(4, "orta", kr, 3, n, `${kr.length} öğe HTTP ile çağrılıyor`, "HTTPS sayfasında şifresiz çağrılan içerik yolda değiştirilebilir.", "Bağlantıları HTTPS yapın.", "CWE-311");
  const ce = new Map<string, string>(); for (const s of l) for (const c of s.cerezler) { const e = [/;\s*secure/i.test(c) ? "" : "Secure", /;\s*httponly/i.test(c) ? "" : "HttpOnly", /;\s*samesite\s*=/i.test(c) ? "" : "SameSite"].filter(Boolean); if (e.length) ce.set(c.split("=")[0].trim().slice(0, 60), e.join(", ")); }
  y(5, [...ce.values()].some((x) => /Secure/.test(x)) ? "orta" : "dusuk", [...ce].map(([a, e]) => `${a}: ${e} eksik`), 3, "Eksik korumalı çerez görülmedi", `${ce.size} çerezde eksik koruma`, "Korumasız çerez çalınabilir veya başka siteden gelen isteklerle gönderilebilir.", "Oturum çerezlerine Secure, HttpOnly ve SameSite ekleyin.", "CWE-614, CWE-1004");
  const ilk = tamam[0].basliklar, bs = ["content-security-policy", "x-frame-options", "strict-transport-security", "x-content-type-options"].filter((b) => ilk[b]).flatMap((b) => tamam.filter((s) => !s.basliklar[b]).map((s) => `${s.yol}: ${b} yok`));
  y(6, "dusuk", bs, 1, "Sayfalar arasında fark yok", `${bs.length} yerde ana sayfadaki koruma eksik`, "Koruma yalnızca bazı sayfalarda varsa saldırı korumasız sayfadan yapılabilir.", "Güvenlik başlıklarını sunucu genelinde tanımlayın.", "CWE-693");
  const yr = tamam.filter((s) => yorumIzi(s.html)).map((s) => s.yol);
  y(7, "dusuk", yr, 1, n, `${yr.length} sayfanın yorumlarında iz var`, "Kod yorumlarındaki parola veya geliştirici notu saldırgana ipucu verir. İçerik rapora alınmamıştır.", "Yayın öncesinde yorumları temizleyin.", "CWE-615");
  const ic = tamam.filter((s) => IC_IP.test(s.html)).map((s) => s.yol);
  y(8, "dusuk", ic, 1, n, `${ic.length} sayfada iç ağ adresi geçiyor`, "İç ağ yapısı hakkında bilgi verir.", "İç adresleri sayfa kodundan çıkarın.", "CWE-200");
  return r;
}
