import "server-only";
import { randomBytes } from "node:crypto";
import qrcode from "qrcode-generator";
import { kurtarmaOzeti, sadeGiris } from "../giris";
import { ret } from "../istek";
import { temiz } from "../siem/adres";
import { denetimSatiri, denetle } from "./denetim";
import { oturumlariTazele, ozet, type Kimlik } from "./kimlik";
import { coz, kilitle, kodAdimi, parolaDogru, parolaOzeti, parolaSorunu, yeniGizli, yeniKurtarma } from "./parola";
import { altAnahtar, kurumda, PLATFORM, sistem } from "./veri";
import { izinli, rolMu, ROLLER } from "./yetki";

class Sorun extends Error { constructor(m: string, readonly durum = 400) { super(m); } }
type Govde = Record<string, unknown>;
const ms = (x: unknown) => (x ? new Date(x as string).getTime() : null);
const metin = (g: Govde, a: string, enAz: number, enCok: number, ad: string) => { const s = temiz(typeof g[a] === "string" ? (g[a] as string) : "", enCok); if (s.length < enAz) throw new Sorun(`${ad} alanını doldurun.`); return s; };
const no = (g: Govde, a = "id") => { if (!Number.isSafeInteger(g[a]) || (g[a] as number) < 1) throw new Sorun("Geçersiz kayıt"); return g[a] as number; };
const eposta = (g: Govde) => { const s = sadeGiris(typeof g.giris === "string" ? g.giris : ""); if (!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(s)) throw new Sorun("Geçerli bir e-posta adresi yazın."); return s; };

/* Tek kullanımlık davet. Veritabanında yalnızca özeti durur, bağlantı bir kez gösterilir. */
const DAVET_SAAT = 72;
async function davetAc(id: number) {
  const sql = await sistem(), j = randomBytes(32).toString("base64url");
  await sql.begin(async (t) => { await t`delete from davet where kullanici = ${id} or biter < now()`; await t`insert into davet values (${ozet(j)}, ${id}, now() + make_interval(hours => ${DAVET_SAAT}))`; });
  return `/davet#${j}`;
}
const cakisma = (e: unknown): never => { if ((e as { code?: string })?.code === "23505") throw new Sorun("Bu e-posta adresi ya da ad zaten kullanılıyor."); throw e; };

