import "server-only";
import { onayKodu } from "../oturum";
import { alanAdi } from "./adres";
import { yetkiliTxt } from "./ag";
import type { OnayDurumu } from "./tur";

/* Alan adı sahipliği DNS kaydıyla kanıtlanır. Sonuç saklanmaz, her derin taramada yeniden bakılır. */
export async function onayBak(girdi: string): Promise<OnayDurumu | null> {
  const a = alanAdi(girdi), deger = a && onayKodu(a.kok);
  if (!a || !deger) return null;
  const ad = `_alldata-dogrulama.${a.kok}`;
  return { kok: a.kok, ad, deger, onayli: (await yetkiliTxt(ad, a.kok)).some((x) => x.trim() === deger) };
}
