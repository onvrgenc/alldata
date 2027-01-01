import "server-only";
import postgres from "postgres";
import { after } from "next/server";
import { panelAnahtari } from "../oturum";
import { istemci, izle, maskele, temiz } from "./adres";
import { degerlendir, KAPALI_BASLAYAN, KURALLAR, SENARYO, senaryoAni, type Oneri } from "./kural";
import { TUR, type Kayit, type Kural, type Tur, type Uyari, type UyariDurum } from "./tur";

/* AD SIEM deposu. Bağlantı adresi yalnızca ortam değişkenindedir. Yoksa kayıt tutulmaz, site aynen çalışır. */
export const SAKLA_GUN = 30, EN_COK = 200_000;
let bag: { url: string; sql: postgres.Sql; hazir?: Promise<void> } | undefined;
const adres = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const depoVar = () => adres() !== "" && panelAnahtari() !== null;

function baglan() {
  const ham = adres();
  if (bag?.url !== ham) {
    const u = new URL(ham), yerel = ["localhost", "127.0.0.1"].includes(u.hostname);
    u.searchParams.delete("sslmode"); u.searchParams.delete("channel_binding");
    bag = { url: ham, sql: postgres(u.toString(), { ssl: yerel ? false : "verify-full", prepare: false, max: 2, idle_timeout: 20, connect_timeout: 10, onnotice: () => {} }) };
  }
  return bag!;
}
async function kur(sql: postgres.Sql) {
  await sql.begin(async (t) => {
    await t`select pg_advisory_xact_lock(71012027)`;
    await t`create table if not exists siem_kayit (id bigint generated always as identity primary key, zaman timestamptz not null default now(), tur text not null, iz text not null, ip text not null, ulke text not null, hedef text not null, ajan text not null)`;
    await t`create index if not exists siem_kayit_zaman on siem_kayit (zaman desc)`;
    await t`create index if not exists siem_kayit_iz on siem_kayit (iz, zaman desc)`;
    await t`create table if not exists siem_uyari (id bigint generated always as identity primary key, kural text not null, anahtar text not null, baslik text not null, onem text not null, durum text not null default 'Açık', ilk timestamptz not null default now(), son timestamptz not null default now(), adet int not null, iz text not null, ip text not null, ozet text not null)`;
    await t`create unique index if not exists siem_uyari_acik on siem_uyari (anahtar) where durum <> 'Çözüldü'`;
    await t`create table if not exists siem_kural (kod text primary key, etkin boolean not null)`;
  });
}
async function depo() {
  const b = baglan();
  b.hazir ??= kur(b.sql).catch((e) => { b.hazir = undefined; throw e; });
  await b.hazir;
  return b.sql;
}

const satir = (r: postgres.Row): Kayit => ({ id: Number(r.id), zaman: new Date(r.zaman).getTime(), tur: r.tur, iz: r.iz, ip: r.ip, ulke: r.ulke, hedef: r.hedef, ajan: r.ajan });
async function kapaliKurallar(sql: postgres.Sql) {
  const d = new Map((await sql`select kod, etkin from siem_kural`).map((r) => [r.kod as string, r.etkin as boolean]));
  return new Set(KURALLAR.filter((k) => !(d.get(k.kod) ?? !KAPALI_BASLAYAN.includes(k.kod))).map((k) => k.kod));
}

/* Taşkın sırasında veritabanını korur. Sunucu örneği başına çalışır. */
const yakin = new Map<string, number[]>(); let toplam: number[] = [];
function tasti(iz: string, tur: Tur, hedef: string) {
  const s = Date.now(), al = (a: string, sure: number, n: number) => { const l = (yakin.get(a) ?? []).filter((t) => s - t < sure); if (l.length >= n) return true; l.push(s); yakin.set(a, l); return false; };
  if (yakin.size > 5000) yakin.clear();
  toplam = toplam.filter((t) => s - t < 60e3);
  if (tur === "tuzak" && al(`${iz}|${hedef}`, 10 * 60e3, 1)) return true;
  if (toplam.length >= 120 || al(iz, 5 * 60e3, 60)) return true;
  toplam.push(s); return false;
}

