import { yazilimTara } from "@/lib/tarama/derin";
export const dynamic = "force-dynamic";
/* Geçici: hiçbir siteye gitmez, yalnızca zafiyet hizmetlerinin yanıtını dener. */
export async function GET() {
  if (process.env.VERCEL_ENV !== "preview") return new Response("yok", { status: 404 });
  const s = { yer: "/js/a.js", metin: "/*! jQuery v3.4.1 | */ /*! jQuery UI - v1.12.1 */ /* Bootstrap v5.3.3 */" }, l: string[] = [];
  const site = { konak: "x", ip: "x", yanit: { durum: 200, govde: "", basliklar: { server: "nginx/1.14.0", "x-powered-by": "PHP/7.4.3" } } }, bos = { al: async () => null };
  const g = { sayfalar: [{ yol: "/", durum: 200, baslik: "", html: '<meta name="generator" content="WordPress 6.1"><link href="/wp-content/plugins/contact-form-7/a.css?ver=5.1">', basliklar: {}, cerezler: [] }], betikler: [s], disBetik: ["https://c.x/npm/lodash@4.17.10/lodash.min.js"] };
  return Response.json({ r: await yazilimTara(site as never, bos as never, Promise.resolve(g), (_, m) => l.push(m)), l });
}
