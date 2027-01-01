import "server-only";
import { createHmac, scryptSync } from "node:crypto";
import postgres from "postgres";

/* Ortak veritabanı katmanı.
   Kurum verisine yalnızca kurumda() ile ulaşılır: işlem, sahibi olmayan kısıtlı role geçer ve satır güvenliği
   o kurumun (ve şubenin) dışındaki satırları veritabanında gizler. Sorguda süzgeç unutulsa bile başka kurum görünmez.
   sistem() satır güvenliğine takılmaz; yalnızca giriş, oturum ve kurum açma gibi kurumdan önceki işlerde kullanılır. */
export type Sql = postgres.Sql; export type Islem = postgres.TransactionSql;
export const PLATFORM = "alldata";
const adres = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

let ana: { kaynak: string; deger: Buffer } | undefined;
/* Kalıcı sunucu anahtarı. Panel parolası değişince kurumların iki adımlı doğrulaması bozulmasın diye ondan bağımsızdır. */
export function anaAnahtar(): Buffer | null {
  const s = process.env.AUTH_SECRET ?? "", p = `${process.env.PANEL_KULLANICI ?? ""}\0${process.env.PANEL_SIFRE ?? ""}`;
  const kaynak = s.length >= 32 ? s : p.length >= 16 ? p : "";
  if (!kaynak) return null;
  if (ana?.kaynak !== kaynak) ana = { kaynak, deger: scryptSync(kaynak, "alldata-ana-v1", 32) };
  return ana.deger;
}
export const imza = (v: string) => createHmac("sha256", anaAnahtar()!).update(v).digest();
export const altAnahtar = (ad: string) => imza(`alt-anahtar:${ad}`);
export const veriVar = () => adres() !== "" && anaAnahtar() !== null;

let bag: { url: string; sql: Sql; hazir?: Promise<void> } | undefined;
export async function sistem(): Promise<Sql> {
  const ham = adres();
  if (!ham) throw Object.assign(new Error("veritabanı yok"), { code: "YOK" });
  if (bag?.url !== ham) {
    const u = new URL(ham), yerel = ["localhost", "127.0.0.1"].includes(u.hostname);
    u.searchParams.delete("sslmode"); u.searchParams.delete("channel_binding");
    bag = { url: ham, sql: postgres(u.toString(), { ssl: yerel ? false : "verify-full", prepare: false, max: 3, idle_timeout: 20, connect_timeout: 10, onnotice: () => {} }) };
  }
  const b = bag!;
  b.hazir ??= kur(b.sql).catch((e) => { b.hazir = undefined; throw e; });
  await b.hazir;
  return b.sql;
}
export async function kurumda<T>(k: { kurum: string; sube: number | null }, f: (t: Islem) => Promise<T>): Promise<T> {
  if (!k.kurum) throw new Error("kurum yok");
  const sql = await sistem();
  return sql.begin(async (t) => {
    await t`select set_config('role', 'alldata_uygulama', true), set_config('app.kurum', ${k.kurum}, true), set_config('app.sube', ${k.sube === null ? "" : String(k.sube)}, true)`;
    return f(t);
  }) as Promise<T>;
}