type Is = (k: Kimlik, g: Govde, h: Headers) => Promise<object | void>;
/* ---- Kendi hesabı: her rol yapabilir, yalnızca kendi satırına dokunur ---- */
const HESAP: Record<string, Is> = {
  "hesap-oku": async (k) => {
    const sql = await sistem(), [u] = await sql`select cardinality(kurtarma) n from kullanici where id = ${k.id}`;
    const o = await sql`select id, tur, cihaz, ip, ulke, olustu, son from oturum where kullanici = ${k.id} and biter > now() order by son desc`;
    return { giris: k.giris, rol: ROLLER[k.rol], mfa: k.mfa, kurtarma: u?.n ?? 0, oturumlar: o.map((r) => ({ id: Number(r.id), tur: r.tur, cihaz: r.cihaz, ip: r.ip, ulke: r.ulke, olustu: ms(r.olustu), son: ms(r.son), bu: Number(r.id) === k.oturum })) };
  },
  parola: async (k, g, h) => {
    const sql = await sistem(), [u] = await sql`select parola from kullanici where id = ${k.id}`;
    await sinirla(`parola:${k.id}`);
    if (!(await parolaDogru(typeof g.eski === "string" ? g.eski : "", u?.parola ?? null))) throw new Sorun("Şimdiki parola hatalı.");
    const y = typeof g.yeni === "string" ? g.yeni : "", s = parolaSorunu(y, k.giris);
    if (s) throw new Sorun(s);
    await sql`update kullanici set parola = ${await parolaOzeti(y)} where id = ${k.id}`;
    await sql`delete from oturum where kullanici = ${k.id} and id <> ${k.oturum}`; oturumlariTazele();
    await denetle(k, h, "Parola değiştirildi");
  },
  "mfa-basla": async (k) => {
    const sql = await sistem(), z = yeniGizli();
    await sql`update kullanici set totp_yeni = ${kilitle(altAnahtar("totp"), z)} where id = ${k.id}`;
    const adres = `otpauth://totp/${encodeURIComponent(`AllData:${k.giris}`)}?secret=${z}&issuer=AllData`, q = qrcode(0, "M"); q.addData(adres); q.make();
    const n = q.getModuleCount(); let d = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { gizli: z, adres, kare: { n, d } };
  },
  "mfa-onayla": async (k, g, h) => {
    const sql = await sistem(), [u] = await sql`select totp_yeni from kullanici where id = ${k.id}`;
    await sinirla(`mfa:${k.id}`);
    const a = u?.totp_yeni ? kodAdimi(coz(altAnahtar("totp"), u.totp_yeni), String(g.kod ?? "").replace(/\s/g, "")) : null;
    if (a === null) throw new Sorun("Kod hatalı. Telefonunuzun saatinin doğru olduğundan emin olup yeni kodu yazın.");
    const l = yeniKurtarma();
    await sql`update kullanici set totp = totp_yeni, totp_yeni = null, totp_son = ${a}, kurtarma = ${l.map((x) => kurtarmaOzeti(k.id, x))} where id = ${k.id}`;
    oturumlariTazele(); await denetle(k, h, "İki adımlı doğrulama açıldı");
    return { kurtarma: l };
  },
  "mfa-kapat": async (k, g, h) => {
    const sql = await sistem(), [u] = await sql`select k.parola, u.mfa_zorunlu from kullanici k join kurum u on u.id = k.kurum where k.id = ${k.id}`;
    if (u.mfa_zorunlu) throw new Sorun("Kurumunuz iki adımlı doğrulamayı zorunlu tutuyor.");
    await sinirla(`parola:${k.id}`);
    if (!(await parolaDogru(typeof g.sifre === "string" ? g.sifre : "", u.parola))) throw new Sorun("Parola hatalı.");
    await sql`update kullanici set totp = null, kurtarma = '{}' where id = ${k.id}`; oturumlariTazele(); await denetle(k, h, "İki adımlı doğrulama kapatıldı");
  },
  "oturum-kapat": async (k, g, h) => { const sql = await sistem(), [r] = await sql`delete from oturum where id = ${no(g)} and kullanici = ${k.id} returning cihaz`; if (!r) throw new Sorun("Oturum bulunamadı.", 404); oturumlariTazele(); await denetle(k, h, "Oturum kapatıldı", r.cihaz); },
};
async function sinirla(a: string) {
  const sql = await sistem(), [{ n }] = await sql`select count(*)::int n from giris_deneme where anahtar = ${a} and zaman > now() - interval '15 minutes'`;
  if (n >= 10) throw new Sorun("Çok fazla deneme yapıldı. 15 dakika sonra yeniden deneyin.", 429);
  await sql`insert into giris_deneme (anahtar) values (${a})`;
}

