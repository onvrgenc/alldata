import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/* İlk kurucu hesabının bilgileri. Yalnızca ortam değişkenlerinde durur, depoda yer almaz.
   İki işe yarar: veritabanı boşken ilk girişte kurucuyu açar; değişken değiştirilince kurucunun parolasını sıfırlar. */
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
export const kurucuAdi = () => process.env.PANEL_KULLANICI?.trim().toLowerCase() ?? "";
export const kurucuIzi = () => { const k = ayar(); return k ? createHmac("sha256", k).update("kurucu-izi").digest("hex") : null; };
export function kurucuBilgisi(ad: string, sifre: string) {
  const k = ayar();
  if (!k || ad.length > 200 || sifre.length > 200 || ad.trim().toLowerCase() !== kurucuAdi()) return false;
  return timingSafeEqual(turet(`${process.env.PANEL_KULLANICI!.trim()}\0${sifre}`), k);
}
/* AllData'nın kendi alan adı onay kodu. Yayındaki DNS kaydı bozulmasın diye eski biçim korunur. */
export function onayKodu(kok: string) {
  const k = ayar();
  return k ? `alldata-dogrulama=${createHmac("sha256", k).update(`alan-onayi:${kok}`).digest("hex").slice(0, 40)}` : null;
}
