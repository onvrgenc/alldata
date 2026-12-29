import assert from "node:assert/strict";
import test from "node:test";
import { adresKur, etkinKontrol, hassasAlan, hedefler, isaret, mantikFarki, uclar, yansidi, yeniHata, type EtkinOlcum } from "../lib/tarama/etkinKural.ts";
import { benzer, cikisBul, girisFormu, icGezilir, kodIstiyor, Kutu, oturumKontrol, sistemBul, wpEklentiSayfasi, type OturumOlcum } from "../lib/tarama/girisKural.ts";
import { eski } from "../lib/tarama/yazilimKural.ts";

test("giriş formu tanınır, üyelik formu tanınmaz", () => {
  const f = girisFormu('<form action="/ara"><input name="q"></form><form method="post" action="/giris?x=1&amp;y=2"><input type="hidden" name="t" value="a&amp;b&#039;c"><input type="checkbox" name="hatirla"><input name="eposta" type="email"><input name="sifre" type="password"><button name="g" value="1">Gir</button></form>', "https://kurum.com.tr/uye")!;
  assert.deepEqual([f.hedef.href, f.post, f.ad, f.parola, f.alan], ["https://kurum.com.tr/giris?x=1&y=2", true, "eposta", "sifre", [["t", "a&b'c"], ["g", "1"]]]);
  assert.equal(girisFormu('<form method=post><input name=a><input type=password name=p1><input type=password name=p2></form>', "https://x.com/"), null);
  assert.ok(girisFormu('<form method=post><input name=a><input type=password name=p><div class="g-recaptcha"></div></form>', "https://x.com/")!.captcha);
  assert.ok(kodIstiyor('<input name="otp_code">')); assert.equal(sistemBul('<form id="loginform" action="/wp-login.php">'), "WordPress");
});
test("çerez kutusu", () => {
  const k = new Kutu("a=1; b=2"); k.isle(["c=x=y; path=/; Secure", "a=; expires=Thu, 01 Jan 1970 00:00:00 GMT", "b=3; Max-Age=0", "kotu=a\r\nX: 1"]);
  assert.deepEqual(k.baslik(), { Cookie: "c=x=y" }); const e = k.kopya(); k.isle(["c=z"]); assert.equal(e.degerler().get("c"), "x=y");
});
test("içeride değişiklik yapan bağlantıya gidilmez", () => {
  for (const y of ["/admin/uye/sil/3", "/wp-admin/plugins.php?action=deactivate&plugin=x", "/panel/uye?islem=aktif", "/wp-admin/update-core.php", "/wp-admin/post-new.php", "/wp-admin/?welcome=0", "/admin/urun/ekle", "/panel/cikis", "/a?_wpnonce=1", "/panel/%C3%B6nbellek-temizle"]) assert.equal(icGezilir(y), false, y);
  for (const y of ["/wp-admin/plugins.php", "/panel/raporlar?ay=12", "/admin/uyeler", "/panel/address", "/haberler/yenilik"]) assert.equal(icGezilir(y), true, y);
  assert.equal(cikisBul('<a class="x" href="https://k.com/wp-login.php?action=logout&#038;_wpnonce=ab">', "k.com", "/"), "/wp-login.php?action=logout&_wpnonce=ab"); assert.equal(cikisBul('<a href="https://baska.com/logout">', "k.com", "/"), null);
});
test("etkin test belirtileri", () => {
  const h = hedefler([{ yol: "/", html: '<a href="/u?id=1&amp;utm_source=x"><a href="/u?id=2"><a href="/sil?id=3"><form action="/ara"><input name="q"></form><form method="post"><input name="z"></form>' }], "k.com");
  assert.deepEqual(h.map((x) => `${x.yol}|${x.ad}`), ["/u|id", "/ara|q"]); assert.equal(adresKur(h[0], "1 AND 2=2"), "/u?id=1+AND+2%3D2&utm_source=x");
  assert.ok(yansidi(`<p>${isaret("ad1")}</p>`, "ad1")); assert.ok(!yansidi("ad1&#39;&quot;&gt;&lt;iad1&gt;", "ad1"));
  assert.deepEqual(yeniHata("<p>x</p>", "You have an error in your SQL syntax"), ["Veritabanı hatası"]); assert.deepEqual(yeniHata("SQLSTATE[42S02]", "SQLSTATE[42S02]"), []);
  assert.ok(mantikFarki([{ dogru: 1, yanlis: 0.2 }, { dogru: 1, yanlis: 0.2 }])); assert.ok(!mantikFarki([{ dogru: 1, yanlis: 0.2 }])); assert.ok(!mantikFarki([{ dogru: 0.5, yanlis: 0.2 }, { dogru: 1, yanlis: 0.2 }]));
  assert.ok(benzer("<p>bir iki üç dört</p>", "<p>bir iki üç dört</p> ") === 1 && benzer("<p>bir iki üç</p>", "<p>yok artık bu</p>") === 0);
  assert.deepEqual(uclar('fetch("/api/uyeler");x("/api/uye/sil");y("/v1/kaydet");z(`/api/${id}`)'), ["/api/uyeler"]);
  assert.deepEqual(hassasAlan('[{"email":"abcde@x","password_hash":"GIZLIDEGER"}]'), ["password_hash"]); assert.deepEqual(hassasAlan('{"email":"info@x.example"}'), []); assert.deepEqual(hassasAlan("<html>"), []);
  const o: EtkinOlcum = { hedef: 10, bakilan: 4, engel: false, yansima: [], sorgu: ["/u"], sablon: [], yonlenme: [], yonHedef: 0, baslik: [], hata: [], uc: null }, k = etkinKontrol(o);
  assert.equal(k.find((x) => x.kod === "ET-02")!.sonuc, "kaldi"); assert.equal(k.find((x) => x.kod === "ET-01")!.sonuc, "olculemedi");
});
test("WordPress eklenti listesi ve ulaşılamayan mağaza", () => {
  const e = wpEklentiSayfasi('<table><tr class="active update" data-slug="a-b" data-plugin="a-b/x.php"><td>Sürüm 1.2.3 | Yapan</td></tr><tr class="plugin-update-tr active" data-slug="a-b" data-plugin="a-b/x.php"><td>Version 2.0</td></tr><tr class="inactive" data-slug="c" data-plugin="c.php"><td><strong>C</strong> Version 4</td></tr></table>');
  assert.deepEqual(e, [{ ad: "a-b", etkin: true, surum: "1.2.3" }, { ad: "c", etkin: false, surum: "4" }]);
  const o = (x: typeof e): OturumOlcum => ({ cerez: [], ayniKimlik: null, onbellek: [], icSayfa: 3, acikSayfa: [], denenen: 3, cikis: "gecersiz", wp: { surum: "6.8", eklenti: x, duzenleyici: null, uyelik: null, yonetici: 1 } }), b = (x: typeof e, k: string) => oturumKontrol(o(x), eski).find((y) => y.kod === k)!.sonuc;
  assert.equal(b(e, "WI-01"), "olculemedi"); assert.equal(b(e, "WI-06"), "olculemedi"); assert.equal(b(e.map((x) => ({ ...x, bakildi: true, guncel: "1.2.3" })), "WI-01"), "gecti"); assert.equal(b([{ ...e[0], bakildi: true, guncel: "1.3" }], "WI-01"), "kaldi");
});
