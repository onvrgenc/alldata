import assert from "node:assert/strict";
import test from "node:test";
import { adaOzel, altAlanKontrol, derinKontrol, KISA, sirBul, YOLLAR, type AltSonuc, type DerinOlcum } from "../lib/tarama/derinKural.ts";
import { notla } from "../lib/tarama/kural.ts";
import { baglantilar, formlar, hataBul, Kuyruk, sayfaKontrol, tcMi, tcSay, yorumIzi, type Gezilen } from "../lib/tarama/sayfaKural.ts";
import { adrestenKitaplik, eski, kitaplik, sunucuYazilim, wpEklenti, yazilimKontrol } from "../lib/tarama/yazilimKural.ts";

const bul = (yol: string, govde: string) => YOLLAR.find((y) => y.yol === yol)!.esles({ durum: 200, tur: "", govde });
const olcum = (o: Partial<DerinOlcum> = {}): DerinOlcum => ({ engel: false, liste: YOLLAR, bulunan: [], bakilan: new Set(YOLLAR.map((y) => y.yol)), betik: 2, sirlar: [], harita: [], yontem: null, ...o });
const sayfa = (o: Partial<Gezilen> = {}): Gezilen => ({ yol: "/", durum: 200, baslik: "", html: "", basliklar: {}, cerezler: [], ...o });
const kod = (l: ReturnType<typeof sayfaKontrol>, k: string) => l.find((x) => x.kod === k)!;

