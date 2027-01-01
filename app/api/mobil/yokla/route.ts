import { ret } from "@/lib/istek";
import { uygulamaIstegi } from "@/lib/mobil";
import { sonUyarilar } from "@/lib/siem/depo";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* Uygulama arka planda burayı yoklar ve yalnızca kendi kurumunun uyarılarını alır. */
export async function GET(istek: Request) {
  const k = await uygulamaIstegi(istek, true);
  if (k instanceof Response) return k;
  try { return Response.json({ uyari: await sonUyarilar(k) }, { headers: { "Cache-Control": "no-store" } }); } catch { return ret("Uyarılar okunamadı.", 503); }
}
