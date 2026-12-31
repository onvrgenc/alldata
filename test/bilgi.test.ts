import assert from "node:assert/strict";
import test from "node:test";
import { KONULAR, konuMaddeleri, MADDELER, YOLLAR } from "../lib/bilgi/index.ts";
import { URUNLER } from "../lib/urunler.ts";

test("bilgi bankası bağlantıları ve içerik kuralları", () => {
  const s = new Set(MADDELER.map((m) => m.slug)), u = new Set(URUNLER.map((x) => x.slug));
  assert.equal(s.size, MADDELER.length); assert.ok(KONULAR.every((k) => konuMaddeleri(k.kod).length > 4));
  for (const m of MADDELER) {
    for (const i of m.ilgili) assert.ok(s.has(i) && i !== m.slug, `${m.slug} -> ${i}`);
    for (const i of m.urun) assert.ok(u.has(i), `${m.slug} -> ${i}`);
    assert.ok(m.korun.length > 1 && m.nasil.length > 120, m.slug); assert.ok(!/—|–/.test(JSON.stringify(m)), `${m.slug} tire`);
  }
  for (const y of YOLLAR) for (const i of y.l) assert.ok(s.has(i), i);
});