test("200 dönen genel sayfa bulgu sayılmaz", () => {
  for (const g of ["<!doctype html><html><title>Sayfa yok</title>DB_HOST=1 services: password: x</html>", "<html>CREATE TABLE</html>", "", "Not found", '{"hata":"yok"}']) for (const y of [...YOLLAR, ...adaOzel("kurum.com.tr")]) assert.equal(y.esles({ durum: 200, tur: "text/html", govde: g }), false, `${y.yol} ${g.slice(0, 20)}`);
  assert.equal(new Set(YOLLAR.map((y) => y.yol)).size, YOLLAR.length); assert.ok(KISA.every((k) => YOLLAR.some((y) => y.yol === k)));
});
test("gerçek imzalar bulunur", () => {
  for (const [y, g] of [["/.env", "APP_NAME=x\nDB_PASSWORD=y"], ["/.git/HEAD", "ref: refs/heads/main\n"], ["/.git/config", "[core]\n\tbare = false"], ["/backup.zip", "PK\u0003\u0004abc"], ["/backup.tar.gz", "\u001f\ufffd\b"], ["/dump.sql", "-- MySQL dump 10.13\n"], ["/phpinfo.php", "<html><title>PHP 8.1.2 - phpinfo()</title>"], ["/uploads/", "<html><head><title>Index of /uploads</title>"], ["/.htpasswd", "admin:$apr1$x$y"], ["/wp-login.php", '<form name="loginform" id="loginform">'], ["/docker-compose.yml", "version: '3'\nservices:\n  db:"], ["/appsettings.json", '{ "ConnectionStrings": {}}'], ["/metrics", "# HELP go_x y\n"]]) assert.equal(bul(y, g), true, y);
  assert.deepEqual(adaOzel("www.kurum.com.tr").map((y) => y.yol).slice(0, 5), ["/kurum.com.tr.zip", "/kurum.com.tr.tar.gz", "/kurum.com.tr.rar", "/kurum.com.tr.sql", "/kurum.zip"]);
});
test("gezgin durum değiştiren adreslere gitmez", () => {
  const h = ["/hakkimizda", "/haber?id=1&amp;s=2", "https://kurum.com.tr/iletisim#x", "https://baska.com/", "/cikis", "/%C3%A7%C4%B1k%C4%B1%C5%9F", "/admin/user/delete/5", "/urun/sil/3", "/?add-to-cart=4", "/rapor.pdf", "javascript:alert(1)", "mailto:a@b.c", "//kurum.com.tr:8080/", "/silah-ruhsati", "/abonelik-iptal"].map((u) => `<a class="x" href="${u}">`).join("");
  assert.deepEqual(baglantilar(h, "kurum.com.tr", "/"), ["/hakkimizda", "/haber?id=1&s=2", "/iletisim", "/silah-ruhsati"]);
  const k = new Kuyruk(); k.ekle(Array.from({ length: 50 }, (_, i) => `/haber/${i}`)); k.ekle(Array.from({ length: 50 }, (_, i) => `/u?id=${i}`)); k.ekle(["/haber/0"]); assert.equal(k.kalan, 11);
});
test("formlar", () => {
  const f = formlar('<form method="post" action="/giris"><input type="password" name="p"></form><form action="http://x.com/a"><input name="q"></form><form method=post><input type=hidden name="_csrf_token" value=1></form>', "kurum.com.tr", "/uye/");
  assert.deepEqual(f.map((x) => [x.yontem, x.hedef, x.parola, x.belirtec]), [["POST", "https://kurum.com.tr/giris", true, false], ["GET", "http://x.com/a", false, false], ["POST", "https://kurum.com.tr/uye/", false, true]]);
});
test("T.C. kimlik numarası: sağlama, bağlam ve gizlilik", () => {
  assert.ok(tcMi("10000000146")); assert.ok(!tcMi("12345678901")); assert.ok(!tcMi("01234567890"));
  assert.equal(tcSay("<p>T.C. Kimlik No: 10000000146</p>"), 1); assert.equal(tcSay("<p>Sipariş 10000000146</p>"), 0); assert.equal(tcSay("<script>var kimlik=10000000146</script>"), 0);
  const l = sayfaKontrol([sayfa({ yol: "/liste", html: "TC 10000000146" })], "kurum.com.tr", false); assert.equal(kod(l, "SG-04").sonuc, "kaldi"); assert.ok(!JSON.stringify(l).includes("10000000146"));
});
test("sayfa kuralları", () => {
  assert.deepEqual(hataBul("<b>Warning</b>:  mysqli_connect() x in <b>/var/www/a.php</b> on line <b>3</b>"), ["PHP hatası"]); assert.deepEqual(hataBul("<p>SQL hatası nasıl çözülür, Warning ne demek</p>"), []);
  assert.ok(yorumIzi("<!-- parola: Abc123 -->")); assert.ok(!yorumIzi("<!-- parola alanı -->"));
  const l = sayfaKontrol([sayfa({ basliklar: { "content-security-policy": "x" }, cerezler: ["s=GIZLI; path=/"] }), sayfa({ yol: "/b", html: "sunucu 192.168.1.20" })], "kurum.com.tr", false);
  assert.match(kod(l, "SG-07").kanit![0], /\/b: content-security-policy/); assert.equal(kod(l, "SG-09").sonuc, "kaldi"); assert.ok(!JSON.stringify(l).includes("GIZLI")); assert.ok(!JSON.stringify(l).includes("192.168.1.20"));
  assert.ok(sayfaKontrol([], "x.com", true).every((k) => k.sonuc === "olculemedi"));
});
test("kötü HTML gezgini kilitlemez", () => {
  for (const g of ["<a ".repeat(160000), "<form ".repeat(80000), "<form>".repeat(80000), "<!--".repeat(120000), "<script".repeat(70000), "<input ".repeat(70000), "1".repeat(500000), "<a href=".repeat(60000)]) { const t = Date.now(); baglantilar(g, "x.com", "/"); sayfaKontrol([sayfa({ html: g })], "x.com", false); kitaplik(g); wpEklenti(g); assert.ok(Date.now() - t < 4000, `${g.slice(0, 8)} ${Date.now() - t}`); }
});
test("yazılım tanıma", () => {
  assert.ok(eski("3.4.1", "3.5.0")); assert.ok(!eski("3.5.0", "3.5.0")); assert.ok(eski("5.9", "5.9.1"));
  assert.deepEqual(kitaplik("/*! jQuery v3.4.1 | (c) */ /*!\n * Bootstrap v4.0.0 (https").map((x) => `${x.paket} ${x.surum}`), ["jquery 3.4.1", "bootstrap 4.0.0"]);
  for (const [u, s] of [["/js/jquery-3.4.1.min.js", "jquery 3.4.1"], ["/npm/bootstrap@4.0.0/dist/js/bootstrap.min.js", "bootstrap 4.0.0"], ["/ajax/libs/lodash.js/4.17.10/lodash.min.js", "lodash 4.17.10"]]) assert.deepEqual(adrestenKitaplik(u).map((x) => `${x.paket} ${x.surum}`), [s]);
  assert.deepEqual(sunucuYazilim({ server: "Apache/2.4.29 (Ubuntu)", "x-powered-by": "PHP/7.4.3" }).map((x) => x.surum), ["7.4.3", "2.4.29"]);
  assert.deepEqual([...wpEklenti('src="/wp-content/plugins/contact-form-7/js/a.js?ver=5.1.2" href="/wp-content/plugins/x-y/s.css"')], [["contact-form-7", "5.1.2"], ["x-y", undefined]]);
});
test("zafiyet veritabanı yanıt vermezse temiz denmez", () => {
  const k = { ad: "jQuery", paket: "jquery", surum: "3.4.1" }, y = (acik: never[] | null) => yazilimKontrol({ kitap: [{ ...k, acik }], sunucu: [], wp: null, okundu: true })[0].sonuc;
  assert.equal(y(null), "olculemedi"); assert.equal(y([]), "gecti");
  assert.equal(yazilimKontrol({ kitap: [{ ...k, acik: [{ kimlik: ["CVE-2020-11022"], onem: "orta", duzelten: "3.5.0" }] }], sunucu: [], wp: null, okundu: true })[0].sonuc, "kaldi");
});
test("anahtarın değeri rapora girmez", () => { const a = "AKIA" + "ABCDEFGHIJKLMNOP"; assert.deepEqual(sirBul(`k="${a}"`), ["AWS erişim anahtarı"]); assert.ok(!JSON.stringify(derinKontrol(olcum({ sirlar: sirBul(`k="${a}"`) }))).includes(a)); });
test("engellenen tarama temiz görünmez", () => {
  assert.ok(derinKontrol(olcum({ engel: true, betik: 0 })).every((k) => k.sonuc === "olculemedi"));
  assert.equal(derinKontrol(olcum({ engel: true, bulunan: [{ grup: "sir", ad: "x", yol: "/.env" }] }))[0].sonuc, "kaldi"); assert.equal(derinKontrol(olcum({ bakilan: new Set(["/.env"]) }))[0].sonuc, "olculemedi");
});
test("alt alanlar ve not sınırı", () => {
  const a = (o: Partial<AltSonuc>): AltSonuc => ({ ad: "test.kurum.com.tr", cevap: true, httpsYok: false, acik: [], surum: [], durum: 200, engel: false, ...o }), l = altAlanKontrol([a({ acik: ["/.env"] }), a({ ad: "atest.kurum.com.tr", sertifika: "Süresi dolmuş" })], []);
  assert.deepEqual(l.map((k) => [k.kod, k.sonuc]), [["AA-01", "kaldi"], ["AA-02", "kaldi"], ["AA-03", "gecti"], ["AA-04", "kaldi"], ["AA-05", "gecti"]]); assert.equal(l[3].kanit!.length, 1); assert.ok(altAlanKontrol([], []).every((k) => k.sonuc === "olculemedi"));
  const iyi = { modul: "dns", kod: "X", ad: "", sonuc: "gecti", onem: "bilgi", puan: 100, tavan: 100, durum: "" } as const;
  assert.equal(notla([iyi, ...derinKontrol(olcum())]).not, "A"); assert.equal(notla([iyi, ...l]).not, "E");
});
