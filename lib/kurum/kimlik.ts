import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { istemci, maskele, temiz } from "../siem/adres";
import { imza, PLATFORM, sistem, veriVar } from "./veri";
import type { Kim, Rol } from "./yetki";

export type Kimlik = Kim & { id: number; oturum: number; ad: string; giris: string; kurum: string; kurumAd: string; subeAd: string; kurucu: boolean; platform: boolean; mfaGerek: boolean; mfa: boolean; biter: number; destekBekliyor: boolean; silinecek: number | null };
const CEREZ = "__Host-yonetim", SAAT = 3600;
const OMUR = { web: 8 * SAAT, android: 30 * 24 * SAAT };
export const ozet = (s: string) => createHash("sha256").update(s).digest("hex");

/* Uygulamanın 15 dakikada bir yaptığı yoklama veritabanını uyandırmasın diye yalnızca orada önbellek kullanılır.
   Hesap, yetki, oturum ya da kurum değişince bütün sunucularda birden boşalır. */
const ETIKET = "oturumlar";
export const oturumlariTazele = () => revalidateTag(ETIKET, { expire: 0 });

async function bul(jeton: string, tur: "web" | "android"): Promise<Kimlik | null> {
  if (!/^[\w-]{43}$/.test(jeton) || !veriVar()) return null;
  const h = ozet(jeton);
  const sql = await sistem();
  const [r] = await sql`select o.id oturum, o.son, o.biter, k.id, k.ad, k.giris, k.rol, k.sube, k.kurucu, k.kurum, k.totp is not null mfa, u.ad kurum_ad, u.mfa_zorunlu, u.silinecek, s.ad sube_ad, exists (select 1 from destek x where x.kurum = k.kurum and x.durum = 'Bekliyor') istek, d.kurum d_kurum, du.ad d_ad
    from oturum o join kullanici k on k.id = o.kullanici join kurum u on u.id = k.kurum left join sube s on s.id = k.sube
    left join destek d on d.id = o.destek and d.durum = 'Onaylandı' and d.biter > now() and k.kurucu left join kurum du on du.id = d.kurum
    where o.hash = ${h} and o.tur = ${tur} and o.biter > now() and k.durum = 'Etkin' and u.durum = 'Etkin'`;
  if (!r) return null;
  if (Date.now() - new Date(r.son).getTime() > 5 * 60e3) await sql`update oturum set son = now() where id = ${r.oturum}`;
  const destekte = r.d_kurum !== null;
  const k: Kimlik = { id: Number(r.id), oturum: Number(r.oturum), ad: r.ad, giris: r.giris, rol: destekte ? "operator" : (r.rol as Rol), sube: destekte || r.sube === null ? null : Number(r.sube), subeAd: destekte ? "" : (r.sube_ad ?? ""), kurum: r.d_kurum ?? r.kurum, kurumAd: r.d_ad ?? r.kurum_ad, kurucu: r.kurucu, platform: (r.d_kurum ?? r.kurum) === PLATFORM, mfa: r.mfa, mfaGerek: r.mfa_zorunlu && !r.mfa, destekte, biter: new Date(r.biter).getTime(), destekBekliyor: r.istek && !destekte && r.rol === "yonetici" && r.sube === null, silinecek: r.silinecek && !destekte ? new Date(r.silinecek).getTime() : null };
  return k;
}
export async function kimlik(): Promise<Kimlik | null> { const c = (await cookies()).get(CEREZ)?.value; return c ? bul(c, "web") : null; }
const jetonu = (h: Headers) => /^Bearer ([\w-]{43})$/.exec(h.get("authorization") ?? "")?.[1];
export async function uygulamaKimligi(h: Headers, onbellek = false): Promise<Kimlik | null> {
  const j = jetonu(h);
  if (!j) return null;
  if (!onbellek) return bul(j, "android");
  try {
    /* Geçersiz oturum hata fırlatır, böylece önbelleğe girmez. */
    const k = await unstable_cache(async () => { const x = await bul(j, "android"); if (!x) throw new Error("oturum yok"); return x; }, ["oturum", ozet(j)], { tags: [ETIKET], revalidate: 86400 })();
    return k.biter > Date.now() ? k : null;
  } catch (e) { if ((e as Error).message === "oturum yok") return null; throw e; }
}

export async function uygulamaCikisi(h: Headers) { const j = jetonu(h); if (j) { const sql = await sistem(); await sql`delete from oturum where hash = ${ozet(j)} and tur = 'android'`; oturumlariTazele(); } }

export async function oturumAc(id: number, h: Headers, tur: "web" | "android"): Promise<string> {
  const sql = await sistem(), jeton = randomBytes(32).toString("base64url"), { ip, ulke } = istemci(h);
  await sql`delete from oturum where biter < now()`;
  await sql`insert into oturum (hash, kullanici, tur, cihaz, ip, ulke, biter) values (${ozet(jeton)}, ${id}, ${tur}, ${cihazAdi(h.get("user-agent") ?? "", h.get("x-cihaz") ?? "")}, ${maskele(ip)}, ${ulke}, now() + make_interval(secs => ${OMUR[tur]}))`;
  await sql`update kullanici set son_giris = now() where id = ${id}`;
  if (tur === "web") (await cookies()).set(CEREZ, jeton, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: OMUR.web });
  return jeton;
}
export async function oturumBitir(k: Kimlik | null) {
  (await cookies()).set(CEREZ, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  /* (await sistem())`...` yazımını derleyici bozuyor, bağlantı önce değişkene alınır. */
  if (k) { const sql = await sistem(); await sql`delete from oturum where id = ${k.oturum}`; oturumlariTazele(); }
}
function cihazAdi(ua: string, ad: string) {
  if (ua.startsWith("ADCenter-Android")) return temiz(ad, 60) || "Android telefon";
  const t = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Tarayıcı";
  const s = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "bilinmeyen sistem";
  return `${t}, ${s}`;
}

/* Alan adına ve kuruma özel tarama onay kodu: bir kurumun DNS kaydı başka kuruma tarama hakkı vermez. */
export const kurumOnayKodu = (kurum: string, kok: string) => (veriVar() ? `alldata-dogrulama=${imza(`alan-onayi:${kurum}:${kok}`).toString("hex").slice(0, 40)}` : null);
