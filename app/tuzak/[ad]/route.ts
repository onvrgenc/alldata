import { kaydet } from "@/lib/siem/depo";
import { tuzakAdi } from "@/lib/siem/tur";

export const dynamic = "force-dynamic";

/* Sitede olmayan, yalnızca açık arayanların istediği adresler buraya düşer. Gövde okunmaz, sorgu kaydedilmez,
   sıradan bir "bulunamadı" yanıtı döner. */
async function karsila(istek: Request, { params }: { params: Promise<{ ad: string }> }) {
  const ad = tuzakAdi((await params).ad);
  if (ad) kaydet("tuzak", istek.headers, ad);
  return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
export { karsila as GET, karsila as POST, karsila as HEAD, karsila as PUT };
