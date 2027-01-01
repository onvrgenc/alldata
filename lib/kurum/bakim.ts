import "server-only";
import { PLATFORM, sistem } from "./veri";
import { oturumlariTazele } from "./kimlik";

/* Günlük bakım: süresi dolan kayıtları ve ayrılma süresi tamamlanan kurumları kalıcı siler. Tekrar çalışması zararsızdır. */
export async function bakim() {
  const sql = await sistem();
  await sql`delete from siem_kayit s using kurum u where u.id = s.kurum and s.zaman < now() - make_interval(days => u.sakla_gun)`;
  await sql`delete from siem_uyari s using kurum u where u.id = s.kurum and s.son < now() - make_interval(days => u.sakla_gun)`;
  await sql`delete from denetim where zaman < now() - interval '2 years'`;
  await sql`delete from oturum where biter < now()`; await sql`delete from davet where biter < now()`; await sql`delete from giris_deneme where zaman < now() - interval '1 day'`;
  const l = await sql`select id, ad from kurum where silinecek < now() and id <> ${PLATFORM}`;
  for (const k of l)
    await sql.begin(async (t) => {
      const [hala] = await t`select 1 from kurum where id = ${k.id} and silinecek < now() for update`;
      if (!hala) return;
      for (const x of ["siem_kayit", "siem_uyari", "siem_kural", "denetim", "destek", "kullanici", "sube"]) await t`delete from ${t(x)} where kurum = ${k.id}`;
      await t`delete from kurum where id = ${k.id}`;
      await t`insert into denetim (kurum, kisi, islem, hedef) values (${PLATFORM}, 'Otomatik', 'Ayrılan kurumun verisi kalıcı silindi', ${k.ad})`;
    });
  if (l.length) oturumlariTazele();
  return l.length;
}