async function yaz(k: Omit<Kayit, "id" | "zaman">) {
  const sql = await depo();
  const yeni = satir((await sql`insert into siem_kayit ${sql(k, "tur", "iz", "ip", "ulke", "hedef", "ajan")} returning *`)[0]);
  const gecmis = (await sql`
    (select * from siem_kayit where iz = ${k.iz} and zaman > now() - interval '24 hours' order by zaman desc limit 400)
    union (select * from siem_kayit where tur in ('giris_hata','giris_kilit') and iz not like 'deneme:%' and zaman > now() - interval '30 minutes' order by zaman desc limit 400)
    union (select * from siem_kayit where tur = 'giris_ok' and iz not like 'deneme:%' and zaman > now() - interval '30 days' order by zaman desc limit 400)`).map(satir);
  for (const o of degerlendir(yeni, gecmis, await kapaliKurallar(sql))) await uyar(sql, o);
  if (Math.random() < 0.02) await temizle(sql);
}
const uyar = (sql: postgres.Sql, o: Oneri) => sql`insert into siem_uyari ${sql(o, "kural", "anahtar", "baslik", "onem", "adet", "iz", "ip", "ozet")}
  on conflict (anahtar) where durum <> 'Çözüldü' do update set adet = greatest(siem_uyari.adet, excluded.adet), son = now(), ozet = excluded.ozet`;

/* Kural denemesi. Örnek olaylar gerçek tablolara yazılır, geri okunur ve aynı kural motorundan geçer.
   İzleri "deneme:" ile başlar: gerçek değerlendirmeye ve sayılara girmez, tek düğmeyle silinir. */
export async function denemeSil() {
  const sql = await depo();
  await sql`delete from siem_kayit where iz like 'deneme:%'`; await sql`delete from siem_uyari where anahtar like 'deneme:%'`;
}
export async function kurallariDene(): Promise<{ kod: string; ad: string; oldu: boolean }[]> {
  const sql = await depo(); await denemeSil();
  const sonuc = [];
  for (const k of KURALLAR) {
    const an = senaryoAni(k.kod, Date.now()), on = `deneme:${k.kod}:`;
    const l = SENARYO[k.kod].map(([tur, once, a, ulke = "TR", hedef = ""]) => ({ zaman: new Date(an - once * 60e3), tur, iz: on + a, ip: "192.0.2.x", ulke, hedef, ajan: "Kural denemesi" }));
    await sql`insert into siem_kayit ${sql(l, "zaman", "tur", "iz", "ip", "ulke", "hedef", "ajan")}`;
    const g = (await sql`select * from siem_kayit where iz like ${`${on}%`} order by zaman, id`).map(satir);
    const o = degerlendir(g.at(-1)!, g.slice(0, -1), new Set()).find((x) => x.kural === k.kod);
    if (o) await uyar(sql, { ...o, anahtar: `deneme:${o.anahtar}`, iz: o.iz || `${on}a` });
    sonuc.push({ kod: k.kod, ad: k.ad, oldu: o !== undefined });
  }
  return sonuc;
}
async function temizle(sql: postgres.Sql) {
  await sql`delete from siem_kayit where zaman < now() - make_interval(days => ${SAKLA_GUN})`;
  await sql`delete from siem_kayit where id < (select id from siem_kayit order by id desc offset ${EN_COK} limit 1)`;
  await sql`delete from siem_uyari where son < now() - make_interval(days => ${SAKLA_GUN})`;
}

