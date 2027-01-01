import { createHmac } from "node:crypto";
import { BlockList, isIP } from "node:net";

/* Siteden önce gelen ön yüz ağının yayımladığı adres aralıkları. Ziyaretçi adresini taşıyan başlığa
   yalnızca istek bu aralıklardan geldiyse güvenilir, yoksa herkes başlığı uydurabilir. */
const ONYUZ = new BlockList();
for (const a of ["173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22", "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32"]) {
  const [ag, n] = a.split("/"); ONYUZ.addSubnet(ag, Number(n), ag.includes(":") ? "ipv6" : "ipv4");
}
const onyuzden = (ip: string) => { const s = isIP(ip); return s !== 0 && ONYUZ.check(ip, s === 6 ? "ipv6" : "ipv4"); };

export function istemci(h: Headers): { ip: string; ulke: string } {
  const bag = (h.get("x-forwarded-for") ?? "").split(",")[0].trim(), asil = h.get("cf-connecting-ip")?.trim() ?? "";
  const on = onyuzden(bag) && isIP(asil) !== 0, u = (on ? h.get("cf-ipcountry") : h.get("x-vercel-ip-country")) ?? "";
  return { ip: on ? asil : isIP(bag) ? bag : "", ulke: /^[A-Z]{2}$/.test(u) && u !== "XX" ? u : "" };
}
/* IPv4'te son sayı, IPv6'da ilk üç grup dışında kalan bölüm silinir. */
export function maskele(ip: string) {
  const s = isIP(ip);
  if (s === 4) return ip.replace(/\d+$/, "x");
  if (s !== 6) return "Bilinmiyor";
  const esle = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i); if (esle) return maskele(esle[1]);
  const [bas, son] = ip.split("::"), b = bas ? bas.split(":") : [], t = son ? son.split(":") : [];
  const tam = son === undefined ? b : [...b, ...Array(Math.max(0, 8 - b.length - t.length)).fill("0"), ...t];
  return `${tam.slice(0, 3).map((x) => x.toLowerCase()).join(":")}::x`;
}
/* IPv6 kullanıcısı kendi /64 ağında sınırsız adres seçebildiği için ağ esas alınır. */
export function izle(ip: string, anahtar: Buffer) {
  let a = ip;
  if (isIP(ip) === 6 && !/^::ffff:\d+\./i.test(ip)) { const u = new URL(`http://[${ip}]`).hostname.slice(1, -1), [b, t] = u.split("::"), B = b ? b.split(":") : [], T = t ? t.split(":") : []; a = (t === undefined ? B : [...B, ...Array(8 - B.length - T.length).fill("0"), ...T]).slice(0, 4).join(":"); }
  return createHmac("sha256", anahtar).update(`siem-iz:${a}`).digest("hex").slice(0, 16);
}
/* Denetim karakterlerini ve aşırı uzunluğu atar. */
export const temiz = (s: string, n: number) => s.replace(/[\p{C}]+/gu, " ").trim().slice(0, n);
