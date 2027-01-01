import "server-only";
import { istemci, maskele, temiz } from "../siem/adres";
import type { Kimlik } from "./kimlik";
import { kurumda, type Islem } from "./veri";

/* Kim, neyi, ne zaman yaptı? Uygulama rolü bu tabloya yalnızca ekleyebilir, değiştiremez ve silemez. */
export const denetimSatiri = (t: Islem, k: Kimlik, h: Headers, islem: string, hedef = "") =>
  t`insert into denetim (kurum, sube, kisi, islem, hedef, ip) values (${k.kurum}, ${k.sube}, ${k.destekte ? `${k.ad} (AllData desteği)` : k.ad}, ${islem}, ${temiz(hedef, 200)}, ${maskele(istemci(h).ip)})`;
export const denetle = (k: Kimlik, h: Headers, islem: string, hedef = "") => kurumda(k, async (t) => { await denetimSatiri(t, k, h, islem, hedef); });
