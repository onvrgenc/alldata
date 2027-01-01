import { uygulamaCikisi } from "@/lib/kurum/kimlik";

export const dynamic = "force-dynamic";

/* Uygulamadan çıkılınca oturum sunucuda da kapanır, çalınan eski jeton işe yaramaz. */
export async function POST(istek: Request) { await uygulamaCikisi(istek.headers).catch(() => {}); return Response.json({ tamam: true }, { headers: { "Cache-Control": "no-store" } }); }
