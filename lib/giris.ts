import "server-only";
import { timingSafeEqual } from "node:crypto";
import { kurucuAdi, kurucuBilgisi, kurucuIzi } from "./oturum";
import { oturumlariTazele, oturumAc } from "./kurum/kimlik";
import { coz, kodAdimi, kurtarmaSade, parolaDogru, parolaOzeti } from "./kurum/parola";
import { altAnahtar, imza, PLATFORM, sistem, type Sql } from "./kurum/veri";
import { istemci, izle } from "./siem/adres";
import { kaydet } from "./siem/depo";

/* Web paneli ve Android uygulamasının ortak girişi.
   1. adım parola, 2. adım doğrulama kodu. Adımlar arasında 5 dakikalık imzalı bir ara belge taşınır. */
export type GirisSonucu = { hata: string } | { kod: true; ara: string } | { jeton: string };
const YANLIS = "Kullanıcı adı veya parola hatalı.", COK = "Çok fazla hatalı deneme yapıldı. 15 dakika sonra yeniden deneyin.";
export const sadeGiris = (s: string) => s.trim().toLowerCase().slice(0, 200);

const doldu = async (sql: Sql, l: [string, number][]) => {
  const r = await sql`select anahtar, count(*)::int n from giris_deneme where anahtar in ${sql(l.map((x) => x[0]))} and zaman > now() - interval '15 minutes' group by 1`;
  return l.some(([a, n]) => (r.find((x) => x.anahtar === a)?.n ?? 0) >= n);
};
const isaretle = async (sql: Sql, l: string[]) => { await sql`insert into giris_deneme ${sql(l.map((anahtar) => ({ anahtar })))}`; if (Math.random() < 0.05) await sql`delete from giris_deneme where zaman < now() - interval '1 day'`; };

/* Veritabanı boşken ilk girişte kurucuyu açar. Ortam değişkeni sonradan değiştirilirse kurucunun parolasını ve doğrulamasını sıfırlar. */
async function kurucuyuHazirla(sql: Sql, sifre: string) {
  const iz = kurucuIzi()!, ad = kurucuAdi(), [v] = await sql`select id, env_iz, kurucu from kullanici where giris = ${ad}`;
  if (v && (!v.kurucu || v.env_iz === iz)) return;
  const p = await parolaOzeti(sifre);
  if (!v) { await sql`insert into kullanici (kurum, ad, giris, rol, kurucu, parola, durum, env_iz) values (${PLATFORM}, ${process.env.PANEL_KULLANICI!.trim()}, ${ad}, 'yonetici', true, ${p}, 'Etkin', ${iz}) on conflict (giris) do nothing`; return; }
  await sql.begin(async (t) => {
    await t`update kullanici set parola = ${p}, totp = null, totp_yeni = null, kurtarma = '{}', durum = 'Etkin', env_iz = ${iz} where id = ${v.id}`;
    await t`delete from oturum where kullanici = ${v.id}`;
    await t`insert into denetim (kurum, kisi, islem) values (${PLATFORM}, 'Sunucu ayarı', 'Kurucu parolası sunucu ayarından sıfırlandı')`;
  });
  oturumlariTazele();
}

