import "server-only";
import { girisli } from "./oturum";
import { kaydet } from "./siem/depo";

/* Panel uç noktaları için ortak denetim: aynı kaynaktan gelen, oturumu açık istek. */
export async function panelIstegi(istek: Request): Promise<Response | null> {
  const kaynak = istek.headers.get("origin"), konak = istek.headers.get("x-forwarded-host") ?? istek.headers.get("host");
  if (!kaynak || !konak || !URL.canParse(kaynak) || new URL(kaynak).host !== konak) return Response.json({ hata: "Geçersiz istek" }, { status: 403 });
  if (!(await girisli())) { kaydet("panel_ret", istek.headers, new URL(istek.url).pathname); return Response.json({ hata: "Oturum kapalı" }, { status: 401 }); }
  return null;
}
