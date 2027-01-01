import "server-only";
import { ret } from "../istek";
import type { Kimlik } from "../kurum/kimlik";
import { denetle } from "../kurum/denetim";
import { izinli, ROLLER, type Is } from "../kurum/yetki";
import { durumYaz, hepsiniSil, kaydet, kuralYaz, oku } from "./depo";
import { KURALLAR } from "./kural";

const yok = { "Cache-Control": "no-store" };
const GEREK: Record<string, Is> = { oku: "izle", durum: "uyari", kural: "kural", deneme: "kural", sil: "sil" };

/* Web paneli ve uygulama için ortak SIEM işlemleri. Kimliği çağıran uç nokta doğrular, yetki burada denetlenir. */
export async function siemIslem(istek: Request, k: Kimlik): Promise<Response> {
  const g = (await istek.json().catch(() => null)) as Record<string, unknown> | null, is = typeof g?.is === "string" ? g.is : "";
  if (!g || !Object.hasOwn(GEREK, is)) return ret("Geçersiz istek", 400);
  if (!izinli(k, GEREK[is])) return ret("Bu işlem için yetkiniz yok.", 403);
  try {
    switch (is) {
      case "oku": {
        const v = await oku(k, [1, 7, 30, 180, 730].includes(g.gun as number) ? (g.gun as number) : 1, typeof g.iz === "string" && /^[0-9a-f]{16}$/.test(g.iz) ? g.iz : "");
        return Response.json({ ...v, kim: { ad: k.ad, kurum: k.kurumAd, sube: k.subeAd, rol: ROLLER[k.rol], uyari: izinli(k, "uyari"), kural: izinli(k, "kural"), sil: izinli(k, "sil"), platform: k.platform } }, { headers: yok });
      }
      case "durum": {
        if (!Number.isSafeInteger(g.id) || !["Açık", "İnceleniyor", "Çözüldü"].includes(g.durum as string)) return ret("Geçersiz uyarı", 400);
        const ad = await durumYaz(k, g.id as number, g.durum as "Açık");
        if (ad === null) return ret("Uyarı bulunamadı.", 404);
        await denetle(k, istek.headers, `Uyarı durumu: ${g.durum}`, ad); break;
      }
      case "kural": {
        const r = KURALLAR.find((x) => x.kod === g.kod);
        if (!r || typeof g.etkin !== "boolean") return ret("Geçersiz kural", 400);
        await kuralYaz(k, r.kod, g.etkin); await denetle(k, istek.headers, g.etkin ? "SIEM kuralı açıldı" : "SIEM kuralı kapatıldı", r.ad); break;
      }
      case "deneme": kaydet("deneme", istek.headers, "Panelden gönderildi", k); break;
      case "sil": await hepsiniSil(k); await denetle(k, istek.headers, "Bütün SIEM kayıtları silindi"); break;
    }
    return Response.json({ tamam: true }, { headers: yok });
  } catch (e) {
    const kod = (e as { code?: string })?.code ?? "bilinmeyen";
    console.error("siem:", kod);
    return ret(kod === "53000" ? "Veritabanının bu ayki ücretsiz kullanım süresi doldu. Kayıtlar yeni dönemde sürer." : "Veritabanına ulaşılamadı. Biraz sonra yeniden deneyin.", 503);
  }
}
