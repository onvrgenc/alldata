/* Etkin testlerin saf kuralları. Değerler zararsızdır: iz bırakan bir işaret, tek tırnak, çarpma işlemi ve yalnızca daraltan AND koşulu.
   Veri okumaz, yazmaz ve silmez; belirti görünce durur. */
import { kontrol, olculemedi } from "./kural.ts";
import { baglantilar, bloklar, hataBul, tehlikeli } from "./sayfaKural.ts";
import { nitelik } from "./girisKural.ts";
import type { Kontrol, ModulKod, Onem } from "./tur";

export type Hedef = { yol: string; ad: string; deger: string; hepsi: [string, string][] };
const ATLA = /^(utm_|fbclid|gclid|_|v$|ver$|nonce|_wpnonce|token|csrf|_token)/i;
export function hedefler(l: { yol: string; html: string }[], konak: string, sinir = 60, izin: (y: string) => boolean = (y) => !tehlikeli(y)): Hedef[] {
  const r = new Map<string, Hedef>(), ekle = (yol: string, hepsi: [string, string][]) => { for (const [ad, deger] of hepsi) if (!ATLA.test(ad) && ad.length < 60 && r.size < sinir && !r.has(`${yol}|${ad}`)) r.set(`${yol}|${ad}`, { yol, ad, deger: deger.slice(0, 100), hepsi }); };
  for (const s of l) for (const y of [s.yol, ...baglantilar(s.html, konak, s.yol)]) { if (!y.includes("?") || !izin(y)) continue; const u = new URL(y, `https://${konak}`); ekle(u.pathname, [...u.searchParams].slice(0, 12)); }
  for (const s of l) for (const b of bloklar(s.html, "<form", "</form>", 20)) {
    const i = b.ic.indexOf(">"), oz = b.ic.slice(0, i), ic = b.ic.slice(i + 1, i + 40_000); if (i < 0 || /post/i.test(nitelik(oz, "method") ?? "") || /type\s*=\s*["']?(password|file)/i.test(ic)) continue;
    let u: URL; try { u = new URL(nitelik(oz, "action") || s.yol, `https://${konak}${s.yol}`); } catch { continue; }
    const alan = [...ic.matchAll(/<(?:input|select|textarea)\b([^>]{0,2000})>/gi)].flatMap((x): [string, string][] => { const a = nitelik(x[1], "name"); return a ? [[a, nitelik(x[1], "value") || "test"]] : []; }).slice(0, 12);
    if (u.protocol === "https:" && u.hostname === konak && !u.port && alan.length && izin(`${u.pathname}?${new URLSearchParams(alan)}`)) ekle(u.pathname, alan);
  }
  return [...r.values()];
}
export const adresKur = (h: Hedef, deger: string) => `${h.yol}?${new URLSearchParams(h.hepsi.map(([a, d]) => [a, a === h.ad ? deger : d]))}`;
export const yerAdi = (h: Hedef) => `${h.yol}  ${h.ad} parametresi`;
export const YONLENME = /^(url|uri|next|return|return_?url|returnto|redirect|redirect_?(to|uri|url)|continue|dest|destination|goto|target|geri|donus|git|yonlendir|hedef|ref|back)$/i;

/* İşaretli değer sayfaya kaçışlanmadan mı dönüyor? */
export const isaret = (m: string) => `${m}'"><i${m}>`;
export const yansidi = (govde: string, m: string) => govde.includes(`<i${m}>`);
export const yeniHata = (ilk: string, test: string) => { const e = new Set(hataBul(ilk)); return hataBul(test).filter((x) => !e.has(x)); };
/* Doğru koşul sayfayı değiştirmiyor, yanlış koşul değiştiriyorsa değer sorguya giriyordur. İki tur aynı sonucu vermelidir. */
export const mantikFarki = (t: { dogru: number; yanlis: number }[]) => t.length > 1 && t.every((x) => x.dogru > 0.98 && x.yanlis < 0.9);

/* Betiklerden API adresleri. Şablonlu ve tehlikeli adresler alınmaz. */
export function uclar(js: string): string[] { return [...new Set([...js.matchAll(/["'`](\/(?:api|rest|ajax|service|services|v[1-9]|wp-json)\/[A-Za-z0-9_\-/.]{1,120})["'`?]/g)].map((x) => x[1].replace(/\/+$/, "")))].filter((x) => !tehlikeli(x) && !/(create|save|kaydet|ekle|register|send|gonder|update|guncelle|reset|clear)/i.test(x)); }
const GIZLI = /"(password|parola|sifre|password_hash|tckn|tc_?(kimlik)?(_?no)?|iban|secret|api_?key|access_?token|refresh_?token)"\s*:\s*"[^"]{4,}"/gi, KISISEL = /"(e-?mail|eposta|phone|telefon|gsm|mobile|address|adres|birth_?date|dogum_?tarihi)"\s*:\s*"[^"]{4,}"/gi;
/* Yalnızca alan adları döner, değer dönmez. Tek bir iletişim e-postası kişisel veri listesi sayılmaz. */
export function hassasAlan(json: string): string[] {
  if (!/^\s*[[{]/.test(json)) return [];
  const g = [...json.matchAll(GIZLI)].map((x) => x[1].toLowerCase()), k = [...json.matchAll(KISISEL)].map((x) => x[1].toLowerCase());
  return [...new Set([...g, ...(k.length >= 5 ? k : [])])];
}

export type EtkinOlcum = { hedef: number; bakilan: number; engel: boolean; yansima: string[]; sorgu: string[]; sablon: string[]; yonlenme: string[]; yonHedef: number; baslik: string[]; hata: string[]; uc: { sayi: number; acik: string[] } | null };
const AD: [string, Onem, number, string, keyof EtkinOlcum, string, string, string][] = [
  ["01", "yuksek", 10, "Sayfaya betik yerleştirme (XSS)", "yansima", "Hazırlanmış bir bağlantıya tıklayan kullanıcının oturumu çalınabilir, sayfa onun adına işlem yapabilir.", "Kullanıcıdan gelen değeri sayfaya yazarken bulunduğu yere göre kaçışlayın ve içerik güvenliği politikası ekleyin.", "CWE-79, OWASP A03"],
  ["02", "yuksek", 14, "Veritabanı sorgusuna müdahale (SQL)", "sorgu", "Saldırgan veritabanını okuyabilir veya değiştirebilir. Tarama yalnızca belirtiyi arar, veri çekmez.", "Sorguları parametreli yazın, değeri metin olarak sorguya eklemeyin. Kayıtlardan daha önce kullanılıp kullanılmadığını inceleyin.", "CWE-89, OWASP A03"],
  ["03", "yuksek", 8, "Şablonda kod çalıştırma", "sablon", "Gönderilen ifade sunucuda hesaplandı. Bu açık çoğu zaman sunucunun ele geçirilmesine kadar gider.", "Kullanıcı girdisini şablonun kendisine değil, yalnızca şablon değişkenine verin.", "CWE-1336"],
  ["04", "orta", 4, "Açık yönlendirme", "yonlenme", "Kurumun adresiyle başlayan bir bağlantı kullanıcıyı sahte siteye götürebilir.", "Yalnızca kendi adreslerinizden oluşan izinli listeye yönlendirin.", "CWE-601"],
  ["05", "orta", 3, "Yanıt başlığına ekleme", "baslik", "Saldırgan yanıta kendi başlığını ekleyip çerez yerleştirebilir ya da önbelleği zehirleyebilir.", "Başlığa yazılan değerlerden satır sonu karakterlerini temizleyin.", "CWE-113"],
  ["07", "orta", 3, "Beklenmeyen girdide hata", "hata", "Hatalı girdi, dosya yolu ve kod ayrıntısını ortaya çıkarıyor.", "Girdiyi doğrulayın, yayın ortamında hata ayrıntısını kapatın.", "CWE-209"],
];
export function etkinKontrol(o: EtkinOlcum, modul: ModulKod = "etkin", on = "ET"): Kontrol[] {
  const ic = on === "ET" ? "" : "İçeride: ", yok = !o.hedef ? "Denenebilecek adres parametresi bulunmadı" : o.engel ? "Site istekleri engelledi, sonuç alınamadı" : o.bakilan < o.hedef * 0.8 ? `${o.hedef} parametrenin ${o.bakilan} tanesi denenebildi` : "";
  const r = AD.map(([n, onem, t, ad, alan, etki, cozum, kaynak]): Kontrol => {
    const l = o[alan] as string[], yonlu = n === "04";
    if (!l.length && (yok || (yonlu && !o.yonHedef))) return olculemedi(modul, `${on}-${n}`, ic + ad, yok || "Yönlendirme yapan parametre bulunmadı");
    return kontrol(modul, `${on}-${n}`, ic + ad, onem, l.length ? 0 : t, t, { durum: l.length ? `${l.length} parametrede belirti var` : `${yonlu ? o.yonHedef : o.bakilan} parametre denendi, bulunmadı`, kanit: l.length ? l.slice(0, 20) : undefined, etki: `${etki} Otomatik testtir, elle doğrulanmalıdır.`, cozum, kaynak });
  });
  if (o.uc) r.push(!o.uc.sayi ? olculemedi(modul, `${on}-06`, "Girişsiz açık API uçları", "Betiklerde API adresi bulunmadı") : kontrol(modul, `${on}-06`, "Girişsiz açık API uçları", "yuksek", o.uc.acik.length ? 0 : 8, 8, { durum: o.uc.acik.length ? `${o.uc.acik.length} uç hassas alan döndürüyor` : `${o.uc.sayi} uç denendi, hassas alan dönmedi`, kanit: o.uc.acik.length ? o.uc.acik.slice(0, 20) : undefined, etki: "Bu uçlar oturum açmadan kişisel veya gizli bilgi veriyor. Değerler rapora alınmamıştır.", cozum: "Uç noktalarda oturum ve yetki denetimi yapın, yanıtta gerekmeyen alanları döndürmeyin.", kaynak: "OWASP API1, CWE-862" }));
  return r.sort((a, b) => a.kod.localeCompare(b.kod));
}
