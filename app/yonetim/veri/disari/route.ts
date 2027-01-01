import { panelIstegi } from "@/lib/istek";
import { denetle } from "@/lib/kurum/denetim";
import { kurumda } from "@/lib/kurum/veri";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* Kurumun bütün verisi tek JSON dosyası. Parola özeti ve doğrulama anahtarı gibi gizli alanlar dosyaya girmez.
   Parça parça okunur, büyük kurumda da sunucu belleği dolmaz. */
const TABLO = ["sube", "kullanici", "siem_kayit", "siem_uyari", "destek", "denetim"] as const, SAYFA = 2000;
export async function POST(istek: Request) {
  const k = await panelIstegi(istek, "sil");
  if (k instanceof Response) return k;
  await denetle(k, istek.headers, "Kurum verisi indirildi");
  async function* parca() {
    yield `{"kurum":${JSON.stringify(k instanceof Response ? "" : k.kurumAd)},"tarih":"${new Date().toISOString()}"`;
    for (const t of TABLO) {
      yield `,\n"${t}":[`;
      for (let son = 0, ilk = true; ;) {
        const l = await kurumda(k as Exclude<typeof k, Response>, (sql) => t === "kullanici" ? sql`select id, sube, ad, giris, rol, durum, olustu, son_giris from kullanici where id > ${son} order by id limit ${SAYFA}` : sql`select * from ${sql(t)} where id > ${son} order by id limit ${SAYFA}`);
        for (const r of l) { yield (ilk ? "\n" : ",\n") + JSON.stringify(r); ilk = false; }
        if (l.length < SAYFA) break;
        son = Number(l[l.length - 1].id);
      }
      yield "]";
    }
    yield "}\n";
  }
  const g = parca(), c = new TextEncoder();
  return new Response(new ReadableStream({ async pull(d) { try { const { value, done } = await g.next(); if (done) d.close(); else d.enqueue(c.encode(value)); } catch (e) { d.error(e); } } }), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="alldata-kurum-verisi.json"', "Cache-Control": "no-store" } });
}
