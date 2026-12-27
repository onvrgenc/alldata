/* Derin taramanın saf kuralları. Yalnızca tespit eder; içerik saklanmaz ve rapora yazılmaz. */
import { kontrol, olculemedi } from "./kural.ts";
import type { Kontrol, Onem } from "./tur";

export type DerinYanit = { durum: number; tur: string; govde: string };
type Yol = { yol: string; grup: "sir" | "yedek" | "bilgi" | "yonetim" | "dizin"; ad: string; esles: (y: DerinYanit) => boolean };
const html = (y: DerinYanit) => /^\s*(<!doctype|<html|<\?xml)/i.test(y.govde);
const duz = (r: RegExp) => (y: DerinYanit) => !html(y) && r.test(y.govde);
const sql = duz(/^(--|\/\*).{0,200}(dump|MySQL|PostgreSQL|MariaDB|phpMyAdmin)|\b(CREATE TABLE|INSERT INTO)\b/ims), arsiv = (y: DerinYanit) => /^(PK\u0003\u0004|\u001f\ufffd|Rar!)/.test(y.govde);

/* Her yol içerik imzasıyla doğrulanır; yalnızca 200 yanıtı bulgu sayılmaz. */
export const YOLLAR: Yol[] = [
  { yol: "/.env", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.env.local", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.env.production", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.git/HEAD", grup: "sir", ad: "Git deposu", esles: duz(/^(ref: refs\/|[0-9a-f]{40}\s*$)/) },
  { yol: "/.svn/wc.db", grup: "sir", ad: "SVN deposu", esles: (y) => y.govde.startsWith("SQLite format 3") },
  { yol: "/.aws/credentials", grup: "sir", ad: "Bulut kimlik dosyası", esles: duz(/aws_access_key_id/i) },
  { yol: "/.vscode/sftp.json", grup: "sir", ad: "Dosya aktarım ayarı", esles: duz(/"(host|password|privateKeyPath)"\s*:/) },
  { yol: "/.htpasswd", grup: "sir", ad: "Parola dosyası", esles: duz(/^[^:\s]{1,64}:(\$|\{SHA\}|[./0-9A-Za-z]{13})/m) },
  { yol: "/id_rsa", grup: "sir", ad: "Özel anahtar", esles: duz(/BEGIN [A-Z ]*PRIVATE KEY/) },
  { yol: "/wp-config.php.bak", grup: "sir", ad: "WordPress ayar yedeği", esles: (y) => /DB_PASSWORD/.test(y.govde) },
  { yol: "/wp-config.php~", grup: "sir", ad: "WordPress ayar yedeği", esles: (y) => /DB_PASSWORD/.test(y.govde) },
  { yol: "/web.config.bak", grup: "sir", ad: "Sunucu ayar yedeği", esles: (y) => /<configuration/i.test(y.govde) },
  { yol: "/backup.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/yedek.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/site.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/www.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/backup.tar.gz", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/backup.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/dump.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/db.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/yedek.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/phpinfo.php", grup: "bilgi", ad: "PHP bilgi sayfası", esles: (y) => /<title>(PHP [\d.]+ - )?phpinfo\(\)/i.test(y.govde) },
  { yol: "/info.php", grup: "bilgi", ad: "PHP bilgi sayfası", esles: (y) => /<title>(PHP [\d.]+ - )?phpinfo\(\)/i.test(y.govde) },
  { yol: "/server-status", grup: "bilgi", ad: "Sunucu durum sayfası", esles: (y) => /Apache Server Status/i.test(y.govde) },
  { yol: "/actuator/env", grup: "bilgi", ad: "Uygulama ortam bilgisi", esles: duz(/"propertySources"/) },
  { yol: "/elmah.axd", grup: "bilgi", ad: "Hata kayıt ekranı", esles: (y) => /Error Log for/i.test(y.govde) },
  { yol: "/trace.axd", grup: "bilgi", ad: "İzleme ekranı", esles: (y) => /Application Trace/i.test(y.govde) },
  { yol: "/storage/logs/laravel.log", grup: "bilgi", ad: "Uygulama kayıt dosyası", esles: duz(/^\[\d{4}-\d\d-\d\d[^\]]*\] \w+\.[A-Z]+:/m) },
  { yol: "/wp-content/debug.log", grup: "bilgi", ad: "WordPress hata kaydı", esles: duz(/^\[\d\d-\w{3}-\d{4}[^\]]*\] PHP /m) },
  { yol: "/.DS_Store", grup: "bilgi", ad: "Dosya listesi (.DS_Store)", esles: (y) => y.govde.slice(0, 40).includes("Bud1") },
  { yol: "/wp-login.php", grup: "yonetim", ad: "WordPress girişi", esles: (y) => /name=["']log["']|id=["']loginform["']/.test(y.govde) },
  { yol: "/administrator/", grup: "yonetim", ad: "Joomla girişi", esles: (y) => /mod-login|com_login/.test(y.govde) },
  { yol: "/phpmyadmin/", grup: "yonetim", ad: "phpMyAdmin", esles: (y) => /pma_username|phpMyAdmin/.test(y.govde) },
  { yol: "/adminer.php", grup: "yonetim", ad: "Adminer", esles: (y) => /<title>[^<]*Adminer/i.test(y.govde) },
  { yol: "/uploads/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/wp-content/uploads/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/backup/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/images/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
];

/* Sürüm karşılaştırması: a < b */
export const eski = (a: string, b: string) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
const KITAP: { ad: string; bul: RegExp; duzeltme: [string, string, string][] }[] = [
  { ad: "jQuery", bul: /jQuery (?:JavaScript Library )?v(\d+\.\d+\.\d+)/, duzeltme: [["0", "3.5.0", "CVE-2020-11022, CVE-2020-11023"]] },
  { ad: "jQuery UI", bul: /jQuery UI - v(\d+\.\d+\.\d+)/, duzeltme: [["0", "1.13.2", "CVE-2022-31160"]] },
  { ad: "Bootstrap", bul: /Bootstrap (?:\w+\.js )?v(\d+\.\d+\.\d+)/, duzeltme: [["0", "3.4.1", "CVE-2019-8331"], ["4.0.0", "4.3.1", "CVE-2019-8331"]] },
  { ad: "AngularJS", bul: /AngularJS v(1\.\d+\.\d+)/, duzeltme: [["0", "2.0.0", "Destek 2021 sonunda bitti"]] },
  { ad: "Moment.js", bul: /\/\/! moment\.js\s*\/\/! version : (\d+\.\d+\.\d+)/, duzeltme: [["0", "2.29.4", "CVE-2022-31129"]] },
];
export function kitaplik(js: string): { ad: string; surum: string; acik?: string; hedef?: string }[] {
  return KITAP.flatMap((k) => { const s = js.slice(0, 5000).match(k.bul)?.[1] ?? (k.ad === "AngularJS" ? undefined : js.match(k.bul)?.[1]); if (!s) return []; const d = k.duzeltme.find(([a, b]) => !eski(s, a) && eski(s, b)); return [{ ad: k.ad, surum: s, acik: d?.[2], hedef: d?.[1] }]; });
}
/* Yalnızca türü döner, bulunan değer hiçbir yere yazılmaz. */
const SIR: [string, RegExp][] = [["Özel anahtar", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{40}/], ["AWS erişim anahtarı", /\bAKIA[0-9A-Z]{16}\b/], ["GitHub anahtarı", /\bgh[pousr]_[A-Za-z0-9]{36}\b/], ["Canlı ödeme anahtarı", /\b[sr]k_live_[A-Za-z0-9]{20,}/], ["Slack anahtarı", /\bxox[abpr]-[0-9]{8,}-[A-Za-z0-9-]{20,}/], ["SendGrid anahtarı", /\bSG\.[\w-]{22}\.[\w-]{43}\b/]];
export const sirBul = (js: string) => SIR.filter(([, r]) => r.test(js)).map(([a]) => a);

export type DerinOlcum = { engel: boolean; bulunan: { grup: Yol["grup"]; ad: string; yol: string }[]; bakilan: Set<string>; betik: number; kitap: ReturnType<typeof kitaplik>; sirlar: string[]; harita: string[]; php?: string; wpKullanici: number | null; yontem: string[] | null };
export const DERIN_AD: Record<string, string> = { "DR-01": "Gizli yapılandırma dosyaları", "DR-02": "Yedek ve veritabanı dökümleri", "DR-03": "Teknik bilgi sayfaları", "DR-04": "Dizin listeleme", "DR-05": "Açık yönetim ekranları", "DR-06": "Betiklerde gömülü anahtar", "DR-07": "Açığı bilinen kitaplıklar", "DR-08": "Kaynak haritaları", "DR-09": "Sunucu dili desteği", "DR-10": "Kullanıcı adı sızıntısı", "DR-11": "HTTP yöntemleri" };

export function derinKontrol(o: DerinOlcum): Kontrol[] {
  const r: Kontrol[] = [], k = (kod: string, onem: Onem, kotu: boolean, tavan: number, ek: Parameters<typeof kontrol>[6]) => r.push(kontrol("derin", kod, DERIN_AD[kod], onem, kotu ? 0 : tavan, tavan, ek));
  const grup = (g: Yol["grup"]) => o.bulunan.filter((x) => x.grup === g);
  const yol = (kod: string, g: Yol["grup"], onem: Onem, tavan: number, etki: string, cozum: string, kaynak: string) => {
    const l = grup(g), tum = YOLLAR.filter((y) => y.grup === g), n = tum.filter((y) => o.bakilan.has(y.yol)).length;
    /* Bulgu varsa her koşulda yazılır; bulgu yoksa ve istekler engellendiyse temiz denmez. */
    if (!l.length && (o.engel || n < tum.length)) return void r.push(olculemedi("derin", kod, DERIN_AD[kod], o.engel ? "Site istekleri engelledi, sonuç alınamadı" : `${tum.length} adresin ${n} tanesine bakılabildi`));
    k(kod, onem, !!l.length, tavan, { durum: l.length ? `${l.length} bulgu` : `${n} adrese bakıldı, bulunmadı`, kanit: l.length ? l.map((x) => `${x.yol}  ${x.ad}`) : undefined, etki, cozum, kaynak });
  };
  yol("DR-01", "sir", "yuksek", 14, "Parola, anahtar ve kaynak kod herkesin eline geçebilir. Dosya açık kaldıysa içindeki bilgiler ele geçirilmiş sayılmalıdır.", "Dosyayı hemen erişime kapatın, içindeki bütün parola ve anahtarları yenileyin, erişim kayıtlarını inceleyin.", "CWE-538, OWASP A05");
  yol("DR-02", "yedek", "yuksek", 10, "Yedek dosyası sitenin tamamını veya kişisel verileri içerebilir.", "Dosyayı web dizininden kaldırın ve erişim kayıtlarını inceleyin. Kişisel veri içeriyorsa KVKK bildirim yükümlülüğünü değerlendirin.", "CWE-530");
  yol("DR-03", "bilgi", "orta", 5, "Sunucu ayarları, dosya yolları ve hatalar saldırgana yol gösterir.", "Bu sayfaları kaldırın ya da yalnızca kurum içi erişime açın.", "CWE-200");
  yol("DR-04", "dizin", "orta", 3, "Klasördeki bütün dosyalar listelenebilir.", "Sunucuda dizin listelemeyi kapatın.", "CWE-548");
  yol("DR-05", "yonetim", "orta", 3, "Herkese açık giriş ekranı parola denemelerinin hedefi olur.", "Erişimi VPN veya izinli adreslerle sınırlayın, iki adımlı girişi zorunlu kılın.", "CWE-284");
  if (o.engel && !o.betik) r.push(...["DR-06", "DR-07", "DR-08"].map((x) => olculemedi("derin", x, DERIN_AD[x], "Betikler okunamadı")));
  else {
    k("DR-06", "yuksek", !!o.sirlar.length, 6, { durum: o.sirlar.length ? `${o.sirlar.length} anahtar türü görüldü` : `${o.betik} betik incelendi, bulunmadı`, kanit: o.sirlar.length ? o.sirlar : undefined, etki: "Tarayıcıya gönderilen betikteki anahtarı herkes okuyup kullanabilir. Biçime göre bulunmuştur, geçerli olduğu ayrıca doğrulanmalıdır.", cozum: "Anahtarı iptal edip yenileyin, işlemi sunucu tarafına taşıyın.", kaynak: "CWE-798" });
    const e = o.kitap.filter((x) => x.acik);
    k("DR-07", "orta", !!e.length, 4, { durum: e.length ? `${e.length} kitaplık eski` : o.kitap.length ? `${o.kitap.length} kitaplık güncel görünüyor` : "Tanınan kitaplık yok", kanit: (e.length ? e : o.kitap).map((x) => (x.acik ? `${x.ad} ${x.surum}: ${x.acik}, düzelten sürüm ${x.ad === "AngularJS" ? "yok" : x.hedef}` : `${x.ad} ${x.surum}`)), etki: "Sürüme göre eşleştirilmiştir. Açığın sitede kullanılabilir olup olmadığı ayrıca incelenmelidir.", cozum: "Kitaplıkları güncel sürüme yükseltin.", kaynak: "OWASP A06, CWE-1104" });
    k("DR-08", "dusuk", !!o.harita.length, 1, { durum: o.harita.length ? `${o.harita.length} kaynak haritası açık` : "Bulunmadı", kanit: o.harita.length ? o.harita : undefined, etki: "Özgün kaynak kod okunabilir hâle gelir.", cozum: "Yayın ortamında kaynak haritalarını kapatın.", kaynak: "CWE-540" });
  }
  if (o.php) k("DR-09", "orta", eski(o.php, "8.2.0"), 3, { durum: eski(o.php, "8.2.0") ? `PHP ${o.php}, resmî desteği bitmiş` : `PHP ${o.php}`, kanit: [`PHP ${o.php}`], etki: "Desteği biten sürüme güvenlik düzeltmesi gelmez. İşletim sistemi sağlayıcınız ayrıca destek veriyor olabilir.", cozum: "Desteklenen bir PHP sürümüne geçin.", kaynak: "CWE-1104" });
  if (o.wpKullanici !== null) k("DR-10", "dusuk", o.wpKullanici > 0, 1, { durum: o.wpKullanici ? `${o.wpKullanici} kullanıcı adı listeleniyor` : "Listelenmiyor", kanit: o.wpKullanici ? ["/wp-json/wp/v2/users"] : undefined, etki: "Kullanıcı adlarını bilen saldırganın yalnızca parolayı denemesi yeter.", cozum: "Kullanıcı listesini oturum açmamış ziyaretçiye kapatın.", kaynak: "CWE-200" });
  if (o.yontem) { const t = o.yontem.filter((x) => /^(PUT|DELETE|TRACE|CONNECT)$/.test(x)); k("DR-11", "dusuk", t.includes("TRACE"), t.includes("TRACE") ? 1 : 0, { durum: t.length ? `${t.join(", ")} bildiriliyor` : "Riskli yöntem bildirilmiyor", kanit: o.yontem.length ? [`Allow: ${o.yontem.join(", ")}`] : undefined, etki: "Sunucunun kendi bildirimidir, yöntemler denenmemiştir.", cozum: "Kullanılmayan yöntemleri kapatın.", kaynak: "CWE-650" }); }
  return r;
}
