import { jetonGecerli, yanit } from "@/lib/mobil";
import { depoVar, sonUyarilar } from "@/lib/siem/depo";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* Uygulama arka planda burayı yoklar. Yanıt önbellekten gelir, veritabanı yalnızca uyarılar değişince uyanır. */
export async function GET(istek: Request) {
  if (!jetonGecerli(istek.headers)) return yanit({ hata: "Oturum süresi doldu. Yeniden giriş yapın." }, 401);
  if (!depoVar()) return yanit({ uyari: [] });
  try { return yanit({ uyari: await sonUyarilar() }); } catch { return yanit({ hata: "Uyarılar okunamadı." }, 503); }
}
