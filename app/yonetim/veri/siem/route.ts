import { panelIstegi } from "@/lib/istek";
import { siemIslem } from "@/lib/siem/islem";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* AD SIEM ekranının uç noktası. Her istekte oturum ve kaynak denetlenir. */
export async function POST(istek: Request) { return (await panelIstegi(istek)) ?? siemIslem(istek); }
