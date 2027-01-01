import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/* Yönetim girişi. Kullanıcı adı ve parola yalnızca ortam değişkenlerinde durur, depoda yer almaz.
   Değişkenler eksik veya parola kısa ise panel kapalı kalır. */
const CEREZ = "__Host-yonetim", OMUR = 8 * 3600;
const EN_AZ = 14;

let anahtar: { kaynak: string; deger: Buffer } | undefined;
const turet = (s: string) => scryptSync(s, "alldata-yonetim-v1", 32);

function ayar() {
  const ad = process.env.PANEL_KULLANICI?.trim(), sifre = process.env.PANEL_SIFRE;
  if (!ad || !sifre || sifre.length < EN_AZ) return null;
  const kaynak = `${ad}\0${sifre}`;
  if (anahtar?.kaynak !== kaynak) anahtar = { kaynak, deger: turet(kaynak) };
  return anahtar.deger;
}
export const panelHazir = () => ayar() !== null;
export const panelAnahtari = ayar;

/* Alan adına özel onay kodu. Panel parolası değişirse kodlar da değişir. */
export function onayKodu(kok: string) {
  const k = ayar();
  return k ? `alldata-dogrulama=${createHmac("sha256", k).update(`alan-onayi:${kok}`).digest("hex").slice(0, 40)}` : null;
}

const imza = (k: Buffer, veri: string) => createHmac("sha256", k).update(veri).digest();

export function bilgiDogru(ad: string, sifre: string) {
  const k = ayar();
  if (!k || ad.length > 200 || sifre.length > 200) return false;
  return timingSafeEqual(turet(`${ad.trim()}\0${sifre}`), k);
}
export async function oturumAc() {
  const k = ayar();
  if (!k) return;
  const son = String(Math.floor(Date.now() / 1000) + OMUR);
  (await cookies()).set(CEREZ, `${son}.${imza(k, son).toString("base64url")}`, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: OMUR });
}
export async function oturumKapat() {
  (await cookies()).set(CEREZ, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
}
export async function girisli() {
  const c = (await cookies()).get(CEREZ)?.value, k = ayar();
  if (!c || !k) return false;
  const [son, im] = c.split(".");
  if (!/^\d{10}$/.test(son) || !im || Number(son) < Date.now() / 1000) return false;
  const a = Buffer.from(im, "base64url"), b = imza(k, son);
  return a.length === b.length && timingSafeEqual(a, b);
}

/* Aynı adresten gelen hatalı denemeleri yavaşlatır. Sunucu örneği başına çalışır, asıl koruma uzun paroladır. */
const deneme = new Map<string, number[]>();
export function kilitli(ip: string, ekle = false) {
  const simdi = Date.now(), l = (deneme.get(ip) ?? []).filter((t) => simdi - t < 15 * 60e3);
  if (ekle) l.push(simdi);
  if (deneme.size > 5000) deneme.clear();
  if (l.length) deneme.set(ip, l); else deneme.delete(ip);
  return l.length >= 5;
}
