import "server-only";
import type { Row } from "postgres";
import { revalidateTag, unstable_cache } from "next/cache";
import { after } from "next/server";
import { altAnahtar, kurumda, PLATFORM, veriVar, type Islem } from "../kurum/veri";
import { istemci, izle, maskele, temiz } from "./adres";
import { degerlendir, KAPALI_BASLAYAN, KURALLAR } from "./kural";
import { TUR, type Kayit, type Kural, type Tur, type Uyari, type UyariDurum } from "./tur";

/* AD SIEM deposu. Her kurumun kayıtları, uyarıları ve kuralları ayrıdır; ayrımı kurumda() ile veritabanı zorlar. */
/* Saklama süresi kurumun paketinden gelir (kurum.sakla_gun). EN_COK, tek kurumun veritabanını doldurmasını önler. */
export const EN_COK = 200_000;
export type Yer = { kurum: string; sube: number | null };
/* Gün sayısına göre grafikteki çubuk sayısı */
const DILIM: Record<number, number> = { 1: 24, 7: 7, 30: 30, 180: 30, 730: 24 };
const SITE: Yer = { kurum: PLATFORM, sube: null };

const satir = (r: Row): Kayit => ({ id: Number(r.id), zaman: new Date(r.zaman).getTime(), tur: r.tur, iz: r.iz, ip: r.ip, ulke: r.ulke, hedef: r.hedef, ajan: r.ajan });
async function kapaliKurallar(sql: Islem) {
  const d = new Map((await sql`select kod, etkin from siem_kural`).map((r) => [r.kod as string, r.etkin as boolean]));
  return new Set(KURALLAR.filter((k) => !(d.get(k.kod) ?? !KAPALI_BASLAYAN.includes(k.kod))).map((k) => k.kod));
}

/* Taşkın sırasında veritabanını korur. Sunucu örneği başına çalışır. */
const yakin = new Map<string, number[]>(); 
function tasti(kurum: string, iz: string, tur: Tur, hedef: string) {
  const s = Date.now(), al = (a: string, sure: number, n: number) => { const l = (yakin.get(a) ?? []).filter((t) => s - t < sure); if (l.length >= n) return true; l.push(s); yakin.set(a, l); return false; };
  if (yakin.size > 5000) yakin.clear();
  if (tur === "tuzak" && al(`${iz}|${hedef}`, 10 * 60e3, 1)) return true;
  return al(iz, 5 * 60e3, 60) || al(`kurum:${kurum}`, 60e3, 120);
}

async function yaz(yer: Yer, k: Omit<Kayit, "id" | "zaman">) {
  const yeniUyari = await kurumda({ kurum: yer.kurum, sube: null }, async (sql) => {
  const yeni = satir((await sql`insert into siem_kayit ${sql({ ...k, sube: yer.sube }, "tur", "iz", "ip", "ulke", "hedef", "ajan", "sube")} returning *`)[0]);
  const gecmis = (await sql`
    (select * from siem_kayit where iz = ${k.iz} and zaman > now() - interval '24 hours' order by zaman desc limit 400)
    union (select * from siem_kayit where tur in ('giris_hata','giris_kilit') and zaman > now() - interval '30 minutes' order by zaman desc limit 400)
    union (select * from siem_kayit where tur = 'giris_ok' and zaman > now() - interval '30 days' order by zaman desc limit 400)`).map(satir);
  const oneri = degerlendir(yeni, gecmis, await kapaliKurallar(sql));
  for (const o of oneri)
    await sql`insert into siem_uyari ${sql({ ...o, sube: o.iz ? yer.sube : null }, "kural", "anahtar", "baslik", "onem", "adet", "iz", "ip", "ozet", "sube")}
      on conflict (kurum, anahtar) where durum <> 'Çözüldü' do update set adet = greatest(siem_uyari.adet, excluded.adet), son = now(), ozet = excluded.ozet`;
  if (Math.random() < 0.02) await temizle(sql);
  return oneri.length > 0;
  });
  if (yeniUyari) tazele(yer.kurum);
}
async function temizle(sql: Islem) {
  await sql`delete from siem_kayit where zaman < now() - make_interval(days => (select sakla_gun from kurum))`;
  await sql`delete from siem_kayit where id < (select id from siem_kayit order by id desc offset ${EN_COK} limit 1)`;
  await sql`delete from siem_uyari where son < now() - make_interval(days => (select sakla_gun from kurum))`;
}

/* Yanıt gönderildikten sonra yazar. Veritabanı çökse bile sayfa ve giriş etkilenmez. */
export function kaydet(tur: Tur, h: Headers, hedef = "", yer: Yer = SITE) {
  if (!veriVar()) return;
  const { ip, ulke } = istemci(h), y = { kurum: yer.kurum, sube: yer.sube };
  const k = { tur, iz: izle(`${ip}`, altAnahtar(`iz:${y.kurum}`)), ip: maskele(ip), ulke, hedef: temiz(hedef, 200), ajan: temiz(h.get("user-agent") ?? "", 160) };
  if (tasti(y.kurum, k.iz, tur, k.hedef)) return;
  after(() => yaz(y, k).catch((e) => console.error("siem kaydı yazılamadı:", (e as { code?: string })?.code ?? "bilinmeyen")));
}

