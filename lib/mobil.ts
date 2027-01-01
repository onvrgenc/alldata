import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { panelAnahtari } from "./oturum";

/* Android uygulamasının oturum jetonu: bitiş.rastgele.imza
   Anahtar panel parolasından türediği için parola değişince bütün telefonların oturumu kapanır. */
const GUN = 30;
const imza = (k: Buffer, v: string) => createHmac("sha256", k).update(`mobil-jeton:${v}`).digest();
export function jetonAc() {
  const k = panelAnahtari();
  if (!k) return null;
  const v = `${Math.floor(Date.now() / 1000) + GUN * 86400}.${randomBytes(12).toString("hex")}`;
  return `${v}.${imza(k, v).toString("base64url")}`;
}
export function jetonGecerli(h: Headers) {
  const k = panelAnahtari(), m = /^Bearer (\d{10}\.[0-9a-f]{24})\.([\w-]{43})$/.exec(h.get("authorization") ?? "");
  if (!k || !m || Number(m[1].split(".")[0]) < Date.now() / 1000) return false;
  const a = Buffer.from(m[2], "base64url"), b = imza(k, m[1]);
  return a.length === b.length && timingSafeEqual(a, b);
}
export const yanit = (v: object, status = 200) => Response.json(v, { status, headers: { "Cache-Control": "no-store" } });
