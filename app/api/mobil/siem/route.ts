import { jetonGecerli, yanit } from "@/lib/mobil";
import { siemIslem } from "@/lib/siem/islem";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(istek: Request) { return jetonGecerli(istek.headers) ? siemIslem(istek) : yanit({ hata: "Oturum süresi doldu. Yeniden giriş yapın." }, 401); }