export type Gorunum = { sakla: number; sayi: { kayit: number; adres: number; tuzak: number; acik: number }; saat: number[]; kayitlar: Kayit[]; uyarilar: Uyari[]; kurallar: Kural[]; kaynak: { tur: Tur; adet: number; son: number }[] };
export const oku = (yer: Yer, gun: number, iz = ""): Promise<Gorunum> => kurumda(yer, async (sql) => {
  await temizle(sql);
  const dilim = DILIM[gun] ?? 24, sn = (gun * 86400) / dilim, izli = iz ? sql`and iz = ${iz}` : sql``;
  const [{ sakla_gun: sakla }] = await sql`select sakla_gun from kurum`;
  const [s] = await sql`select count(*)::int kayit, count(distinct iz)::int adres, count(*) filter (where tur = 'tuzak')::int tuzak from siem_kayit where zaman > now() - make_interval(days => ${gun})`;
  const [{ acik }] = await sql`select count(*)::int acik from siem_uyari where durum <> 'Çözüldü'`;
  const saat = Array<number>(dilim).fill(0);
  for (const r of await sql`select floor(extract(epoch from now() - zaman) / ${sn})::int d, count(*)::int n from siem_kayit where zaman > now() - make_interval(days => ${gun}) group by 1`) if (r.d >= 0 && r.d < dilim) saat[dilim - 1 - r.d] = r.n;
  const kayitlar = (await sql`select * from siem_kayit where zaman > now() - make_interval(days => ${gun}) ${izli} order by zaman desc, id desc limit 300`).map(satir);
  const uyarilar = (await sql`select * from siem_uyari order by (durum = 'Çözüldü'), son desc limit 200`).map((r) => ({ id: Number(r.id), kural: r.kural, baslik: r.baslik, onem: r.onem, durum: r.durum, ilk: new Date(r.ilk).getTime(), son: new Date(r.son).getTime(), adet: r.adet, iz: r.iz, ip: r.ip, ozet: r.ozet }) as Uyari);
  const kapali = await kapaliKurallar(sql);
  const kaynak = (await sql`select tur, count(*)::int adet, max(zaman) son from siem_kayit group by tur`).filter((r) => r.tur in TUR).map((r) => ({ tur: r.tur as Tur, adet: r.adet as number, son: new Date(r.son).getTime() }));
  return { sakla, sayi: { kayit: s.kayit, adres: s.adres, tuzak: s.tuzak, acik }, saat, kayitlar, uyarilar, kurallar: KURALLAR.map((k) => ({ ...k, etkin: !kapali.has(k.kod) })), kaynak };
});
/* Uyarının başlığını döner, kurumda yoksa null */
export async function durumYaz(yer: Yer, id: number, durum: UyariDurum): Promise<string | null> {
  const ad = await kurumda(yer, async (sql) => {
  /* Aynı konuda yeni bir uyarı açılmışsa eskisi yeniden açılmaz. */
  const [u] = await sql`select baslik from siem_uyari where id = ${id}`;
  await sql`update siem_uyari u set durum = ${durum} where id = ${id} and (${durum} = 'Çözüldü' or not exists (select 1 from siem_uyari v where v.anahtar = u.anahtar and v.id <> u.id and v.durum <> 'Çözüldü'))`;
  return (u?.baslik as string) ?? null; });
  tazele(yer.kurum); return ad;
}
/* Telefon bildirimleri için açık, yüksek önemli uyarılar. Yanıt kurum ve şube başına önbellektedir,
   veritabanı yalnızca o kurumun uyarıları değişince uyanır. */
const etiket = (kurum: string) => `siem-uyari:${kurum}`;
const tazele = (kurum: string) => revalidateTag(etiket(kurum), { expire: 0 });
export const sonUyarilar = ({ kurum, sube }: Yer) => unstable_cache(() => kurumda({ kurum, sube }, async (sql) =>
  (await sql`select id, baslik, onem, son from siem_uyari where durum = 'Açık' and onem in ('Kritik', 'Yüksek') order by id desc limit 20`).map((r) => ({ id: Number(r.id), baslik: r.baslik as string, onem: r.onem as string, son: new Date(r.son).getTime() }))),
["siem-son-uyarilar", kurum, String(sube)], { tags: [etiket(kurum)], revalidate: 86400 })();
export const kuralYaz = (yer: Yer, kod: string, etkin: boolean) => kurumda(yer, async (sql) => { await sql`insert into siem_kural (kod, etkin) values (${kod}, ${etkin}) on conflict (kurum, kod) do update set etkin = excluded.etkin`; });
export async function hepsiniSil(yer: Yer) { await kurumda(yer, async (sql) => { await sql`delete from siem_kayit`; await sql`delete from siem_uyari`; }); tazele(yer.kurum); }
