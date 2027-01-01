import assert from "node:assert/strict";
import { test } from "node:test";
import { istemci, izle, maskele, temiz } from "../lib/siem/adres.ts";
import { degerlendir, KURALLAR, SENARYO, senaryoAni } from "../lib/siem/kural.ts";
import { TUZAKLAR, type Kayit, type Tur } from "../lib/siem/tur.ts";

const T0 = Date.parse("2027-01-04T09:00:00Z"), DK = 60e3; let no = 0;
const k = (tur: Tur, dk: number, iz = "a", ek: Partial<Kayit> = {}): Kayit => ({ id: ++no, zaman: T0 + dk * DK, tur, iz, ip: `${iz}.x`, ulke: "TR", hedef: "", ajan: "", ...ek });
const kod = (l: Kayit[], kapali: string[] = []) => degerlendir(l.at(-1)!, l.slice(0, -1), new Set(kapali)).map((o) => o.kural);
const cok = (n: number, f: (i: number) => Kayit) => Array.from({ length: n }, (_, i) => f(i));

test("parola denemesi sınırda ve süre içinde yakalanır", () => {
  assert.deepEqual(kod(cok(4, (i) => k("giris_hata", i))), []);
  assert.deepEqual(kod(cok(5, (i) => k("giris_hata", i))), ["SI-01"]);
  assert.deepEqual(kod(cok(5, (i) => k("giris_hata", i * 4))), [], "16 dakikaya yayılmış");
  assert.deepEqual(kod(cok(5, (i) => k("giris_hata", i, i % 2 ? "a" : "b"))), [], "iki ayrı adres");
  assert.deepEqual(kod(cok(5, (i) => k("giris_hata", i)), ["SI-01"]), [], "kapalı kural");
});
test("dağıtık deneme tek uyarıda toplanır", () => {
  const l = cok(15, (i) => k("giris_hata", i, "abcde"[i % 5])), o = degerlendir(l.at(-1)!, l.slice(0, -1), new Set());
  assert.deepEqual(o.map((x) => [x.kural, x.anahtar, x.iz]), [["SI-02", "SI-02", ""]]);
  assert.deepEqual(kod(cok(15, (i) => k("giris_hata", i * 2, "ab"[i % 2]))).includes("SI-02"), false, "iki adres yetmez");
});
test("denemelerden sonra giriş", () => {
  assert.deepEqual(kod([...cok(3, (i) => k("giris_hata", i)), k("giris_ok", 5)]), ["SI-03"]);
  assert.deepEqual(kod([...cok(2, (i) => k("giris_hata", i)), k("giris_ok", 5)]), []);
  assert.deepEqual(kod([...cok(3, (i) => k("giris_hata", i)), k("giris_ok", 5), k("giris_ok", 9)]), [], "ikinci giriş aynı uyarıyı yinelemez");
  assert.deepEqual(kod([...cok(3, (i) => k("giris_hata", i, "b")), k("giris_ok", 5)]), [], "başkasının hataları sayılmaz");
});
test("tuzak taraması farklı tuzak sayar, panele geçişi görür", () => {
  assert.deepEqual(kod(["x", "y", "z"].map((h, i) => k("tuzak", i, "a", { hedef: h }))), ["SI-04"]);
  assert.deepEqual(kod(cok(5, (i) => k("tuzak", i, "a", { hedef: "x" }))), []);
  assert.deepEqual(kod([k("tuzak", 0), k("giris_hata", 300)]), ["SI-05"]);
  assert.deepEqual(kod([k("tuzak", 0), k("giris_hata", 1500)]), [], "24 saat geçmiş");
});
test("yeni ülke ve gece girişi", () => {
  assert.deepEqual(kod([k("giris_ok", 0)]), [], "ilk giriş uyarı üretmez");
  assert.deepEqual(kod([k("giris_ok", 0), k("giris_ok", 9, "b", { ulke: "DE" })]), ["SI-06"]);
  assert.deepEqual(kod([k("giris_ok", 0), k("giris_ok", 9, "b", { ulke: "" })]), [], "ülke bilinmiyorsa susar");
  assert.deepEqual(kod([k("giris_ok", 15 * 60)]), ["SI-07"], "İstanbul'da 03:00");
  assert.deepEqual(kod([k("giris_ok", 15 * 60)], ["SI-07"]), []);
});
test("adres başlıkları yalnızca ön yüz ağından gelirse okunur", () => {
  const h = (o: Record<string, string>) => istemci(new Headers(o));
  assert.deepEqual(h({ "x-forwarded-for": "172.70.1.2", "cf-connecting-ip": "203.0.113.9", "cf-ipcountry": "TR", "x-vercel-ip-country": "DE" }), { ip: "203.0.113.9", ulke: "TR" });
  assert.deepEqual(h({ "x-forwarded-for": "198.51.100.7", "cf-connecting-ip": "203.0.113.9", "cf-ipcountry": "TR", "x-vercel-ip-country": "NL" }), { ip: "198.51.100.7", ulke: "NL" }, "uydurma başlık");
  assert.deepEqual(h({ "x-forwarded-for": "<script>" }), { ip: "", ulke: "" });
});
test("adres maskelenir, özet geri okunamaz", () => {
  assert.equal(maskele("203.0.113.9"), "203.0.113.x"); assert.equal(maskele("2001:DB8:1:2::9"), "2001:db8:1::x"); assert.equal(maskele("::1"), "0:0:0::x"); assert.equal(maskele("::ffff:203.0.113.9"), "203.0.113.x"); assert.equal(maskele("x"), "Bilinmiyor");
  const a = Buffer.from("anahtar"), b = Buffer.from("baska");
  assert.match(izle("203.0.113.9", a), /^[0-9a-f]{16}$/); assert.notEqual(izle("203.0.113.9", a), izle("203.0.113.9", b)); assert.notEqual(izle("203.0.113.9", a), izle("203.0.113.8", a));
  assert.equal(izle("2001:db8:1:2::9", a), izle("2001:db8:1:2:aaaa::1", a), "aynı /64"); assert.notEqual(izle("2001:db8:1:2::9", a), izle("2001:db8:1:3::9", a));
  assert.equal(temiz("a\u0000\nb\u202ec  ", 10), "a b c");
});
test("tuzaklar gerçek sayfalarla çakışmaz", () => {
  const gercek = ["/", "/yonetim", "/panel", "/urunler", "/cozumler", "/hizmetler", "/egitim", "/hakkimizda", "/bilgi-bankasi", "/iletisim", "/sorular", "/yol-haritasi", "/.well-known", "/robots.txt", "/sitemap.xml"];
  for (const [, , y] of TUZAKLAR) for (const x of y) assert.ok(!gercek.some((g) => g !== "/" && x.startsWith(g)), x);
});
test("her kuralın deneme senaryosu kendi kuralını günün her saatinde tetikler", () => {
  for (const { kod: c } of KURALLAR) for (let s = 0; s < 24; s++) {
    const an = senaryoAni(c, T0 + s * 60 * DK), l = SENARYO[c].map(([tur, once, iz, ulke = "TR", hedef = ""]) => ({ ...k(tur, 0, iz, { ulke, hedef }), zaman: an - once * DK }));
    assert.ok(an <= T0 + s * 60 * DK && kod(l).includes(c), `${c} ${s}`);
  }
});
