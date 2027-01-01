import assert from "node:assert/strict";
import { test } from "node:test";
import { b32, b32coz, coz, kilitle, kod, kodAdimi, kurtarmaSade, parolaDogru, parolaOzeti, parolaSorunu, yeniKurtarma } from "../lib/kurum/parola.ts";
import { izinli } from "../lib/kurum/yetki.ts";

test("tek kullanımlık kod RFC 6238 örnekleriyle aynı", () => {
  const g = b32(Buffer.from("12345678901234567890"));
  for (const [s, k] of [[59, "287082"], [1111111109, "081804"], [1234567890, "005924"], [20000000000, "353130"]] as const) assert.equal(kod(g, Math.floor(s / 30)), k);
  assert.equal(b32coz(g).toString(), "12345678901234567890");
  const an = 1234567890e3;
  assert.equal(kodAdimi(g, "005924", an), 41152263);
  assert.notEqual(kodAdimi(g, "005924", an + 30e3), null);
  assert.equal(kodAdimi(g, "005924", an + 120e3), null);
  assert.equal(kodAdimi(g, "00592", an), null);
});
test("parola özeti doğru parolayı tanır, olmayan hesabı reddeder", async () => {
  const o = await parolaOzeti("mavi bulut yedi kapı");
  assert.ok(await parolaDogru("mavi bulut yedi kapı", o));
  assert.ok(!(await parolaDogru("mavi bulut yedi kapi", o)));
  assert.ok(!(await parolaDogru("mavi bulut yedi kapı", null)));
  assert.equal(parolaSorunu("mavi bulut yedi kapı", "ayse@kurum.example"), "");
  for (const k of ["kisa", "aaaaaaaaaaaaaa", "ayse-evde-uyuyor", "benim parolam 1"]) assert.notEqual(parolaSorunu(k, "ayse@kurum.example"), "");
});
test("gizli değer kilitlenir, bozulursa açılmaz", () => {
  const k = Buffer.alloc(32, 3), s = kilitle(k, "GIZLI");
  assert.equal(coz(k, s), "GIZLI"); assert.throws(() => coz(Buffer.alloc(32, 4), s));
  const l = yeniKurtarma(); assert.equal(new Set(l).size, 8); assert.equal(kurtarmaSade(` ${l[0].toLowerCase()} `), l[0].replace("-", ""));
});
test("yetkiler: şube kurumun tamamını, destek görevlisi kişileri ve kayıtları değiştiremez", () => {
  assert.ok(izinli({ rol: "yonetici", sube: null }, "sil")); assert.ok(!izinli({ rol: "yonetici", sube: 4 }, "sil")); assert.ok(!izinli({ rol: "yonetici", sube: 4 }, "kural")); assert.ok(izinli({ rol: "yonetici", sube: 4 }, "kullanici"));
  assert.ok(!izinli({ rol: "izleyen", sube: null }, "tara")); assert.ok(!izinli({ rol: "operator", sube: null }, "kullanici"));
  for (const i of ["sil", "kural", "kullanici", "denetim"] as const) assert.ok(!izinli({ rol: "yonetici", sube: null, destekte: true }, i));
});
