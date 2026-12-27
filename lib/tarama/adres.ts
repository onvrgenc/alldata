import net from "node:net";
import { domainToASCII } from "node:url";
import { parse } from "tldts";

export const ORTAK_KAPI = { "http:": 80, "https:": 443 } as const;

/* Özel, yerel ve ayrılmış aralıklar: buralara hiçbir koşulda bağlanılmaz. */
const YASAK = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const) YASAK.addSubnet(a, n, "ipv4");
const ACIK6 = new net.BlockList();
ACIK6.addSubnet("2000::", 3, "ipv6");
for (const [a, n] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]] as const) YASAK.addSubnet(a, n, "ipv6");

export function herkeseAcikIp(ip: string) {
  const v = net.isIP(ip);
  if (v === 4) return !YASAK.check(ip, "ipv4");
  if (v === 6) return ACIK6.check(ip, "ipv6") && !YASAK.check(ip, "ipv6");
  return false;
}

/* Kullanıcının yazdığından alan adını çıkarır. Geçersizse null döner. */
export function alanAdi(girdi: string): { kok: string; konak: string } | null {
  let s = girdi.trim().toLocaleLowerCase("en-US").replace(/^https?:\/\//, "").replace(/[/?#].*$/, "").replace(/\.$/, "");
  if (!s || s.length > 253 || /[\s@:\\\[\]%]/.test(s)) return null;
  s = domainToASCII(s);
  if (!s || net.isIP(s) || !/^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(s)) return null;
  const p = parse(s, { allowPrivateDomains: false });
  if (!p.domain || !p.isIcann || p.publicSuffix?.endsWith("arpa")) return null;
  return { kok: p.domain, konak: s };
}