/* ---- Kurum yönetimi: satır güvenliği başka kurumun, şube yöneticisinde başka şubenin kişisini göstermez ---- */
const merkez = (k: Kimlik) => { if (k.sube !== null) throw new Sorun("Bu işlemi kurumun merkez yöneticisi yapabilir.", 403); };
async function kisi(t: Parameters<Parameters<typeof kurumda>[1]>[0], k: Kimlik, id: number) {
  const [u] = await t`select id, ad, giris, rol, durum, kurucu from kullanici where id = ${id}`;
  if (!u) throw new Sorun("Kullanıcı bulunamadı.", 404);
  if (Number(u.id) === k.id) throw new Sorun("Kendi hesabınızın yetkisini buradan değiştiremezsiniz.");
  if (u.kurucu) throw new Sorun("Kurucu hesabı değiştirilemez.", 403);
  return u;
}
const subeSec = (k: Kimlik, g: Govde) => (k.sube !== null ? k.sube : g.sube === null || g.sube === undefined ? null : no(g, "sube"));
const YONETIM: Record<string, Is> = {
  "kullanici-oku": (k) => kurumda(k, async (t) => ({
    ben: k.id, merkez: k.sube === null,
    kullanicilar: (await t`select id, sube, ad, giris, rol, kurucu, durum, son_giris from kullanici order by ad`).map((r) => ({ ...r, id: Number(r.id), sube: r.sube === null ? null : Number(r.sube), son_giris: ms(r.son_giris) })),
    subeler: (await t`select id, ad from sube order by ad`).map((r) => ({ id: Number(r.id), ad: r.ad })).filter((s) => k.sube === null || s.id === k.sube),
    mfaZorunlu: (await t`select mfa_zorunlu from kurum`)[0].mfa_zorunlu,
    destek: k.sube === null ? (await t`select id, isteyen, neden, saat, durum, karar_veren, olustu, biter from destek order by id desc limit 20`).map((r) => ({ ...r, id: Number(r.id), olustu: ms(r.olustu), biter: ms(r.biter) })) : [],
  })),
  "kullanici-ekle": async (k, g, h) => {
    const ad = metin(g, "ad", 2, 80, "Ad soyad"), giris = eposta(g), sube = subeSec(k, g);
    if (!rolMu(g.rol)) throw new Sorun("Rol seçin.");
    const rol = g.rol;
    const id = await kurumda(k, async (t) => {
      const [{ n }] = await t`select count(*)::int n from kullanici`; if (n >= 200) throw new Sorun("Kullanıcı sınırına ulaşıldı. AllData ile görüşün.");
      const [r] = await t`insert into kullanici (ad, giris, rol, sube, kurum) values (${ad}, ${giris}, ${rol}, ${sube}, ${k.kurum}) returning id`;
      await denetimSatiri(t, k, h, "Kullanıcı eklendi", `${giris}, ${ROLLER[rol]}`); return Number(r.id);
    }).catch(cakisma);
    return { baglanti: await davetAc(id) };
  },
  "kullanici-degis": async (k, g, h) => {
    const id = no(g), sube = subeSec(k, g);
    if (!rolMu(g.rol)) throw new Sorun("Rol seçin.");
    const rol = g.rol;
    await kurumda(k, async (t) => { const u = await kisi(t, k, id); await t`update kullanici set rol = ${rol}, sube = ${sube} where id = ${id}`; await denetimSatiri(t, k, h, "Kullanıcı yetkisi değişti", `${u.giris}, ${ROLLER[rol]}`); });
    oturumlariTazele();
  },
  "kullanici-durum": async (k, g, h) => {
    const id = no(g), kapat = g.kapat === true;
    await kurumda(k, async (t) => {
      const u = await kisi(t, k, id);
      if (u.durum === "Davetli") { await t`delete from kullanici where id = ${id}`; await denetimSatiri(t, k, h, "Davet geri alındı", u.giris); return; }
      await t`update kullanici set durum = ${kapat ? "Kapalı" : "Etkin"} where id = ${id}`; await denetimSatiri(t, k, h, kapat ? "Kullanıcı kapatıldı" : "Kullanıcı açıldı", u.giris);
    });
    if (kapat) { const sql = await sistem(); await sql`delete from oturum where kullanici = ${id}`; }
    oturumlariTazele();
  },
  /* Parolasını ya da doğrulama telefonunu kaybeden kişi için. Eski parola, yeni bağlantı kullanılınca geçersiz olur. */
  "kullanici-baglanti": async (k, g, h) => { const id = no(g); await kurumda(k, async (t) => { const u = await kisi(t, k, id); if (u.durum === "Kapalı") throw new Sorun("Önce hesabı açın."); await denetimSatiri(t, k, h, "Yeni giriş bağlantısı oluşturuldu", u.giris); }); return { baglanti: await davetAc(id) }; },
  "sube-ekle": async (k, g, h) => { merkez(k); const ad = metin(g, "ad", 2, 60, "Şube adı"); await kurumda(k, async (t) => { await t`insert into sube (ad, kurum) values (${ad}, ${k.kurum})`; await denetimSatiri(t, k, h, "Şube eklendi", ad); }).catch(cakisma); },
  "sube-sil": async (k, g, h) => {
    merkez(k); const id = no(g);
    await kurumda(k, async (t) => {
      const [{ n }] = await t`select count(*)::int n from kullanici where sube = ${id}`; if (n) throw new Sorun("Önce bu şubedeki kullanıcıları başka yere taşıyın.");
      const [r] = await t`delete from sube where id = ${id} returning ad`; if (!r) throw new Sorun("Şube bulunamadı.", 404); await denetimSatiri(t, k, h, "Şube silindi", r.ad);
    });
  },
  "mfa-zorunlu": async (k, g, h) => { merkez(k); const e = g.etkin === true; await kurumda(k, async (t) => { await t`update kurum set mfa_zorunlu = ${e}`; await denetimSatiri(t, k, h, e ? "İki adımlı doğrulama zorunlu yapıldı" : "İki adımlı doğrulama zorunluluğu kaldırıldı"); }); oturumlariTazele(); },
  "destek-karar": async (k, g, h) => {
    merkez(k); const id = no(g), onay = g.onay === true;
    await kurumda(k, async (t) => {
      const [r] = await t`update destek set durum = ${onay ? "Onaylandı" : "Reddedildi"}, karar_veren = ${k.ad}, biter = case when ${onay} then now() + make_interval(hours => saat) end where id = ${id} and durum = 'Bekliyor' returning isteyen, saat`;
      if (!r) throw new Sorun("Bu istek daha önce yanıtlanmış.", 409);
      await denetimSatiri(t, k, h, onay ? `Destek erişimi onaylandı, ${r.saat} saat` : "Destek erişimi reddedildi", r.isteyen);
    });
  },
  "destek-bitir": async (k, g, h) => { merkez(k); await kurumda(k, async (t) => { const [r] = await t`update destek set durum = 'Kapandı', biter = now() where id = ${no(g)} and durum = 'Onaylandı' returning isteyen`; if (!r) throw new Sorun("Açık destek erişimi bulunamadı.", 404); await denetimSatiri(t, k, h, "Destek erişimi kapatıldı", r.isteyen); }); oturumlariTazele(); },
};