/* Yanıt gönderildikten sonra yazar. Veritabanı çökse bile sayfa ve giriş etkilenmez. */
export function kaydet(tur: Tur, h: Headers, hedef = "") {
  const a = panelAnahtari();
  if (!a || !depoVar()) return;
  const { ip, ulke } = istemci(h), k = { tur, iz: izle(ip, a), ip: maskele(ip), ulke, hedef: temiz(hedef, 200), ajan: temiz(h.get("user-agent") ?? "", 160) };
  if (tasti(k.iz, tur, k.hedef)) return;
  after(() => yaz(k).catch((e) => console.error("siem kaydı yazılamadı:", (e as { code?: string })?.code ?? "bilinmeyen")));
}

export type Gorunum = { sayi: { kayit: number; adres: number; tuzak: number; acik: number }; saat: number[]; kayitlar: Kayit[]; uyarilar: Uyari[]; kurallar: Kural[]; kaynak: { tur: Tur; adet: number; son: number }[] };
export async function oku(gun: number, iz = ""): Promise<Gorunum> {
  const sql = await depo(); await temizle(sql);
  const dilim = gun === 1 ? 24 : gun, sn = gun === 1 ? 3600 : 86400, izli = iz ? sql`and iz = ${iz}` : sql``;
  const [s] = await sql`select count(*)::int kayit, count(distinct iz)::int adres, count(*) filter (where tur = 'tuzak')::int tuzak from siem_kayit where iz not like 'deneme:%' and zaman > now() - make_interval(days => ${gun})`;
  const [{ acik }] = await sql`select count(*)::int acik from siem_uyari where durum <> 'Çözüldü' and anahtar not like 'deneme:%'`;
  const saat = Array<number>(dilim).fill(0);
  for (const r of await sql`select floor(extract(epoch from now() - zaman) / ${sn})::int d, count(*)::int n from siem_kayit where iz not like 'deneme:%' and zaman > now() - make_interval(days => ${gun}) group by 1`) if (r.d >= 0 && r.d < dilim) saat[dilim - 1 - r.d] = r.n;
  const kayitlar = (await sql`select * from siem_kayit where zaman > now() - make_interval(days => ${gun}) ${izli} order by zaman desc, id desc limit 300`).map(satir);
  const uyarilar = (await sql`select * from siem_uyari order by (durum = 'Çözüldü'), son desc limit 200`).map((r) => ({ id: Number(r.id), kural: r.kural, baslik: r.baslik, onem: r.onem, durum: r.durum, ilk: new Date(r.ilk).getTime(), son: new Date(r.son).getTime(), adet: r.adet, iz: r.iz, ip: r.ip, ozet: r.ozet }) as Uyari);
  const kapali = await kapaliKurallar(sql);
  const kaynak = (await sql`select tur, count(*)::int adet, max(zaman) son from siem_kayit where iz not like 'deneme:%' group by tur`).filter((r) => r.tur in TUR).map((r) => ({ tur: r.tur as Tur, adet: r.adet as number, son: new Date(r.son).getTime() }));
  return { sayi: { kayit: s.kayit, adres: s.adres, tuzak: s.tuzak, acik }, saat, kayitlar, uyarilar, kurallar: KURALLAR.map((k) => ({ ...k, etkin: !kapali.has(k.kod) })), kaynak };
}
export async function durumYaz(id: number, durum: UyariDurum) {
  const sql = await depo();
  /* Aynı konuda yeni bir uyarı açılmışsa eskisi yeniden açılmaz. */
  await sql`update siem_uyari u set durum = ${durum} where id = ${id} and (${durum} = 'Çözüldü' or not exists (select 1 from siem_uyari v where v.anahtar = u.anahtar and v.id <> u.id and v.durum <> 'Çözüldü'))`;
}
export async function kuralYaz(kod: string, etkin: boolean) {
  const sql = await depo();
  await sql`insert into siem_kural (kod, etkin) values (${kod}, ${etkin}) on conflict (kod) do update set etkin = excluded.etkin`;
}
export async function hepsiniSil() { const sql = await depo(); await sql`truncate siem_kayit, siem_uyari`; }
