import { panelIstegi } from "@/lib/istek";
import { yonetimIslem } from "@/lib/kurum/islem";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* Hesap, kullanıcı, şube, destek ve kurum işlemleri. Yetki işlem bazında yonetimIslem içinde denetlenir. */
export async function POST(istek: Request) { const k = await panelIstegi(istek, undefined, true); return k instanceof Response ? k : yonetimIslem(istek, k); }
