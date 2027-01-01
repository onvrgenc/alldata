import { girisDene, kodDene } from "@/lib/giris";

export const dynamic = "force-dynamic";
const yanit = (v: object, status = 200) => Response.json(v, { status, headers: { "Cache-Control": "no-store" } });

/* Android uygulaması girişi: önce { ad, sifre }, gerekirse ardından { ara, kod }.
   JSON dışında içerik kabul edilmez, böylece başka siteden form gönderilemez. */
export async function POST(istek: Request) {
  if (!istek.headers.get("content-type")?.startsWith("application/json")) return yanit({ hata: "Geçersiz istek" }, 415);
  const g = (await istek.json().catch(() => null)) as Record<string, unknown> | null, m = (a: string) => (typeof g?.[a] === "string" ? (g[a] as string) : "");
  try {
    const s = m("ara") ? await kodDene(istek.headers, m("ara"), m("kod"), "android") : m("ad") && m("sifre") ? await girisDene(istek.headers, m("ad"), m("sifre"), "android") : { hata: "Kullanıcı adını ve parolayı yazın." };
    return yanit(s, "hata" in s ? 401 : 200);
  } catch (e) { console.error("mobil giriş:", (e as { code?: string })?.code ?? "bilinmeyen"); return yanit({ hata: "Veritabanına ulaşılamadı. Biraz sonra yeniden deneyin." }, 503); }
}
