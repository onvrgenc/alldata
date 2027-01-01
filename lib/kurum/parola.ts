import { createCipheriv, createDecipheriv, createHmac, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const turet = (s: string, tuz: Buffer, o: ScryptOptions) => new Promise<Buffer>((v, r) => scrypt(s.normalize("NFKC"), tuz, 32, o, (e, k) => (e ? r(e) : v(k))));
const N = 2 ** 15, AYAR = { N, r: 8, p: 1, maxmem: 2 ** 26 };
export async function parolaOzeti(s: string) { const t = randomBytes(16); return `scrypt$${N}$${t.toString("base64")}$${(await turet(s, t, AYAR)).toString("base64")}`; }
const BOS = `scrypt$${N}$${Buffer.alloc(16, 7).toString("base64")}$${Buffer.alloc(32).toString("base64")}`;
/* Özet yoksa da aynı süre harcanır: yanıt süresinden hesabın var olup olmadığı anlaşılmaz. */
export async function parolaDogru(s: string, ozet: string | null) {
  const [, n, t, h] = (ozet ?? BOS).split("$"), a = await turet(s.slice(0, 200), Buffer.from(t, "base64"), { ...AYAR, N: Number(n) }), b = Buffer.from(h, "base64");
  return a.length === b.length && timingSafeEqual(a, b) && ozet !== null;
}
export function parolaSorunu(s: string, giris: string): string {
  if (s.length < 12) return "Parola en az 12 karakter olmalı.";
  if (s.length > 200) return "Parola en fazla 200 karakter olabilir.";
  if (new Set(s).size < 6) return "Parolada en az 6 farklı karakter kullanın.";
  const k = s.toLocaleLowerCase("tr"), ad = giris.split("@")[0].toLocaleLowerCase("tr");
  if (ad.length > 3 && k.includes(ad)) return "Parola kullanıcı adınızı içermemeli.";
  if (/alldata|parola|password|sifre|şifre|qwerty|123456/.test(k)) return "Parola kolay tahmin edilen bir kelime içeriyor.";
  return "";
}

/* ---- Zamana bağlı tek kullanımlık kod (RFC 6238) ---- */
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const b32 = (b: Buffer) => { let s = "", v = 0, n = 0; for (const x of b) { v = (v << 8) | x; n += 8; while (n >= 5) { s += B32[(v >>> (n - 5)) & 31]; n -= 5; } v &= (1 << n) - 1; } return n ? s + B32[(v << (5 - n)) & 31] : s; };
export const b32coz = (s: string) => { const o: number[] = []; let v = 0, n = 0; for (const c of s) { v = (v << 5) | B32.indexOf(c); n += 5; if (n >= 8) { o.push((v >>> (n - 8)) & 255); n -= 8; } v &= (1 << n) - 1; } return Buffer.from(o); };
export function kod(gizli: string, adim: number) {
  const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(adim));
  const h = createHmac("sha1", b32coz(gizli)).update(m).digest(), i = h[19] & 15;
  return String((h.readUInt32BE(i) & 0x7fffffff) % 1e6).padStart(6, "0");
}
/* Geçerliyse adım numarasını döner. Çağıran, aynı ya da eski adımı ikinci kez kabul etmez. */
export function kodAdimi(gizli: string, girilen: string, an = Date.now()): number | null {
  if (!/^\d{6}$/.test(girilen)) return null;
  const s = Math.floor(an / 30e3);
  for (const a of [s, s - 1, s + 1]) if (timingSafeEqual(Buffer.from(kod(gizli, a)), Buffer.from(girilen))) return a;
  return null;
}
export const yeniGizli = () => b32(randomBytes(20));
export const yeniKurtarma = () => Array.from({ length: 8 }, () => { const s = b32(randomBytes(7)).slice(0, 10); return `${s.slice(0, 5)}-${s.slice(5)}`; });
export const kurtarmaSade = (s: string) => s.toUpperCase().replace(/[^A-Z2-7]/g, "");

export function kilitle(k: Buffer, metin: string) { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", k, iv), v = Buffer.concat([c.update(metin, "utf8"), c.final()]); return Buffer.concat([iv, c.getAuthTag(), v]).toString("base64"); }
export function coz(k: Buffer, s: string) { const b = Buffer.from(s, "base64"), c = createDecipheriv("aes-256-gcm", k, b.subarray(0, 12)); c.setAuthTag(b.subarray(12, 28)); return Buffer.concat([c.update(b.subarray(28)), c.final()]).toString("utf8"); }
