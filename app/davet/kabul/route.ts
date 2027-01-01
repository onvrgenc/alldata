import { ayniKaynak, ret } from "@/lib/istek";
import { davetBak, davetKabul } from "@/lib/kurum/islem";
import { oturumAc } from "@/lib/kurum/kimlik";

export const dynamic = "force-dynamic";

export async function POST(istek: Request) {
  if (!ayniKaynak(istek)) return ret("Geçersiz istek", 403);
  const g = (await istek.json().catch(() => null)) as { jeton?: unknown; sifre?: unknown } | null, j = typeof g?.jeton === "string" ? g.jeton : "";
  try {
    if (typeof g?.sifre !== "string") { const d = await davetBak(j); return d ? Response.json({ ad: d.ad, giris: d.giris, kurum: d.kurum }, { headers: { "Cache-Control": "no-store" } }) : ret("Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Kurumunuzun yöneticisinden yenisini isteyin.", 404); }
    const s = await davetKabul(j, g.sifre);
    if ("hata" in s) return ret(s.hata, 400);
    await oturumAc(s.id, istek.headers, "web");
    return Response.json({ tamam: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { console.error("davet:", (e as { code?: string })?.code ?? "bilinmeyen"); return ret("İşlem tamamlanamadı. Biraz sonra yeniden deneyin.", 503); }
}
