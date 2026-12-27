import assert from "node:assert/strict";
import test from "node:test";
import { alanAdi, herkeseAcikIp } from "../lib/karne/adres.ts";
import { puanla, type Olcum } from "../lib/karne/puan.ts";

const SIMDI = Date.parse("2026-12-28T00:00:00Z");
const tam: Olcum = {
  kok: "kurum.com.tr", konak: "kurum.com.tr", mx: ["10 a."], txt: ["v=spf1 include:x ~all"], dmarc: ["v=DMARC1; p=reject"], dkim: ["google"], ns: ["a", "b"], caa: ["0 issue x"], dnssec: true,
  https: { sertifika: { gecerli: true, bitis: "Mar 28 00:00:00 2027 GMT" }, basliklar: { "strict-transport-security": "max-age=63072000", "content-security-policy": "default-src 'self'; frame-ancestors 'none'", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" } }, yonlenme: true, eskiTls: false,
};
const madde = (o: Partial<Olcum>, ad: string) => puanla({ ...tam, ...o }, SIMDI).gruplar.flatMap((g) => g.madde).find((m) => m.ad === ad)!;

test("alan adı ayıklama", () => {
  for (const [g, k] of [["kurum.com.tr", "kurum.com.tr"], ["https://WWW.Kurum.com.tr/a?b", "kurum.com.tr"], ["bilgi.gov.tr", "bilgi.gov.tr"], ["www.ankara.bel.tr", "ankara.bel.tr"], ["çiçek.com", "xn--iek-1lab.com"]]) assert.equal(alanAdi(g)?.kok, k, g);
  for (const g of ["", "localhost", "127.0.0.1", "2130706433", "0x7f.1", "[::1]", "::1", "sunucu.local", "a.internal", "com.tr", "kurum.com.tr:8080", "a@b.com", "x y.com", "-a.com", "a..com", "169.254.169.254", "127.1", "metadata.google.internal", "1.0.0.127.in-addr.arpa"]) assert.equal(alanAdi(g), null, g);
});
test("özel adresler kapalı", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.1.1", "0.0.0.0", "224.0.0.1", "255.255.255.255", "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:db8::1", "bozuk"]) assert.equal(herkeseAcikIp(ip), false, ip);
  for (const ip of ["8.8.8.8", "104.21.96.148", "2606:4700::1111", "2a00:1450:4001::1"]) assert.equal(herkeseAcikIp(ip), true, ip);
});
test("notlar", () => {
  assert.deepEqual([puanla(tam, SIMDI).not, puanla(tam, SIMDI).puan], ["A", 100]);
  const bozuk = puanla({ ...tam, https: { ...tam.https!, sertifika: { gecerli: false, hata: "x", bitis: "Jan 1 00:00:00 2026 GMT" } } }, SIMDI);
  assert.equal(bozuk.not, "D"); assert.match(bozuk.kisit!, /Sertifika/);
  assert.equal(puanla({ ...tam, https: null, yonlenme: null, eskiTls: null }, SIMDI).not, "?");
  assert.equal(puanla({ ...tam, txt: [], dmarc: [], caa: [], dnssec: false, ns: ["a"], https: { sertifika: { gecerli: true }, basliklar: {} }, yonlenme: false, eskiTls: true }, SIMDI).not, "F");
});
test("SPF, DMARC ve CSP ayrımları", () => {
  for (const [k, p] of [["v=spf1 -all", 10], ["v=spf1 +all", 0], ["v=spf1 a all", 0], ["v=spf1 ?all", 4], ["v=spf1 a", 4], ["v=spf1 redirect=_spf.x.com", 8]] as const) assert.equal(madde({ txt: [k] }, "SPF").puan, p, k);
  assert.equal(madde({ txt: ["v=spf1 -all", "v=spf1 ~all"] }, "SPF").puan, 0);
  for (const [k, p] of [["v=DMARC1; p=none; rua=mailto:a@b", 6], ["v=DMARC1;p=quarantine", 12], ["v=DMARC1; sp=reject", 0]] as const) assert.equal(madde({ dmarc: [k] }, "DMARC").puan, p, k);
  assert.equal(madde({ dmarc: null }, "DMARC").sonuc, "olculemedi");
  assert.equal(madde({ https: { ...tam.https!, basliklar: { "content-security-policy": "script-src 'self' 'unsafe-inline'" } } }, "İçerik güvenlik politikası (CSP)").puan, 4);
});
