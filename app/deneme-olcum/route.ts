import { tara } from "@/lib/tarama/tara";
import type { Olay } from "@/lib/tarama/tur";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
/* Geçici: yalnızca önizlemede, sabit adlarla gerçek ağ denemesi. */
export async function GET(i: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response("yok", { status: 404 });
  const ad = ["alldata.com.tr", "badssl.com", "localtest.me"][Number(new URL(i.url).searchParams.get("n") ?? 0)] ?? "alldata.com.tr", l: Olay[] = [];
  await tara(ad, (o) => l.push(o));
  return Response.json(l);
}
