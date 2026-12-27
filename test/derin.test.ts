import assert from "node:assert/strict";
import test from "node:test";
import { derinKontrol, eski, kitaplik, sirBul, YOLLAR, type DerinOlcum } from "../lib/tarama/derinKural.ts";
import { notla } from "../lib/tarama/kural.ts";

const bul = (yol: string, govde: string) => YOLLAR.find((y) => y.yol === yol)!.esles({ durum: 200, tur: "", govde });
const olcum = (o: Partial<DerinOlcum> = {}): DerinOlcum => ({ engel: false, bulunan: [], bakilan: new Set(YOLLAR.map((y) => y.yol)), betik: 2, kitap: [], sirlar: [], harita: [], wpKullanici: null, yontem: null, ...o });

test("200 dönen genel sayfa bulgu sayılmaz", () => {
  for (const g of ["<!doctype html><html><title>Sayfa yok</title>DB_HOST=1</html>", "<html>CREATE TABLE</html>", "", "Not found"]) for (const y of YOLLAR) assert.equal(y.esles({ durum: 200, tur: "text/html", govde: g }), false, `${y.yol} ${g.slice(0, 20)}`);
});
test("gerçek imzalar bulunur", () => {
  for (const [y, g] of [["/.env", "APP_NAME=x\nDB_PASSWORD=y"], ["/.git/HEAD", "ref: refs/heads/main\n"], ["/backup.zip", "PK\u0003\u0004abc"], ["/backup.tar.gz", "\u001f\ufffd\b"], ["/dump.sql", "-- MySQL dump 10.13\n"], ["/phpinfo.php", "<html><title>PHP 8.1.2 - phpinfo()</title>"], ["/uploads/", "<html><head><title>Index of /uploads</title>"], ["/.htpasswd", "admin:$apr1$x$y"], ["/wp-login.php", '<form name="loginform" id="loginform">']]) assert.equal(bul(y, g), true, y);
});
test("sürüm karşılaştırma ve kitaplıklar", () => {
  assert.ok(eski("3.4.1", "3.5.0")); assert.ok(!eski("3.5.0", "3.5.0")); assert.ok(eski("1.9.1", "1.12.0")); assert.ok(eski("7.4", "8.2.0")); assert.ok(!eski("8.2", "8.2.0"));
  assert.match(kitaplik("/*! jQuery v3.4.1 | (c) JS Foundation */")[0].acik!, /CVE-2020-11022/);
  assert.equal(kitaplik("/*! jQuery v3.7.1 | */")[0].acik, undefined);
  assert.equal(kitaplik("/*! * Bootstrap v4.0.0 (https"  )[0].hedef, "4.3.1"); assert.equal(kitaplik("/*! * Bootstrap v3.4.1 (")[0].acik, undefined); assert.equal(kitaplik("/*! * Bootstrap v3.3.7 (")[0].hedef, "3.4.1");
});
test("anahtarın değeri rapora girmez", () => {
  const a = "AKIA" + "ABCDEFGHIJKLMNOP"; assert.deepEqual(sirBul(`k="${a}"`), ["AWS erişim anahtarı"]);
  assert.ok(!JSON.stringify(derinKontrol(olcum({ sirlar: sirBul(`k="${a}"`) }))).includes(a)); assert.deepEqual(sirBul('x="BEGIN PRIVATE KEY"'), []);
});
test("engellenen tarama temiz görünmez", () => {
  const l = derinKontrol(olcum({ engel: true, betik: 0 })); assert.ok(l.every((k) => k.sonuc === "olculemedi"));
  const e = derinKontrol(olcum({ engel: true, betik: 0, bulunan: [{ grup: "sir", ad: "x", yol: "/.env" }] })); assert.equal(e.find((k) => k.kod === "DR-01")!.sonuc, "kaldi");
  assert.equal(derinKontrol(olcum({ bakilan: new Set(["/.env"]) })).find((k) => k.kod === "DR-01")!.sonuc, "olculemedi");
});
test("gizli dosya notu düşürür", () => {
  const iyi = { modul: "dns", kod: "X", ad: "", sonuc: "gecti", onem: "bilgi", puan: 100, tavan: 100, durum: "" } as const;
  assert.equal(notla([iyi, ...derinKontrol(olcum())]).not, "A");
  assert.deepEqual(notla([iyi, ...derinKontrol(olcum({ bulunan: [{ grup: "sir", ad: "x", yol: "/.env" }] }))]).not, "E");
});
