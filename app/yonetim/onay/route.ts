import { panelIstegi } from "@/lib/istek";
import { onayBak } from "@/lib/tarama/onay";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* Alan adına özel DNS kaydını ve kaydın görünüp görünmediğini döner. */
export async function POST(istek: Request) {
  const ret = await panelIstegi(istek);
  if (ret) return ret;
  const g = (await istek.json().catch(() => null)) as { alan?: unknown } | null;
  const o = typeof g?.alan === "string" ? await onayBak(g.alan.slice(0, 300)) : null;
  return o ? Response.json(o, { headers: { "Cache-Control": "no-store" } }) : Response.json({ hata: "Geçerli bir alan adı yazın. Örnek: kurum.com.tr" }, { status: 400 });
}
