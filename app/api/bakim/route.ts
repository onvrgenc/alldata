import { revalidateTag, unstable_cache } from "next/cache";
import { bakim } from "@/lib/kurum/bakim";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* Vercel her gece çağırır. Herkes çağırabilir ama 12 saatte bir kez çalışır ve yalnızca süresi zaten dolmuş veriyi siler. */
const sira = unstable_cache(async () => Date.now(), ["bakim"], { tags: ["bakim"], revalidate: 43200 });
export async function GET() {
  /* Önbellek süresi dolunca önce eski değeri verir, bu yüzden yaşına ayrıca bakılır. */
  const an = Date.now(), son = await sira();
  if (son < an && an - son < 43200e3) return Response.json({ tamam: true });
  try { await bakim(); } catch (e) { console.error("bakım:", (e as { code?: string })?.code ?? "bilinmeyen"); revalidateTag("bakim", { expire: 0 }); return Response.json({ tamam: false }, { status: 503 }); }
  return Response.json({ tamam: true });
}
