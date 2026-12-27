import { karneCikar } from "@/lib/karne/olc";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
/* Geçici: yalnızca önizlemede, sabit adlarla gerçek ağ denemesi. */
export async function GET() {
  if (process.env.VERCEL_ENV !== "preview") return new Response("yok", { status: 404 });
  const l = ["alldata.com.tr", "example.com", "expired.badssl.com", "tls-v1-0.badssl.com", "localtest.me", "yok-boyle-bir-ad-93847.com.tr"];
  return Response.json(await Promise.all(l.map(async (a) => { const t = Date.now(); const r = await karneCikar(a); return "hata" in r ? { a, ...r } : { a, ms: Date.now() - t, not: r.karne.not, puan: r.karne.puan, kisit: r.karne.kisit, m: r.karne.gruplar.flatMap((g) => g.madde.map((x) => `${x.ad}: ${x.sonuc} ${x.puan}/${x.tavan} ${x.durum}`)) }; })));
}
