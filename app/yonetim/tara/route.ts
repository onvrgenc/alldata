import { panelIstegi } from "@/lib/istek";
import { onayBak } from "@/lib/tarama/onay";
import { tara } from "@/lib/tarama/tara";
import type { Olay } from "@/lib/tarama/tur";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

let suren = 0;

/* Tarama olaylarını oluştukça satır satır JSON olarak gönderir. */
export async function POST(istek: Request) {
  const ret = await panelIstegi(istek);
  if (ret) return ret;
  if (suren >= 3) return Response.json({ hata: "Başka bir tarama sürüyor. Biraz sonra yeniden deneyin." }, { status: 429 });
  const g = (await istek.json().catch(() => null)) as { alan?: unknown; derin?: unknown } | null, alan = typeof g?.alan === "string" ? g.alan.slice(0, 300) : "";
  /* Derin taramanın kapısı burasıdır: istemcinin söylediğine bakılmaz, DNS kaydı yeniden okunur. */
  const derin = g?.derin === true;
  if (derin && !(await onayBak(alan))?.onayli) return Response.json({ hata: "Bu alan adı için DNS onayı bulunamadı. Derin tarama yapılmadı." }, { status: 403 });
  const kod = new TextEncoder(); let kapali = false;
  suren++;
  const akis = new ReadableStream({
    async start(c) {
      const yay = (o: Olay) => { if (!kapali) try { c.enqueue(kod.encode(`${JSON.stringify(o)}\n`)); } catch { kapali = true; } };
      try { await tara(alan, yay, derin, () => kapali); } catch { yay({ t: "hata", metin: "Tarama tamamlanamadı. Biraz sonra yeniden deneyin." }); }
      finally { suren--; if (!kapali) { kapali = true; try { c.close(); } catch { /* istemci ayrılmış */ } } }
    },
    cancel() { kapali = true; },
  });
  return new Response(akis, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
