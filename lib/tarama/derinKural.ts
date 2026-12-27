/* Derin taramanın saf kuralları. Yalnızca tespit eder; içerik saklanmaz ve rapora yazılmaz. */
import { kontrol, olculemedi } from "./kural.ts";
import type { Kontrol, Onem } from "./tur";

export type DerinYanit = { durum: number; tur: string; govde: string };
export type Yol = { yol: string; grup: "sir" | "yedek" | "bilgi" | "yonetim" | "dizin"; ad: string; esles: (y: DerinYanit) => boolean };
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
  { yol: "/.env.bak", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.env.old", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.env.save", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.env.dev", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.env.staging", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/api/.env", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/app/.env", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/backend/.env", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/config/.env", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/laravel/.env", grup: "sir", ad: "Ortam değişkenleri", esles: duz(/^[ \t]*(export )?[A-Z][A-Z0-9_]{2,}[ \t]*=/m) },
  { yol: "/.git/config", grup: "sir", ad: "Git ayarı", esles: duz(/^\s*\[core\]/) },
  { yol: "/.hg/requires", grup: "sir", ad: "Mercurial deposu", esles: duz(/^(dotencode|revlogv1|store)$/m) },
  { yol: "/.npmrc", grup: "sir", ad: "Paket yöneticisi anahtarı", esles: duz(/_authToken\s*=/) },
  { yol: "/.dockercfg", grup: "sir", ad: "Kapsayıcı kimliği", esles: duz(/"auth"\s*:/) },
  { yol: "/.docker/config.json", grup: "sir", ad: "Kapsayıcı kimliği", esles: duz(/"auths"\s*:/) },
  { yol: "/.ssh/id_rsa", grup: "sir", ad: "Özel anahtar", esles: duz(/BEGIN [A-Z ]*PRIVATE KEY/) },
  { yol: "/server.key", grup: "sir", ad: "Özel anahtar", esles: duz(/BEGIN [A-Z ]*PRIVATE KEY/) },
  { yol: "/.bash_history", grup: "sir", ad: "Komut geçmişi", esles: duz(/^(cd|ls|sudo|git|ssh|mysql|nano|vi) ?/m) },
  { yol: "/wp-config.old", grup: "sir", ad: "WordPress ayar yedeği", esles: (y) => /DB_PASSWORD/.test(y.govde) },
  { yol: "/wp-config.txt", grup: "sir", ad: "WordPress ayar yedeği", esles: (y) => /DB_PASSWORD/.test(y.govde) },
  { yol: "/configuration.php.bak", grup: "sir", ad: "Joomla ayar yedeği", esles: (y) => /class JConfig/.test(y.govde) },
  { yol: "/config.php.bak", grup: "sir", ad: "Ayar yedeği", esles: (y) => /<\?php/.test(y.govde) },
  { yol: "/config.yml", grup: "sir", ad: "Ayar dosyası", esles: duz(/^\s*(password|secret|api_key)\s*:\s*\S/im) },
  { yol: "/appsettings.json", grup: "sir", ad: "Uygulama ayarı", esles: duz(/"ConnectionStrings"\s*:/) },
  { yol: "/application.properties", grup: "sir", ad: "Uygulama ayarı", esles: duz(/^spring\.datasource\.|^[\w.]*password\s*=/m) },
  { yol: "/docker-compose.yml", grup: "sir", ad: "Kapsayıcı tanımı", esles: duz(/^services:\s*$/m) },
  { yol: "/.ftpconfig", grup: "sir", ad: "Dosya aktarım ayarı", esles: duz(/"(pass|privatekey)"\s*:/i) },
  { yol: "/sftp-config.json", grup: "sir", ad: "Dosya aktarım ayarı", esles: duz(/"(password|ssh_key_file)"\s*:/) },
  { yol: "/firebase-adminsdk.json", grup: "sir", ad: "Bulut kimlik dosyası", esles: duz(/"private_key"\s*:/) },
  { yol: "/credentials.json", grup: "sir", ad: "Bulut kimlik dosyası", esles: duz(/"(private_key|client_secret)"\s*:/) },
  { yol: "/backup.rar", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/public_html.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/htdocs.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/web.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/eski.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/old.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/www.tar.gz", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/site.tar.gz", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/backup/backup.zip", grup: "yedek", ad: "Yedek arşivi", esles: arsiv },
  { yol: "/database.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/mysql.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/data.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/veritabani.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/backup/backup.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/db_backup.sql", grup: "yedek", ad: "Veritabanı dökümü", esles: sql },
  { yol: "/test.php", grup: "bilgi", ad: "PHP bilgi sayfası", esles: (y) => /<title>(PHP [\d.]+ - )?phpinfo\(\)/i.test(y.govde) },
  { yol: "/server-info", grup: "bilgi", ad: "Sunucu bilgi sayfası", esles: (y) => /Apache Server Information/i.test(y.govde) },
  { yol: "/nginx_status", grup: "bilgi", ad: "Sunucu durum sayfası", esles: duz(/^Active connections: \d+/) },
  { yol: "/actuator", grup: "bilgi", ad: "Uygulama yönetim uçları", esles: duz(/"_links"[\s\S]{0,400}actuator/) },
  { yol: "/actuator/heapdump", grup: "bilgi", ad: "Bellek dökümü", esles: (y) => y.govde.startsWith("JAVA PROFILE") },
  { yol: "/_profiler/", grup: "bilgi", ad: "Geliştirici profili", esles: (y) => /Symfony Profiler/i.test(y.govde) },
  { yol: "/telescope", grup: "bilgi", ad: "Geliştirici paneli", esles: (y) => /<title>[^<]*Telescope/i.test(y.govde) },
  { yol: "/debug/pprof/", grup: "bilgi", ad: "Geliştirici profili", esles: (y) => /<title>\/debug\/pprof/i.test(y.govde) },
  { yol: "/metrics", grup: "bilgi", ad: "Ölçüm sayfası", esles: duz(/^# (HELP|TYPE) \w+/m) },
  { yol: "/swagger-ui.html", grup: "bilgi", ad: "API belgesi", esles: (y) => /<title>Swagger UI/i.test(y.govde) },
  { yol: "/swagger/index.html", grup: "bilgi", ad: "API belgesi", esles: (y) => /<title>Swagger UI/i.test(y.govde) },
  { yol: "/v2/api-docs", grup: "bilgi", ad: "API belgesi", esles: duz(/"swagger"\s*:\s*"2/) },
  { yol: "/openapi.json", grup: "bilgi", ad: "API belgesi", esles: duz(/"openapi"\s*:\s*"3/) },
  { yol: "/error_log", grup: "bilgi", ad: "Hata kaydı", esles: duz(/^\[\d\d-\w{3}-\d{4}[^\]]*\] PHP /m) },
  { yol: "/logs/error.log", grup: "bilgi", ad: "Hata kaydı", esles: duz(/^\[?\d{4}[-/]\d\d[-/]\d\d|^\[\w{3} \w{3} \d\d/m) },
  { yol: "/pma/", grup: "yonetim", ad: "phpMyAdmin", esles: (y) => /pma_username/.test(y.govde) },
  { yol: "/manager/html", grup: "yonetim", ad: "Tomcat yönetimi", esles: (y) => /Tomcat Web Application Manager/i.test(y.govde) },
  { yol: "/solr/", grup: "yonetim", ad: "Solr yönetimi", esles: (y) => /<title>Solr Admin/i.test(y.govde) },
  { yol: "/user/login", grup: "yonetim", ad: "Drupal girişi", esles: (y) => /user-login-form/.test(y.govde) },
  { yol: "/owa/auth/logon.aspx", grup: "yonetim", ad: "Outlook web erişimi", esles: (y) => /OwaPage|Outlook/.test(y.govde) },
  { yol: "/cpanel", grup: "yonetim", ad: "cPanel girişi", esles: (y) => /<title>cPanel Login/i.test(y.govde) },
  { yol: "/jenkins/login", grup: "yonetim", ad: "Jenkins girişi", esles: (y) => /<title>[^<]*Jenkins/i.test(y.govde) },
  { yol: "/grafana/login", grup: "yonetim", ad: "Grafana girişi", esles: (y) => /<title>Grafana/i.test(y.govde) },
  { yol: "/files/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/dosyalar/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/upload/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/assets/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/old/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/yedek/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/logs/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/includes/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
  { yol: "/tmp/", grup: "dizin", ad: "Dizin listesi", esles: (y) => /<title>(Index of|Directory listing)/i.test(y.govde) },
];

/* Alan adından türeyen yedek adları: kurum.zip, kurum.com.tr.zip… */
export const adaOzel = (konak: string): Yol[] => { const k = konak.replace(/^www\./, ""), l = [...new Set([k, k.split(".")[0]])]; return l.flatMap((a) => [...["zip", "tar.gz", "rar"].map((u): Yol => ({ yol: `/${a}.${u}`, grup: "yedek", ad: "Yedek arşivi", esles: arsiv })), { yol: `/${a}.sql`, grup: "yedek", ad: "Veritabanı dökümü", esles: sql } as Yol]); };
/* Alt alan adlarında denenen kısa liste */
export const KISA = ["/.env", "/.git/HEAD", "/.git/config", "/backup.zip", "/backup.sql", "/phpinfo.php", "/server-status", "/wp-config.php.bak", "/actuator/env", "/.aws/credentials"];

/* Yalnızca türü döner, bulunan değer hiçbir yere yazılmaz. */
const SIR: [string, RegExp][] = [["Özel anahtar", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{40}/], ["AWS erişim anahtarı", /\bAKIA[0-9A-Z]{16}\b/], ["GitHub anahtarı", /\bgh[pousr]_[A-Za-z0-9]{36}\b/], ["Canlı ödeme anahtarı", /\b[sr]k_live_[A-Za-z0-9]{20,}/], ["Slack anahtarı", /\bxox[abpr]-[0-9]{8,}-[A-Za-z0-9-]{20,}/], ["SendGrid anahtarı", /\bSG\.[\w-]{22}\.[\w-]{43}\b/]];
export const sirBul = (js: string) => SIR.filter(([, r]) => r.test(js)).map(([a]) => a);

export type DerinOlcum = { engel: boolean; liste: Yol[]; bulunan: { grup: Yol["grup"]; ad: string; yol: string }[]; bakilan: Set<string>; betik: number; sirlar: string[]; harita: string[]; yontem: string[] | null };
export const DERIN_AD: Record<string, string> = { "DR-01": "Gizli yapılandırma dosyaları", "DR-02": "Yedek ve veritabanı dökümleri", "DR-03": "Teknik bilgi sayfaları", "DR-04": "Dizin listeleme", "DR-05": "Açık yönetim ekranları", "DR-06": "Betiklerde gömülü anahtar", "DR-07": "Kaynak haritaları", "DR-08": "HTTP yöntemleri" };

export function derinKontrol(o: DerinOlcum): Kontrol[] {
  const r: Kontrol[] = [], k = (kod: string, onem: Onem, kotu: boolean, tavan: number, ek: Parameters<typeof kontrol>[6]) => r.push(kontrol("dosya", kod, DERIN_AD[kod], onem, kotu ? 0 : tavan, tavan, ek));
  const yol = (kod: string, g: Yol["grup"], onem: Onem, tavan: number, etki: string, cozum: string, kaynak: string) => {
    const l = o.bulunan.filter((x) => x.grup === g), tum = o.liste.filter((y) => y.grup === g), n = tum.filter((y) => o.bakilan.has(y.yol)).length;
    /* Bulgu varsa her koşulda yazılır; bulgu yoksa ve istekler engellendiyse temiz denmez. */
    if (!l.length && (o.engel || n < tum.length * 0.9)) return void r.push(olculemedi("dosya", kod, DERIN_AD[kod], o.engel ? "Site istekleri engelledi, sonuç alınamadı" : `${tum.length} adresin ${n} tanesine bakılabildi`));
    k(kod, onem, !!l.length, tavan, { durum: l.length ? `${l.length} bulgu` : `${n} adrese bakıldı, bulunmadı`, kanit: l.length ? l.map((x) => `${x.yol}  ${x.ad}`) : undefined, etki, cozum, kaynak });
  };
  yol("DR-01", "sir", "yuksek", 14, "Parola, anahtar ve kaynak kod herkesin eline geçebilir. Dosya açık kaldıysa içindeki bilgiler ele geçirilmiş sayılmalıdır.", "Dosyayı hemen erişime kapatın, içindeki bütün parola ve anahtarları yenileyin, erişim kayıtlarını inceleyin.", "CWE-538, OWASP A05");
  yol("DR-02", "yedek", "yuksek", 10, "Yedek dosyası sitenin tamamını veya kişisel verileri içerebilir.", "Dosyayı web dizininden kaldırın ve erişim kayıtlarını inceleyin. Kişisel veri içeriyorsa KVKK bildirim yükümlülüğünü değerlendirin.", "CWE-530");
  yol("DR-03", "bilgi", "orta", 5, "Sunucu ayarları, dosya yolları ve hatalar saldırgana yol gösterir.", "Bu sayfaları kaldırın ya da yalnızca kurum içi erişime açın.", "CWE-200");
  yol("DR-04", "dizin", "orta", 3, "Klasördeki bütün dosyalar listelenebilir.", "Sunucuda dizin listelemeyi kapatın.", "CWE-548");
  yol("DR-05", "yonetim", "orta", 3, "Herkese açık giriş ekranı parola denemelerinin hedefi olur.", "Erişimi VPN veya izinli adreslerle sınırlayın, iki adımlı girişi zorunlu kılın.", "CWE-284");
  if (o.engel && !o.betik) r.push(...["DR-06", "DR-07"].map((x) => olculemedi("dosya", x, DERIN_AD[x], "Betikler okunamadı")));
  else {
    k("DR-06", "yuksek", !!o.sirlar.length, 6, { durum: o.sirlar.length ? `${o.sirlar.length} yerde anahtar görüldü` : `${o.betik} betik incelendi, bulunmadı`, kanit: o.sirlar.length ? o.sirlar : undefined, etki: "Tarayıcıya gönderilen betikteki anahtarı herkes okuyup kullanabilir. Biçime göre bulunmuştur, geçerli olduğu ayrıca doğrulanmalıdır.", cozum: "Anahtarı iptal edip yenileyin, işlemi sunucu tarafına taşıyın.", kaynak: "CWE-798" });
    k("DR-07", "dusuk", !!o.harita.length, 1, { durum: o.harita.length ? `${o.harita.length} kaynak haritası açık` : "Bulunmadı", kanit: o.harita.length ? o.harita.slice(0, 15) : undefined, etki: "Özgün kaynak kod okunabilir hâle gelir.", cozum: "Yayın ortamında kaynak haritalarını kapatın.", kaynak: "CWE-540" });
  }
  if (o.yontem) { const t = o.yontem.filter((x) => /^(PUT|DELETE|TRACE|CONNECT)$/.test(x)); k("DR-08", "dusuk", t.includes("TRACE"), t.includes("TRACE") ? 1 : 0, { durum: t.length ? `${t.join(", ")} bildiriliyor` : "Riskli yöntem bildirilmiyor", kanit: o.yontem.length ? [`Allow: ${o.yontem.join(", ")}`] : undefined, etki: "Sunucunun kendi bildirimidir, yöntemler denenmemiştir.", cozum: "Kullanılmayan yöntemleri kapatın.", kaynak: "CWE-650" }); }
  return r;
}

export type AltSonuc = { ad: string; cevap: boolean; sertifika?: string; httpsYok: boolean; acik: string[]; surum: string[]; durum?: number; baslik?: string; engel: boolean };
export function altAlanKontrol(l: AltSonuc[], atlanan: string[]): Kontrol[] {
  const c = l.filter((x) => x.cevap), AD: Record<string, string> = { "AA-01": "Alt alanlarda açık dosyalar", "AA-02": "Alt alanlarda sertifika", "AA-03": "Alt alanlarda şifresiz site", "AA-04": "Açık test ortamları", "AA-05": "Alt alanlarda sürüm sızıntısı" };
  if (!c.length) return Object.entries(AD).map(([k, a]) => olculemedi("altalan", k, a, l.length || atlanan.length ? "Taranabilecek alt alan adı yok" : "Alt alan adı bulunmadı"));
  const y = (kod: string, onem: Onem, t: number, kotu: string[], iyi: string, etki: string, cozum: string, kaynak: string) => kontrol("altalan", kod, AD[kod], onem, kotu.length ? 0 : t, t, { durum: kotu.length ? `${kotu.length} bulgu` : iyi, kanit: kotu.length ? kotu.slice(0, 20) : undefined, etki, cozum, kaynak });
  const n = `${c.length} alt alan adında bulunmadı`;
  return [
    y("AA-01", "yuksek", 8, c.flatMap((x) => x.acik.map((a) => `${x.ad}${a}`)), n, "Unutulmuş alt sitelerdeki gizli dosyalar ana sisteme giriş kapısı olabilir.", "Dosyayı erişime kapatın, içindeki parola ve anahtarları yenileyin.", "CWE-538"),
    y("AA-02", "orta", 4, c.filter((x) => x.sertifika).map((x) => `${x.ad}: ${x.sertifika}`), n, "Geçersiz sertifika kullanıcıyı uyarıları geçmeye alıştırır.", "Sertifikayı yenileyin ya da kullanılmayan adı kapatın.", "CWE-295"),
    y("AA-03", "orta", 3, c.filter((x) => x.httpsYok).map((x) => x.ad), n, "Bu adresteki trafik yolda okunabilir.", "HTTPS'i açın ve HTTP'yi yönlendirin.", "CWE-319"),
    y("AA-04", "orta", 3, c.filter((x) => /(^|[.-])(test|dev|staging|stage|demo|beta|deneme|uat|eski|old)\d*([.-]|$)/i.test(x.ad) && x.durum === 200).map((x) => `${x.ad}${x.baslik ? `: ${x.baslik}` : ""}`), n, "Test ortamları genellikle daha zayıf korunur ve gerçek veri içerebilir.", "Erişimi VPN veya izinli adreslerle sınırlayın.", "CWE-1188"),
    y("AA-05", "dusuk", 1, c.filter((x) => x.surum.length).map((x) => `${x.ad}: ${x.surum.join(", ")}`), n, "Sürümü bilen saldırgan bilinen açıkları doğrudan dener.", "Sürüm bilgisini kapatın.", "CWE-200"),
  ];
}