export async function girisDene(h: Headers, ad: string, sifre: string, tur: "web" | "android"): Promise<GirisSonucu> {
  const giris = sadeGiris(ad), { ip } = istemci(h), iz = izle(ip, altAnahtar("iz")), nereden = tur === "android" ? "Android uygulaması" : "";
  const sql = await sistem(), ikili = `giris:${iz}:${giris}`, hesap = `hesap:${giris}`, adres = `adres:${iz}`;
  const [once] = await sql`select kurum, sube from kullanici where giris = ${giris}`;
  const yer = once ? { kurum: once.kurum as string, sube: once.sube === null ? null : Number(once.sube) } : { kurum: PLATFORM, sube: null };
  if (await doldu(sql, [[ikili, 5], [adres, 20], [hesap, 40]])) { kaydet("giris_kilit", h, nereden, yer); return { hata: COK }; }
  if (kurucuBilgisi(ad, sifre)) await kurucuyuHazirla(sql, sifre);
  const [k] = await sql`select k.id, k.parola, k.totp is not null mfa, k.durum, k.kurucu and k.env_iz is distinct from ${kurucuIzi()} eskidi, u.durum kurum_durum, u.mfa_zorunlu from kullanici k join kurum u on u.id = k.kurum where k.giris = ${giris}`;
  /* Sunucu ayarındaki parola değiştirildiyse kurucunun eski parolası hemen geçersizdir. */
  if (!(await parolaDogru(sifre, k && !(k.eskidi && kurucuIzi()) ? k.parola : null))) { await isaretle(sql, [ikili, hesap, adres]); kaydet("giris_hata", h, nereden, yer); return { hata: YANLIS }; }
  if (k.durum !== "Etkin") return { hata: "Bu hesap kapalı. Kurumunuzun yöneticisine başvurun." };
  if (k.kurum_durum !== "Etkin") return { hata: "Kurumunuzun hizmeti askıda. AllData ile görüşün." };
  const id = Number(k.id);
  if (k.mfa) { const son = Math.floor(Date.now() / 1000) + 300; return { kod: true, ara: `${id}.${son}.${imza(`ara:${id}:${son}:${k.parola}`).toString("base64url")}` }; }
  if (tur === "android" && k.mfa_zorunlu) return { hata: "Önce web panelinden girip iki adımlı doğrulamayı kurun." };
  await sql`delete from giris_deneme where anahtar = ${ikili}`;
  kaydet("giris_ok", h, nereden, yer);
  return { jeton: await oturumAc(id, h, tur) };
}

export async function kodDene(h: Headers, ara: string, girilen: string, tur: "web" | "android"): Promise<GirisSonucu> {
  const m = /^(\d{1,15})\.(\d{10})\.([\w-]{43})$/.exec(ara), bitti = { hata: "Giriş süresi doldu. Baştan başlayın." };
  if (!m || Number(m[2]) < Date.now() / 1000) return bitti;
  const sql = await sistem(), id = Number(m[1]), nereden = tur === "android" ? "Android uygulaması" : "";
  const [k] = await sql`select k.parola, k.totp, k.kurtarma, k.kurum, k.sube from kullanici k join kurum u on u.id = k.kurum where k.id = ${id} and k.durum = 'Etkin' and u.durum = 'Etkin'`;
  if (!k?.totp || !timingSafeEqual(Buffer.from(m[3], "base64url"), imza(`ara:${id}:${m[2]}:${k.parola}`))) return bitti;
  const yer = { kurum: k.kurum as string, sube: k.sube === null ? null : Number(k.sube) };
  if (await doldu(sql, [[`kod:${id}`, 5]])) { kaydet("giris_kilit", h, nereden, yer); return { hata: COK }; }
  let tamam = false; const g = girilen.replace(/\s/g, "");
  const adim = kodAdimi(coz(altAnahtar("totp"), k.totp), g);
  if (adim !== null) tamam = (await sql`update kullanici set totp_son = ${adim} where id = ${id} and totp_son < ${adim} returning id`).length === 1;
  else if (kurtarmaSade(g).length === 10) { const z = kurtarmaOzeti(id, g); tamam = (await sql`update kullanici set kurtarma = array_remove(kurtarma, ${z}) where id = ${id} and ${z} = any(kurtarma) returning id`).length === 1; }
  if (!tamam) { await isaretle(sql, [`kod:${id}`]); kaydet("giris_hata", h, nereden, yer); return { hata: "Kod hatalı ya da süresi geçmiş. Yeni kodu yazın." }; }
  await sql`delete from giris_deneme where anahtar = ${`kod:${id}`}`;
  kaydet("giris_ok", h, nereden, yer);
  return { jeton: await oturumAc(id, h, tur) };
}
export const kurtarmaOzeti = (id: number, s: string) => imza(`kurtarma:${id}:${kurtarmaSade(s)}`).toString("hex");