/* ---- AllData üst yönetimi: kurum açar, askıya alır, destek ister. Kurumun kayıtlarını ve kişilerini görmez. ---- */
const TUR = { musteri: "Müşteri", bayi: "Bayi" };
const KURUCU: Record<string, Is> = {
  "kurum-oku": async (k) => {
    const sql = await sistem();
    const l = await sql`select u.id, u.ad, u.tur, u.durum, u.olustu, u.sakla_gun sakla, u.silinecek, (select count(*)::int from kullanici where kurum = u.id) kisi, exists (select 1 from kullanici where kurum = u.id and durum <> 'Davetli') girdi from kurum u where u.id <> ${PLATFORM} order by u.ad`;
    const d = await sql`select d.id, d.kurum, d.neden, d.saat, d.durum, d.olustu, d.biter from destek d where d.isteyen_id = ${k.id} and (d.durum = 'Bekliyor' or d.biter > now()) order by d.id desc`;
    return { kurumlar: l.map((r) => ({ ...r, olustu: ms(r.olustu), silinecek: ms(r.silinecek), destek: d.filter((x) => x.kurum === r.id).map((x) => ({ id: Number(x.id), neden: x.neden, saat: x.saat, durum: x.durum, biter: ms(x.biter) }))[0] ?? null })) };
  },
  "kurum-ekle": async (k, g, h) => {
    const ad = metin(g, "kurum", 2, 120, "Kurum adı"), kisiAd = metin(g, "ad", 2, 80, "Yönetici adı"), giris = eposta(g), tur = g.tur === "bayi" ? "bayi" : "musteri", id = `k_${randomBytes(9).toString("base64url")}`, sql = await sistem();
    const kid = await sql.begin(async (t) => {
      await t`insert into kurum (id, ad, tur, ust) values (${id}, ${ad}, ${tur}, ${PLATFORM})`;
      const [r] = await t`insert into kullanici (kurum, ad, giris, rol) values (${id}, ${kisiAd}, ${giris}, 'yonetici') returning id`; return Number(r.id);
    }).catch(cakisma);
    await denetle(k, h, "Kurum açıldı", `${ad}, ${TUR[tur]}`);
    return { baglanti: await davetAc(kid as number) };
  },
  "kurum-durum": async (k, g, h) => { const sql = await sistem(), d = g.aski === true ? "Askıda" : "Etkin", [r] = await sql`update kurum set durum = ${d} where id = ${String(g.kurum)} and id <> ${PLATFORM} returning ad`; if (!r) throw new Sorun("Kurum bulunamadı.", 404); oturumlariTazele(); await denetle(k, h, g.aski === true ? "Kurum askıya alındı" : "Kurum yeniden açıldı", r.ad); },
  "kurum-sakla": async (k, g, h) => { if (![30, 180, 730].includes(g.gun as number)) throw new Sorun("Geçersiz süre"); const sql = await sistem(), [r] = await sql`update kurum set sakla_gun = ${g.gun as number} where id = ${String(g.kurum)} returning ad`; if (!r) throw new Sorun("Kurum bulunamadı.", 404); await denetle(k, h, `Saklama süresi ${g.gun} gün yapıldı`, r.ad); },
  /* Ayrılan kurum 30 gün daha girip verisini indirebilir, sonra gece bakımı her şeyini siler. Bu sürede geri alınabilir. */
  "kurum-ayril": async (k, g, h) => {
    const ayril = g.geri !== true, sql = await sistem(), id = String(g.kurum);
    const [r] = ayril ? await sql`update kurum set silinecek = now() + interval '30 days' where id = ${id} and id <> ${PLATFORM} and silinecek is null returning id, ad` : await sql`update kurum set silinecek = null where id = ${id} and silinecek is not null returning id, ad`;
    if (!r) throw new Sorun("Kurum bulunamadı ya da bu işlem daha önce yapıldı.", 404);
    oturumlariTazele(); const ad = ayril ? "Kurum ayrılma süreci başladı, 30 gün" : "Kurum ayrılma süreci durduruldu";
    await denetle(k, h, ad, r.ad); await sql`insert into denetim (kurum, kisi, islem) values (${r.id}, 'AllData', ${ad})`;
  },
  /* Yöneticisi hiç girmemiş kurum için ilk daveti yeniler. */
  "kurum-baglanti": async (k, g, h) => { const sql = await sistem(), l = await sql`select id, giris, durum from kullanici where kurum = ${String(g.kurum)} and kurum <> ${PLATFORM} order by id`; if (!l.length || l.some((x) => x.durum !== "Davetli")) throw new Sorun("Kurumun yöneticisi hesabını açmış. Yeni bağlantıyı kurum kendisi oluşturur."); await denetle(k, h, "Kurum daveti yenilendi", l[0].giris); return { baglanti: await davetAc(Number(l[0].id)) }; },
  "destek-iste": async (k, g, h) => {
    const neden = metin(g, "neden", 5, 300, "Neden"), saat = [1, 4, 8, 24].includes(g.saat as number) ? (g.saat as number) : 4, sql = await sistem();
    const [u] = await sql`select id, ad from kurum where id = ${String(g.kurum)} and id <> ${PLATFORM} and durum = 'Etkin'`; if (!u) throw new Sorun("Kurum bulunamadı.", 404);
    const [v] = await sql`select 1 from destek where kurum = ${u.id} and isteyen_id = ${k.id} and (durum = 'Bekliyor' or (durum = 'Onaylandı' and biter > now()))`; if (v) throw new Sorun("Bu kurum için açık bir isteğiniz zaten var.");
    await sql`insert into destek (kurum, isteyen, isteyen_id, neden, saat) values (${u.id}, ${k.ad}, ${k.id}, ${neden}, ${saat})`; await denetle(k, h, "Destek erişimi istendi", u.ad);
  },
  "destek-gec": async (k, g, h) => {
    const sql = await sistem(), id = no(g), [d] = await sql`select d.kurum, u.ad from destek d join kurum u on u.id = d.kurum where d.id = ${id} and d.isteyen_id = ${k.id} and d.durum = 'Onaylandı' and d.biter > now() and u.durum = 'Etkin'`;
    if (!d) throw new Sorun("Onaylı bir destek erişimi bulunamadı.", 403);
    await sql`update oturum set destek = ${id} where id = ${k.oturum}`; oturumlariTazele();
    await denetle(k, h, "Destek için kuruma geçildi", d.ad); await denetle({ ...k, kurum: d.kurum, sube: null, destekte: true }, h, "AllData görevlisi panele girdi");
  },
};
const DESTEK_CIK: Is = async (k, _, h) => { if (k.destekte) await denetle(k, h, "AllData görevlisi panelden çıktı"); const sql = await sistem(); await sql`update oturum set destek = null where id = ${k.oturum}`; oturumlariTazele(); };

