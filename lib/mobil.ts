import "server-only";
import { uygulamaKimligi, type Kimlik } from "./kurum/kimlik";
import { ret } from "./istek";

/* Uygulama isteklerinin ortak denetimi. Oturum veritabanındadır, panelden tek tek kapatılabilir. */
export async function uygulamaIstegi(istek: Request, onbellek = false): Promise<Response | Kimlik> {
  let k: Kimlik | null;
  try { k = await uygulamaKimligi(istek.headers, onbellek); } catch { return ret("Veritabanına ulaşılamadı. Biraz sonra yeniden deneyin.", 503); }
  if (!k) return ret("Oturum süresi doldu. Yeniden giriş yapın.", 401);
  return k.mfaGerek ? ret("Önce web panelinden iki adımlı doğrulamayı kurun.", 403) : k;
}
