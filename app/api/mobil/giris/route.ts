import { girisDene } from "@/lib/giris";
import { jetonAc, yanit } from "@/lib/mobil";

export const dynamic = "force-dynamic";

/* Android uygulaması girişi. JSON dışında içerik kabul edilmez, böylece başka siteden form gönderilemez. */
export async function POST(istek: Request) {
  if (!istek.headers.get("content-type")?.startsWith("application/json")) return yanit({ hata: "Geçersiz istek" }, 415);
  const g = (await istek.json().catch(() => null)) as { ad?: unknown; sifre?: unknown } | null;
  if (typeof g?.ad !== "string" || typeof g.sifre !== "string") return yanit({ hata: "Kullanıcı adını ve parolayı yazın." }, 400);
  const hata = await girisDene(istek.headers, g.ad, g.sifre, "Android uygulaması");
  if (hata) return yanit({ hata }, 401);
  return yanit({ jeton: jetonAc() });
}
