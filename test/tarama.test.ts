import assert from "node:assert/strict";
import test from "node:test";
import { alanAdi, herkeseAcikIp } from "../lib/tarama/adres.ts";
import { dmarc, dnsKontrol, notla, sayfaCoz, spf, tlsKontrol, varlikKontrol, webKontrol, type Sayfa } from "../lib/tarama/kural.ts";

const SIMDI = Date.parse("2026-12-28T00:00:00Z");
const sayfa = (o: Partial<Sayfa> = {}): Sayfa => ({ basliklar: { "strict-transport-security": "max-age=63072000", "content-security-policy": "default-src 'self'; frame-ancestors 'none'", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "permissions-policy": "camera=()" }, cerezler: [], govde: "<html></html>", konak: "kurum.com.tr", html: true, ...o });
const TLS = { TLSv1: false, "TLSv1.1": false, "TLSv1.2": true, "TLSv1.3": true };
const tamam = { gecerli: true, bitis: "Mar 28 00:00:00 2027 GMT", bit: 2048 };
const hepsi = (s = tamam) => [...dnsKontrol({ ds: ["x"], dogrulandi: true, caa: ["x"], ns: ["a", "b"] }), ...spf(["v=spf1 -all"], 0), dmarc(["v=DMARC1; p=reject"]), ...tlsKontrol({ s, yonlenme: true, surum: TLS }, SIMDI), ...webKontrol(sayfa()), ...varlikKontrol({ kopuk: [], ozel: [], guvenlikTxt: true })];
const web = (o: Partial<Sayfa>, kod: string) => webKontrol(sayfa(o)).find((k) => k.kod === kod)!;

test("alan adı ayıklama", () => {
  for (const [g, k] of [["kurum.com.tr", "kurum.com.tr"], ["https://WWW.Kurum.com.tr/a?b", "kurum.com.tr"], ["bilgi.gov.tr", "bilgi.gov.tr"], ["www.ankara.bel.tr", "ankara.bel.tr"], ["çiçek.com", "xn--iek-1lab.com"]]) assert.equal(alanAdi(g)?.kok, k, g);
  for (const g of ["", "localhost", "127.0.0.1", "2130706433", "0x7f.1", "[::1]", "::1", "sunucu.local", "a.internal", "com.tr", "kurum.com.tr:8080", "a@b.com", "x y.com", "-a.com", "a..com", "169.254.169.254", "127.1", "metadata.google.internal", "1.0.0.127.in-addr.arpa"]) assert.equal(alanAdi(g), null, g);
});
test("özel adresler kapalı", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.1.1", "0.0.0.0", "224.0.0.1", "255.255.255.255", "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:db8::1", "bozuk"]) assert.equal(herkeseAcikIp(ip), false, ip);
  for (const ip of ["8.8.8.8", "104.21.96.148", "2606:4700::1111", "2a00:1450:4001::1"]) assert.equal(herkeseAcikIp(ip), true, ip);
});
test("notlar", () => {
  assert.deepEqual([notla(hepsi()).not, notla(hepsi()).puan], ["A", 100]);
  const b = notla(hepsi({ gecerli: false, bitis: "Jan 1 00:00:00 2026 GMT", bit: 2048 }));
  assert.equal(b.not, "D"); assert.match(b.kisit!, /Sertifika/);
  assert.equal(notla(hepsi().filter((k) => k.modul === "dns")).not, "?");
});
test("SPF ve DMARC", () => {
  for (const [k, p] of [["v=spf1 -all", 8], ["v=spf1 +all", 0], ["v=spf1 a all", 0], ["v=spf1 ?all", 3], ["v=spf1 a", 3], ["v=spf1 redirect=_spf.x.com", 6]] as const) assert.equal(spf([k], 1)[0].puan, p, k);
  assert.equal(spf(["v=spf1 -all", "v=spf1 ~all"], null)[0].puan, 0);
  assert.equal(spf(["v=spf1 -all"], 11)[1].sonuc, "kaldi");
  for (const [k, p] of [["v=DMARC1; p=none; rua=mailto:a@b", 5], ["v=DMARC1; p=none", 3], ["v=DMARC1;p=quarantine", 10], ["v=DMARC1; sp=reject", 0]] as const) assert.equal(dmarc([k]).puan, p, k);
  assert.equal(dmarc(null).sonuc, "olculemedi");
});
test("TLS sürümleri", () => {
  const k = (surum: Record<string, boolean | null>) => tlsKontrol({ s: tamam, yonlenme: true, surum }, SIMDI).find((x) => x.kod === "TL-03")!.sonuc;
  assert.equal(k(TLS), "gecti"); assert.equal(k({ ...TLS, TLSv1: true }), "kaldi"); assert.equal(k({ ...TLS, TLSv1: null }), "olculemedi"); assert.equal(k({ ...TLS, TLSv1: null, "TLSv1.1": true }), "kaldi");
});
test("çerezler: değer rapora girmez", () => {
  const k = web({ cerezler: ["oturum=GIZLIDEGER; Path=/", "tercih=1; Secure; HttpOnly; SameSite=Lax"] }, "WB-07");
  assert.equal(k.sonuc, "kaldi"); assert.ok(!JSON.stringify(k).includes("GIZLIDEGER")); assert.match(k.kanit![0], /oturum: Secure, HttpOnly, SameSite/);
  assert.equal(web({ cerezler: ["a=1; Secure; SameSite=Lax"] }, "WB-07").sonuc, "uyari");
});
test("sayfa içeriği", () => {
  const govde = `<script src="https://cdn.ornek.com/a.js"></script><script src="/b.js"></script><script src="https://cdn.ornek.com/c.js" integrity="sha384-x"></script><img src="http://resim.ornek.com/x.png"><a href="http://baska.com">x</a><link rel="canonical" href="http://kurum.com.tr/"><meta name="generator" content="WordPress 6.1">`;
  assert.deepEqual(sayfaCoz(sayfa({ govde })), { karisik: ["img: http://resim.ornek.com/x.png"], disKonak: ["cdn.ornek.com", "resim.ornek.com"], sriYok: ["https://cdn.ornek.com/a.js"], uretici: "WordPress 6.1" });
  for (const g of ["<script ".repeat(75000), "<meta ".repeat(100000), `<link ${"rel=".repeat(150000)}`]) { const t = Date.now(); sayfaCoz(sayfa({ govde: g })); assert.ok(Date.now() - t < 1500, `yavaş: ${g.slice(0, 8)} ${Date.now() - t}`); }
});
test("CSP", () => {
  const p = (c: string) => web({ basliklar: { "content-security-policy": c } }, "WB-02").puan;
  assert.equal(p("default-src 'self'; style-src 'unsafe-inline'"), 6); assert.equal(p("script-src 'self' 'unsafe-inline'"), 4); assert.equal(p("script-src 'nonce-x' 'unsafe-inline'"), 6); assert.equal(p("frame-ancestors 'none'"), 4);
});
