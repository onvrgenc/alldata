import "server-only";
import { kimlik, type Kimlik } from "./kurum/kimlik";
import { izinli, type Is } from "./kurum/yetki";
import { kaydet } from "./siem/depo";

export const ret = (hata: string, status: number) => Response.json({ hata }, { status, headers: { "Cache-Control": "no-store" } });
export function ayniKaynak(istek: Request) {
  const kaynak = istek.headers.get("origin"), konak = istek.headers.get("x-forwarded-host") ?? istek.headers.get("host");
  return !!kaynak && !!konak && URL.canParse(kaynak) && new URL(kaynak).host === konak;
}
/* Panel uç noktaları için ortak denetim: aynı kaynaktan gelen, oturumu açık ve yetkili istek. */
export async function panelIstegi(istek: Request, is?: Is, kurulum = false): Promise<Response | Kimlik> {
  if (!ayniKaynak(istek)) return ret("Geçersiz istek", 403);
  let k: Kimlik | null;
  try { k = await kimlik(); } catch { return ret("Veritabanına ulaşılamadı. Biraz sonra yeniden deneyin.", 503); }
  if (!k) { kaydet("panel_ret", istek.headers, new URL(istek.url).pathname); return ret("Oturum kapalı", 401); }
  if (k.mfaGerek && !kurulum) return ret("Önce iki adımlı doğrulamayı kurun.", 403);
  if (is && !izinli(k, is)) return ret("Bu işlem için yetkiniz yok.", 403);
  return k;
}