/* ---- Şema. Her sürüm bir kez, sırayla ve tek işlemde çalışır. ---- */
const SURUM = 2;
async function kur(sql: Sql) {
  await sql.begin(async (t) => {
    await t`select pg_advisory_xact_lock(71012027)`;
    await t`create table if not exists sema (surum int primary key)`;
    const [{ s }] = await t`select coalesce(max(surum), 0)::int s from sema`;
    if (s < 1) await t.unsafe(SEMA1);
    if (s < 2) await t.unsafe("alter table kurum add column sakla_gun int not null default 30 check (sakla_gun in (30, 180, 730)), add column silinecek timestamptz");
    if (s < SURUM) await t`insert into sema values (${SURUM})`;
  });
}
const SUZ = "kurum = current_setting('app.kurum', true)", SUBE = "(coalesce(current_setting('app.sube', true), '') = '' or sube::text = current_setting('app.sube', true))";
const KURUM_VARSAYILAN = "default nullif(current_setting('app.kurum', true), '')";
const SEMA1 = `
do $$ begin if not exists (select 1 from pg_roles where rolname = 'alldata_uygulama') then create role alldata_uygulama nologin; end if; end $$;
grant alldata_uygulama to current_user;

create table kurum (id text primary key, ad text not null, tur text not null check (tur in ('platform', 'bayi', 'musteri')), ust text references kurum, durum text not null default 'Etkin' check (durum in ('Etkin', 'Askıda')), mfa_zorunlu boolean not null default true, olustu timestamptz not null default now());
insert into kurum (id, ad, tur, mfa_zorunlu) values ('${PLATFORM}', 'AllData', 'platform', false);
create table sube (id bigint generated always as identity primary key, kurum text not null ${KURUM_VARSAYILAN} references kurum, ad text not null, unique (kurum, ad), unique (kurum, id));
create table kullanici (id bigint generated always as identity primary key, kurum text not null ${KURUM_VARSAYILAN} references kurum, sube bigint, ad text not null, giris text not null unique, rol text not null check (rol in ('yonetici', 'operator', 'izleyen')), kurucu boolean not null default false,
  parola text, totp text, totp_yeni text, totp_son bigint not null default 0, kurtarma text[] not null default '{}', durum text not null default 'Davetli' check (durum in ('Davetli', 'Etkin', 'Kapalı')), env_iz text, olustu timestamptz not null default now(), son_giris timestamptz, foreign key (kurum, sube) references sube (kurum, id));
create index on kullanici (kurum);
create table davet (hash text primary key, kullanici bigint not null references kullanici on delete cascade, biter timestamptz not null);
create table destek (id bigint generated always as identity primary key, kurum text not null references kurum, isteyen text not null, isteyen_id bigint not null references kullanici on delete cascade, neden text not null, saat int not null check (saat between 1 and 24), durum text not null default 'Bekliyor' check (durum in ('Bekliyor', 'Onaylandı', 'Reddedildi', 'Kapandı')), karar_veren text, olustu timestamptz not null default now(), biter timestamptz);
create table oturum (id bigint generated always as identity primary key, hash text not null unique, kullanici bigint not null references kullanici on delete cascade, tur text not null check (tur in ('web', 'android')), cihaz text not null, ip text not null, ulke text not null, olustu timestamptz not null default now(), son timestamptz not null default now(), biter timestamptz not null, destek bigint references destek on delete set null);
create index on oturum (kullanici);
create table denetim (id bigint generated always as identity primary key, kurum text not null ${KURUM_VARSAYILAN} references kurum, sube bigint, kisi text not null, islem text not null, hedef text not null default '', ip text not null default '', zaman timestamptz not null default now());
create index on denetim (kurum, zaman desc);
create table giris_deneme (anahtar text not null, zaman timestamptz not null default now());
create index on giris_deneme (anahtar, zaman);

create table if not exists siem_kayit (id bigint generated always as identity primary key, zaman timestamptz not null default now(), tur text not null, iz text not null, ip text not null, ulke text not null, hedef text not null, ajan text not null);
create table if not exists siem_uyari (id bigint generated always as identity primary key, kural text not null, anahtar text not null, baslik text not null, onem text not null, durum text not null default 'Açık', ilk timestamptz not null default now(), son timestamptz not null default now(), adet int not null, iz text not null, ip text not null, ozet text not null);
create table if not exists siem_kural (kod text not null, etkin boolean not null);
alter table siem_kayit add column kurum text not null default '${PLATFORM}' references kurum, add column sube bigint;
alter table siem_uyari add column kurum text not null default '${PLATFORM}' references kurum, add column sube bigint;
alter table siem_kural add column kurum text not null default '${PLATFORM}' references kurum;
alter table siem_kayit alter column kurum set ${KURUM_VARSAYILAN}; alter table siem_uyari alter column kurum set ${KURUM_VARSAYILAN}; alter table siem_kural alter column kurum set ${KURUM_VARSAYILAN};
alter table siem_kural drop constraint if exists siem_kural_pkey; alter table siem_kural add primary key (kurum, kod);
drop index if exists siem_kayit_zaman, siem_kayit_iz, siem_uyari_acik;
create index siem_kayit_zaman on siem_kayit (kurum, zaman desc); create index siem_kayit_iz on siem_kayit (kurum, iz, zaman desc);
create unique index siem_uyari_acik on siem_uyari (kurum, anahtar) where durum <> 'Çözüldü';

${["sube", "destek", "siem_kural"].map((x) => `alter table ${x} enable row level security; create policy kurum on ${x} to alldata_uygulama using (${SUZ}) with check (${SUZ});`).join("\n")}
${["kullanici", "denetim", "siem_kayit", "siem_uyari"].map((x) => `alter table ${x} enable row level security; create policy kurum on ${x} to alldata_uygulama using (${SUZ} and ${SUBE}) with check (${SUZ} and ${SUBE});`).join("\n")}
alter table kurum enable row level security; create policy kurum on kurum to alldata_uygulama using (id = current_setting('app.kurum', true));
alter table oturum enable row level security; alter table davet enable row level security; alter table giris_deneme enable row level security; alter table sema enable row level security;

grant select, insert, update, delete on siem_kayit, siem_uyari, siem_kural to alldata_uygulama;
grant select, insert on denetim to alldata_uygulama;
grant select, insert, delete on sube to alldata_uygulama;
grant select, update (mfa_zorunlu) on kurum to alldata_uygulama;
grant select, update (durum, karar_veren, biter) on destek to alldata_uygulama;
grant select (id, kurum, sube, ad, giris, rol, kurucu, durum, olustu, son_giris), insert (kurum, sube, ad, giris, rol), update (sube, ad, rol, durum), delete on kullanici to alldata_uygulama;
`;
