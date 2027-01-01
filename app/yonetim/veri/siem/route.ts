import { panelIstegi } from "@/lib/istek";
import { siemIslem } from "@/lib/siem/islem";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* AD SIEM ekranının uç noktası. Her istekte oturum, kaynak ve yetki denetlenir. */
export async function POST(istek: Request) { const k = await panelIstegi(istek, "izle"); return k instanceof Response ? k : siemIslem(istek, k); }
