import { panelIstegi } from "@/lib/istek";
import { denemeSil, depoVar, durumYaz, hepsiniSil, kaydet, kurallariDene, kuralYaz, oku } from "@/lib/siem/depo";
import { KURALLAR } from "@/lib/siem/kural";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
const yok = { "Cache-Control": "no-store" }, ret = (hata: string, status = 400) => Response.json({ hata }, { status, headers: yok });

/* AD SIEM ekranının tek uç noktası. Her istekte oturum ve kaynak denetlenir. */
export async function POST(istek: Request) {
  const r = await panelIstegi(istek);
  if (r) return r;
  if (!depoVar()) return Response.json({ kapali: true }, { headers: yok });
  const g = (await istek.json().catch(() => null)) as Record<string, unknown> | null;
  try {
    switch (g?.is) {
      case "oku": return Response.json(await oku([1, 7, 30].includes(g.gun as number) ? (g.gun as number) : 1, typeof g.iz === "string" && /^([0-9a-f]{16}|deneme:SI-0\d:[a-e])$/.test(g.iz) ? g.iz : ""), { headers: yok });
      case "durum": if (!Number.isSafeInteger(g.id) || !["Açık", "İnceleniyor", "Çözüldü"].includes(g.durum as string)) return ret("Geçersiz uyarı"); await durumYaz(g.id as number, g.durum as "Açık"); break;
      case "kural": if (!KURALLAR.some((k) => k.kod === g.kod) || typeof g.etkin !== "boolean") return ret("Geçersiz kural"); await kuralYaz(g.kod as string, g.etkin); break;
      case "deneme": kaydet("deneme", istek.headers, "Panelden gönderildi"); break;
      case "kural-deneme": return Response.json({ deneme: await kurallariDene() }, { headers: yok });
      case "deneme-sil": await denemeSil(); break;
      case "sil": await hepsiniSil(); break;
      default: return ret("Geçersiz istek");
    }
    return Response.json({ tamam: true }, { headers: yok });
  } catch (e) {
    const kod = (e as { code?: string })?.code ?? "bilinmeyen";
    console.error("siem:", kod);
    return ret(kod === "53000" ? "Veritabanının bu ayki ücretsiz kullanım süresi doldu. Site çalışmaya devam eder, kayıtlar yeni dönemde sürer." : "Veritabanına ulaşılamadı. Biraz sonra yeniden deneyin.", 503);
  }
}