export async function yonetimIslem(istek: Request, k: Kimlik): Promise<Response> {
  const g = (await istek.json().catch(() => null)) as Govde | null, is = typeof g?.is === "string" ? g.is : "", var_ = (o: object) => Object.hasOwn(o, is);
  if (!g) return ret("Geçersiz istek", 400);
  let f: Is | undefined;
  if (is === "destek-cik") f = DESTEK_CIK;
  else if (var_(HESAP)) { if (k.destekte) return ret("Destek erişimindeyken hesap ayarları değiştirilemez.", 403); f = HESAP[is]; }
  else if (k.mfaGerek) return ret("Önce iki adımlı doğrulamayı kurun.", 403);
  else if (var_(YONETIM)) { if (!izinli(k, "kullanici")) return ret("Bu işlem için yetkiniz yok.", 403); f = YONETIM[is]; }
  else if (is === "denetim-oku") { if (!izinli(k, "denetim")) return ret("Bu işlem için yetkiniz yok.", 403); f = () => kurumda(k, async (t) => ({ kayitlar: (await t`select id, kisi, islem, hedef, ip, zaman from denetim order by id desc limit 300`).map((r) => ({ ...r, id: Number(r.id), zaman: ms(r.zaman) })) })); }
  else if (var_(KURUCU)) { if (!k.kurucu || k.destekte) return ret("Bu işlem için yetkiniz yok.", 403); f = KURUCU[is]; }
  if (!f) return ret("Geçersiz istek", 400);
  try { return Response.json((await f(k, g, istek.headers)) ?? { tamam: true }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) {
    if (e instanceof Sorun) return ret(e.message, e.durum);
    const kod = (e as { code?: string })?.code ?? "bilinmeyen"; console.error("yönetim:", is, kod);
    return ret(kod === "23503" ? "Seçilen şube bulunamadı." : "İşlem tamamlanamadı. Biraz sonra yeniden deneyin.", 503);
  }
}

/* ---- Davet: bağlantıyı açan kişi parolasını belirler ---- */
export async function davetBak(jeton: string) {
  if (!/^[\w-]{43}$/.test(jeton)) return null;
  const sql = await sistem(), [r] = await sql`select k.id, k.ad, k.giris, u.ad kurum from davet d join kullanici k on k.id = d.kullanici join kurum u on u.id = k.kurum where d.hash = ${ozet(jeton)} and d.biter > now() and k.durum <> 'Kapalı' and u.durum = 'Etkin'`;
  return r ? { id: Number(r.id), ad: r.ad as string, giris: r.giris as string, kurum: r.kurum as string } : null;
}
export async function davetKabul(jeton: string, sifre: string): Promise<{ hata: string } | { id: number }> {
  const d = await davetBak(jeton);
  if (!d) return { hata: "Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Kurumunuzun yöneticisinden yenisini isteyin." };
  const s = parolaSorunu(sifre, d.giris); if (s) return { hata: s };
  const p = await parolaOzeti(sifre), sql = await sistem();
  const oldu = await sql.begin(async (t) => {
    if (!(await t`delete from davet where hash = ${ozet(jeton)} returning 1`).length) return false;
    await t`update kullanici set parola = ${p}, totp = null, totp_yeni = null, kurtarma = '{}', durum = 'Etkin' where id = ${d.id}`;
    await t`delete from oturum where kullanici = ${d.id}`;
    await t`insert into denetim (kurum, sube, kisi, islem) select kurum, sube, ad, 'Davet kabul edildi, parola belirlendi' from kullanici where id = ${d.id}`; return true;
  });
  oturumlariTazele();
  return oldu ? { id: d.id } : { hata: "Bu bağlantı daha önce kullanılmış." };
}
