/* Giriş ekranı, çerez ve oturum için saf kurallar. Kullanıcı adı, parola ve çerez değeri hiçbir zaman sonuca yazılmaz. */
import { kontrol, olculemedi } from "./kural.ts";
import { betiksiz, bloklar, tehlikeli } from "./sayfaKural.ts";
import type { Kontrol, Onem } from "./tur";

/* Tek konağa ait basit çerez kutusu */
export class Kutu {
  private m = new Map<string, string>();
  constructor(ilk = "") { for (const p of ilk.split(";")) { const i = p.indexOf("="); if (i > 0) this.koy(p.slice(0, i).trim(), p.slice(i + 1).trim()); } }
  private koy(a: string, d: string) { if (/^[!#$%&'*+\-.^_`|~0-9A-Za-z]{1,200}$/.test(a) && /^[\x21-\x7e]{0,4096}$/.test(d) && this.m.size < 60) this.m.set(a, d); }
  isle(l: string[]) {
    for (const c of l) {
      const [ilk, ...oz] = c.split(";"), i = ilk.indexOf("="); if (i < 1) continue;
      const ad = ilk.slice(0, i).trim(), son = oz.find((x) => /^\s*expires=/i.test(x))?.split("=")[1], omur = oz.find((x) => /^\s*max-age=/i.test(x))?.split("=")[1];
      if ((omur !== undefined && Number(omur) <= 0) || (omur === undefined && son && Date.parse(son) < Date.now())) this.m.delete(ad); else this.koy(ad, ilk.slice(i + 1).trim());
    }
  }
  baslik(): Record<string, string> { return this.m.size ? { Cookie: [...this.m].map(([a, d]) => `${a}=${d}`).join("; ") } : {}; }
  kopya() { const k = new Kutu(); k.m = new Map(this.m); return k; }
  get bos() { return !this.m.size; }
  degerler(): ReadonlyMap<string, string> { return this.m; }
}

const varlik = (s: string) => s.replace(/&#x([0-9a-f]{1,6});/gi, (_, h) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff))).replace(/&#(\d{1,7});/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff))).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const nitelik = (e: string, ad: string) => { const m = e.match(new RegExp(`(?:^|\\s)${ad}\\s*=\\s*(?:"([^"]{0,5000})"|'([^']{0,5000})'|([^\\s"'>]{1,2000}))`, "i")); return m ? varlik(m[1] ?? m[2] ?? m[3] ?? "") : undefined; };

export type GirisFormu = { hedef: URL; post: boolean; alan: [string, string][]; ad: string; parola: string; captcha: boolean };
const CAPTCHA = /g-recaptcha|h-captcha|cf-turnstile|recaptcha\/api|name=["'][^"']*captcha/i;
/* Tek parola alanı olan ilk form giriş formudur; iki parola alanı üyelik ya da parola değiştirme formudur. */
export function girisFormu(html: string, adres: string): GirisFormu | null {
  for (const b of bloklar(html, "<form", "</form>", 30)) {
    const s = b.ic.indexOf(">"); if (s < 0) continue;
    const oz = b.ic.slice(0, s), ic = b.ic.slice(s + 1, s + 80_000), g = [...ic.matchAll(/<(?:input|button)\b([^>]{0,6000})>/gi)].map((x) => ({ tur: (nitelik(x[1], "type") ?? (/^<b/i.test(x[0]) ? "submit" : "text")).toLowerCase(), ad: nitelik(x[1], "name"), deger: nitelik(x[1], "value") ?? "" }));
    const p = g.filter((x) => x.tur === "password" && x.ad); if (p.length !== 1) continue;
    const once = g.slice(0, g.indexOf(p[0])), kul = [...once].reverse().find((x) => ["text", "email", "tel", "number"].includes(x.tur) && x.ad); if (!kul) continue;
    let hedef: URL; try { hedef = new URL(nitelik(oz, "action") || adres, adres); } catch { continue; }
    const gonder = g.find((x) => x.tur === "submit" && x.ad);
    return { hedef, post: /post/i.test(nitelik(oz, "method") ?? ""), alan: [...g.filter((x) => x.tur === "hidden" && x.ad).slice(0, 60), ...(gonder ? [gonder] : [])].map((x) => [x.ad!, x.deger]), ad: kul.ad!, parola: p[0].ad!, captcha: CAPTCHA.test(ic) };
  }
  return null;
}
export const parolaVar = (html: string) => /<input\b[^>]{0,2000}type\s*=\s*["']?password/i.test(html);
export const kodIstiyor = (html: string) => !parolaVar(html) && /<input\b[^>]{0,2000}name\s*=\s*["']?[^"'>\s]{0,40}(otp|2fa|two.?factor|authcode|verification|dogrulama_?kod|sms_?kod|one-time)/i.test(html);

const SISTEM: [string, RegExp][] = [["WordPress", /wp-login\.php|id=["']loginform|\/wp-(content|includes)\//], ["Joomla", /com_login|mod-login|\/media\/(system|vendor)\/js\/|Joomla!/], ["Drupal", /user-login-form|drupalSettings|Drupal\.settings/], ["OpenCart", /route=(common|account)\/login/], ["PrestaShop", /PrestaShop|id=["']login_form["'][\s\S]{0,2000}AdminLogin/i], ["Magento", /Magento_|mage\/cookies/], ["Moodle", /moodle-|M\.cfg\s*=/i], ["phpMyAdmin", /pma_username/], ["Roundcube", /rcmloginuser|roundcube/i], ["cPanel", /cPanel Login/i], ["Django", /csrfmiddlewaretoken[\s\S]{0,3000}id_username|django/i], ["Laravel", /laravel/i], ["ASP.NET", /__VIEWSTATE/]];
export const sistemBul = (html: string) => SISTEM.find(([, r]) => r.test(html))?.[0];
/* Bağlantısı olmasa da sık kullanılan giriş adresleri */
export const GIRIS_YOLU = ["/wp-login.php", "/administrator/", "/admin", "/admin/login", "/admin/login.php", "/yonetim", "/yonetim/giris", "/panel", "/panel/login", "/login", "/login.php", "/giris", "/giris.php", "/user/login", "/uye-girisi", "/uye/giris", "/account/login", "/auth/login", "/signin", "/hesabim", "/portal", "/personel", "/bayi", "/users/sign_in"];

/* Oturum açıkken bir bağlantı değişiklik yapabilir; dışarıdaki süzgeçten daha sıkıdır. */
const IC = /(nonce|token=|csrf|[?&/=_-](do|op|task|cmd|islem)=|activate|enable|disable|install|update|upgrade|publish|approve|reject|export|import|clear|purge|reset|empty|flush|backup|yedek|sifirla|temizle|guncelle|kaldir|yayin(la|dan)|aktif|pasif|cron|duplicate|clone|kopyala|send|gonder|trash|spam|restore|toggle|change-?state|switch|impersonat|logout|lang=|post-new|welcome=|dismiss|hide|gizle|[/_-](new|create|add|yeni|ekle|olustur)([/?&._-]|$))/i;
export const icGezilir = (yol: string) => { let t = yol; try { t = decodeURIComponent(yol); } catch { /* bozuk kodlama */ } return !tehlikeli(yol) && !IC.test(t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i")); };
export function cikisBul(html: string, konak: string, yol: string): string | null {
  for (const [, e] of html.matchAll(/<a\b([^>]{0,2000})>/gi)) { const h = nitelik(e, "href"); if (!h || !/(log-?_?out|sign-?_?out|cikis|oturum-?kapat|log-?off)/i.test(h)) continue; try { const u = new URL(h, `https://${konak}${yol}`); if (u.protocol === "https:" && u.hostname === konak && !u.port) return u.pathname + u.search; } catch { /* geçersiz adres */ } }
  return null;
}
export const cikisIzi = (html: string) => /(log-?_?out|sign-?_?out|\/cikis|oturum-?kapat|log-?off|>\s*(çıkış|oturumu kapat))/i.test(html);

const metin = (html: string) => betiksiz(html).replace(/<[^>]{0,3000}>/g, " ").toLocaleLowerCase("tr").split(/[^\p{L}\p{N}]+/u).filter((x) => x.length > 1).slice(0, 20_000);
/* Görünen metnin benzerliği, 0 ile 1 arası */
export function benzer(a: string, b: string): number {
  if (a === b) return 1;
  const x = new Map<string, number>(), y = metin(b), xs = metin(a); if (!xs.length && !y.length) return a.length === b.length ? 1 : 0;
  for (const k of xs) x.set(k, (x.get(k) ?? 0) + 1);
  let o = 0; for (const k of y) { const n = x.get(k) ?? 0; if (n) { o++; x.set(k, n - 1); } }
  return (2 * o) / (xs.length + y.length);
}
export const oturumAdi = (ad: string) => /(sess|sid$|^sid|auth|logged_in|token|identity|remember|jwt|giris|oturum)/i.test(ad) && !/(csrf|xsrf|test_cookie)/i.test(ad);

export type WpEk = { ad: string; surum?: string; etkin: boolean; guncel?: string; kapali?: boolean; bakildi?: boolean };
export function wpEklentiSayfasi(html: string): WpEk[] {
  const r = new Map<string, WpEk>();
  for (const b of bloklar(html, "<tr", "</tr>", 1000)) { const s = b.ic.indexOf(">"), e = b.ic.slice(0, s), yol = nitelik(e, "data-plugin"), c = ` ${nitelik(e, "class") ?? ""} `; if (!yol || /plugin-update-tr/.test(c)) continue; const ad = nitelik(e, "data-slug") || yol.split("/")[0]; r.set(yol, { ad: ad.slice(0, 80), etkin: / active /.test(c), surum: b.ic.slice(s).replace(/<[^>]{0,2000}>/g, " ").match(/(?:Version|Sürüm)\s*:?\s*(\d+(?:\.\d+){0,3})/i)?.[1] }); }
  return [...r.values()];
}

export type OturumOlcum = {
  cerez: string[]; ayniKimlik: string[] | null; onbellek: string[]; icSayfa: number;
  acikSayfa: string[]; denenen: number; cikis: "gecersiz" | "yasiyor" | "bulunamadi" | "atlandi";
  wp: null | { surum?: string; guncel?: string; eklenti: WpEk[] | null; duzenleyici: boolean | null; uyelik: boolean | null; yonetici: number | null };
};
export function oturumKontrol(o: OturumOlcum, eskiMi: (a: string, b: string) => boolean): Kontrol[] {
  const r: Kontrol[] = [], y = (kod: string, ad: string, onem: Onem, tavan: number, kotu: string[], iyi: string, sorun: string, etki: string, cozum: string, kaynak: string) => r.push(kontrol("oturum", kod, ad, onem, kotu.length ? 0 : tavan, tavan, { durum: kotu.length ? sorun : iyi, kanit: kotu.length ? [...kotu.slice(0, 20), ...(kotu.length > 20 ? [`ve ${kotu.length - 20} tane daha`] : [])] : undefined, etki, cozum, kaynak }));
  if (!o.denenen) r.push(olculemedi("oturum", "OT-01", "İç sayfalara girişsiz erişim", "Denenebilecek iç sayfa bulunmadı"));
  else y("OT-01", "İç sayfalara girişsiz erişim", "yuksek", 12, o.acikSayfa, `${o.denenen} iç sayfa oturumsuz istendi, hiçbiri açılmadı`, `${o.acikSayfa.length} iç sayfa oturum açmadan da aynı içeriği veriyor`, "Adresi bilen herkes bu sayfaları görebilir. Bilerek herkese açılmış sayfa olabilir, elle doğrulanmalıdır.", "Yetki denetimini menüde değil, her sayfanın ve her uç noktanın sunucu tarafında yapın.", "OWASP A01, CWE-862");
  if (o.ayniKimlik === null) r.push(olculemedi("oturum", "OT-02", "Girişte oturum yenileme", "Oturum çerezi girişten önce verilmediği için bakılmadı"));
  else y("OT-02", "Girişte oturum yenileme", "orta", 4, o.ayniKimlik, "Oturum kimliği girişte değişiyor", "Oturum kimliği girişten sonra aynı kalıyor", "Saldırgan önceden bildiği bir oturum kimliğini kullanıcıya kabul ettirip giriş sonrasında kullanabilir.", "Başarılı girişten hemen sonra oturum kimliğini yenileyin.", "CWE-384");
  y("OT-03", "Oturum çerezi koruması", "orta", 4, o.cerez, "Girişte verilen çerezler korumalı", `${o.cerez.length} çerezde eksik koruma`, "Oturum çerezini ele geçiren kişi parolaya gerek kalmadan hesaba girer.", "Oturum çerezine Secure, HttpOnly ve SameSite ekleyin.", "CWE-614, CWE-1004");
  y("OT-04", "İç sayfaların önbelleği", "dusuk", 2, o.onbellek, `${o.icSayfa} iç sayfa uygun`, `${o.onbellek.length} iç sayfa önbelleğe alınabilir`, "Ortak bilgisayarda çıkış yapıldıktan sonra bile sayfa geri tuşuyla görülebilir.", "Oturum gerektiren sayfalarda Cache-Control: no-store gönderin.", "CWE-525");
  if (o.cikis === "bulunamadi" || o.cikis === "atlandi") r.push(olculemedi("oturum", "OT-05", "Çıkışın geçerliliği", o.cikis === "atlandi" ? "Oturumunuzu kapatmamak için denenmedi" : "Bağlantıyla çalışan bir çıkış bulunamadı"));
  else y("OT-05", "Çıkışın geçerliliği", "orta", 4, o.cikis === "yasiyor" ? ["Çıkıştan sonra eski çerezle iç sayfa açıldı"] : [], "Çıkıştan sonra eski oturum kullanılamıyor", "Çıkış yapılsa da oturum sunucuda açık kalıyor", "Çalınmış bir oturum, kullanıcı çıkış yapsa bile kullanılmaya devam eder.", "Çıkışta oturumu sunucu tarafında silin.", "CWE-613");
  if (o.wp) {
    const e = o.wp.eklenti;
    if (!e) r.push(olculemedi("oturum", "WI-01", "Kurulu eklentiler", "Hesabın yetkisi eklenti listesini görmeye yetmiyor"));
    else {
      const bakilmayan = e.filter((x) => !x.bakildi).length, k = e.filter((x) => x.kapali || (x.surum && x.guncel && eskiMi(x.surum, x.guncel))), pasif = e.filter((x) => !x.etkin);
      if (!k.length && bakilmayan) r.push(olculemedi("oturum", "WI-01", "Kurulu eklentiler", `${e.length} eklenti kurulu, ${bakilmayan} tanesinin güncel sürümüne ulaşılamadı`));
      else y("WI-01", "Kurulu eklentiler", k.some((x) => x.kapali) ? "yuksek" : "orta", 6, k.map((x) => `${x.ad} ${x.surum ?? "sürüm bilinmiyor"}${x.kapali ? ", mağazadan kaldırılmış" : `, güncel ${x.guncel}`}${x.etkin ? "" : ", pasif"}`), `${e.length} eklenti kurulu, mağazadaki sürümlerden eski olan yok`, `${e.length} eklentinin ${k.length} tanesi eski veya mağazadan kaldırılmış`, "Dışarıdan görünmeyenler dahil bütün eklentilere bakıldı. Mağaza dışı ücretli eklentiler karşılaştırılamaz.", "Eski eklentileri güncelleyin, mağazadan kaldırılanların yerine başkasını kurun.", "wordpress.org, CWE-1104");
      y("WI-02", "Kullanılmayan eklentiler", "dusuk", 1, pasif.map((x) => x.ad), "Pasif eklenti yok", `${pasif.length} pasif eklenti duruyor`, "Pasif eklentinin dosyaları sunucuda kalır, açığı varsa yine kullanılabilir.", "Kullanmadığınız eklentileri silin.", "CWE-1104");
    }
    if (o.wp.surum) {
      if (!o.wp.guncel) r.push(olculemedi("oturum", "WI-06", "WordPress çekirdeği", `${o.wp.surum} kurulu, güncel sürüme ulaşılamadı`));
      else y("WI-06", "WordPress çekirdeği", "orta", 4, eskiMi(o.wp.surum, o.wp.guncel) ? [`WordPress ${o.wp.surum}, güncel ${o.wp.guncel}`] : [], `${o.wp.surum}, güncel`, `${o.wp.surum} kurulu, güncel sürüm ${o.wp.guncel}`, "Eski sürümlerin açıkları herkesçe bilinir ve otomatik taranır.", "Yedek alıp WordPress'i güncelleyin.", "wordpress.org");
    }
    if (o.wp.duzenleyici !== null) y("WI-03", "Panelden kod düzenleme", "orta", 3, o.wp.duzenleyici ? ["/wp-admin/plugin-editor.php"] : [], "Kapalı", "Yönetici panelinden PHP kodu değiştirilebiliyor", "Ele geçirilen tek bir yönetici hesabı sunucuda kod çalıştırmaya yeter.", "wp-config.php dosyasına DISALLOW_FILE_EDIT ayarını ekleyin.", "WordPress sertleştirme rehberi");
    if (o.wp.uyelik !== null) y("WI-04", "Herkese açık üyelik", "dusuk", 1, o.wp.uyelik ? ["Ayarlar, Genel, Üyelik"] : [], "Kapalı", "Herkes üye olabiliyor", "Üyelik gerekmiyorsa saldırgana içeride hesap açma imkânı verir.", "Gerekmiyorsa üyeliği kapatın, gerekiyorsa varsayılan rolü Abone yapın.", "CWE-269");
    if (o.wp.yonetici !== null) y("WI-05", "Yönetici sayısı", "dusuk", 1, o.wp.yonetici > 3 ? [`${o.wp.yonetici} yönetici hesabı`] : [], `${o.wp.yonetici} yönetici`, "Yönetici hesabı sayısı fazla", "Her yönetici hesabı sitenin tamamına açılan ayrı bir kapıdır.", "Yalnızca gerekenleri yönetici bırakın, diğerlerini Editör yapın.", "En az yetki ilkesi");
  }
  return r;
}
