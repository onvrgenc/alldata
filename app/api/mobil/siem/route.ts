import { uygulamaIstegi } from "@/lib/mobil";
import { siemIslem } from "@/lib/siem/islem";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(istek: Request) { const k = await uygulamaIstegi(istek); return k instanceof Response ? k : siemIslem(istek, k); }
