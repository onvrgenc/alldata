import type { Is, Rol } from "@/lib/kurum/yetki";

/* Sunucunun ekrana verdiği oturum bilgisi. Gizli hiçbir alan içermez. */
export type Ben = { ad: string; kurum: string; sube: string; rol: Rol; yapar: Is[]; platform: boolean; kurucu: boolean; destekte: boolean; mfaGerek: boolean; destekBekliyor: boolean; silinecek: number | null };

const SAAT: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Istanbul" }, TARIH: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", timeZone: "Europe/Istanbul" };
const gun = (x: number) => new Date(x).toLocaleDateString("tr-TR", TARIH);
export const saatYaz = (z: number) => new Date(z).toLocaleTimeString("tr-TR", SAAT);
export const zaman = (z: number) => `${gun(z) === gun(Date.now()) ? "Bugün" : gun(z)} ${saatYaz(z)}`;
export async function iste<T>(yol: "siem" | "yonetim", g: object): Promise<T & { hata?: string }> {
  try {
    const r = await fetch(`/yonetim/veri/${yol}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g) });
    if (r.status === 401) { location.reload(); return { hata: "Oturum süresi doldu." } as T & { hata: string }; }
    return await r.json();
  } catch { return { hata: "Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin." } as T & { hata: string }; }
}
