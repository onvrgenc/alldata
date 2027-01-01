import type { Kayit, Kural, Onem } from "./tur.ts";

/* İlişki kuralları. Veritabanı bilmez: son kaydı ve ilgili eski kayıtları alır, uyarı önerir. */
const DK = 60e3, SAAT = 60 * DK, GUN = 24 * SAAT;
const HATA = (k: Kayit) => k.tur === "giris_hata" || k.tur === "giris_kilit";
const GIRIS = (k: Kayit) => HATA(k) || k.tur === "giris_ok";
type Sonuc = { ozet: string; adet: number; ortak?: true } | null;
type Tanim = Omit<Kural, "etkin"> & { bak: (k: Kayit, g: Kayit[]) => Sonuc };

/* g: k dahil, k'den yeni olmayan kayıtlar */
const ayni = (k: Kayit, g: Kayit[], sure: number) => g.filter((x) => x.iz === k.iz && k.zaman - x.zaman <= sure);

const TANIM: Tanim[] = [
  { kod: "SI-01", ad: "Parola denemesi", kosul: "Aynı adresten 10 dakikada 5 hatalı giriş", onem: "Yüksek",
    bak: (k, g) => { if (!HATA(k)) return null; const n = ayni(k, g, 10 * DK).filter(HATA).length; return n >= 5 ? { adet: n, ozet: `${k.ip} adresinden 10 dakikada ${n} hatalı giriş yapıldı.` } : null; } },
  { kod: "SI-02", ad: "Dağıtık parola denemesi", kosul: "En az 3 adresten 30 dakikada toplam 15 hatalı giriş", onem: "Kritik",
    bak: (k, g) => { if (!HATA(k)) return null; const l = g.filter((x) => HATA(x) && k.zaman - x.zaman <= 30 * DK), a = new Set(l.map((x) => x.iz)).size; return l.length >= 15 && a >= 3 ? { adet: l.length, ortak: true, ozet: `${a} ayrı adresten 30 dakikada ${l.length} hatalı giriş yapıldı.` } : null; } },
  { kod: "SI-03", ad: "Denemelerden sonra başarılı giriş", kosul: "Aynı adresten 30 dakikada 3 hatalı girişin ardından başarılı giriş", onem: "Kritik",
    bak: (k, g) => { if (k.tur !== "giris_ok") return null; const l = ayni(k, g, 30 * DK), once = Math.max(0, ...l.filter((x) => x.tur === "giris_ok" && x.id !== k.id).map((x) => x.zaman)), n = l.filter((x) => HATA(x) && x.zaman > once).length; return n >= 3 ? { adet: n + 1, ozet: `${k.ip} adresi ${n} hatalı denemeden sonra panele girdi. Giren siz değilseniz parolayı hemen değiştirin.` } : null; } },
  { kod: "SI-04", ad: "Açık arayan tarama", kosul: "Aynı adresten 10 dakikada 3 farklı tuzağa istek", onem: "Orta",
    bak: (k, g) => { if (k.tur !== "tuzak") return null; const l = ayni(k, g, 10 * DK).filter((x) => x.tur === "tuzak"), n = new Set(l.map((x) => x.hedef)).size; return n >= 3 ? { adet: l.length, ozet: `${k.ip} adresi 10 dakikada ${n} farklı tuzak adresi denedi.` } : null; } },
  { kod: "SI-05", ad: "Tuzaktan panele geçiş", kosul: "Son 24 saatte tuzağa istek yapan adresin panele giriş denemesi", onem: "Yüksek",
    bak: (k, g) => { if (!GIRIS(k)) return null; const n = ayni(k, g, GUN).filter((x) => x.tur === "tuzak").length; return n ? { adet: n + 1, ozet: `${k.ip} adresi önce tuzak adreslere istek yaptı, sonra panel girişini denedi.` } : null; } },
  { kod: "SI-06", ad: "Yeni ülkeden giriş", kosul: "Son 30 günde başarılı giriş görülmeyen bir ülkeden giriş", onem: "Yüksek",
    bak: (k, g) => { if (k.tur !== "giris_ok" || !k.ulke) return null; const e = g.filter((x) => x.tur === "giris_ok" && x.id !== k.id && x.ulke && k.zaman - x.zaman <= 30 * GUN); return e.length && !e.some((x) => x.ulke === k.ulke) ? { adet: 1, ozet: `Panele ilk kez ${k.ulke} ülke kodlu bir yerden girildi. Seyahat ya da VPN değilse parolayı değiştirin.` } : null; } },
  { kod: "SI-07", ad: "Gece girişi", kosul: "01:00 ile 06:00 arasında başarılı giriş", onem: "Orta",
    bak: (k) => { if (k.tur !== "giris_ok") return null; const s = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Istanbul" }).format(k.zaman)); return s >= 1 && s < 6 ? { adet: 1, ozet: `Panele gece girildi, adres ${k.ip}.` } : null; } },
];
export const KURALLAR: Omit<Kural, "etkin">[] = TANIM.map(({ bak: _, ...k }) => k);
/* Gece çalışanlarda sürekli uyarı üreteceği için elle açılır. */
export const KAPALI_BASLAYAN = ["SI-07"];

export type Oneri = { kural: string; baslik: string; onem: Onem; anahtar: string; adet: number; ozet: string; iz: string; ip: string };
export function degerlendir(k: Kayit, gecmis: Kayit[], kapali: Set<string>): Oneri[] {
  const g = [...gecmis.filter((x) => x.id !== k.id && x.zaman <= k.zaman), k];
  return TANIM.filter((t) => !kapali.has(t.kod)).flatMap((t) => {
    const s = t.bak(k, g);
    return s ? [{ kural: t.kod, baslik: t.ad, onem: t.onem, anahtar: s.ortak ? t.kod : `${t.kod}:${k.iz}`, adet: s.adet, ozet: s.ozet, iz: s.ortak ? "" : k.iz, ip: s.ortak ? "Birden çok" : k.ip }] : [];
  });
}

/* Kural denemesi: her kuralı tetiklemesi gereken örnek olaylar. [tür, kaç dakika önce, adres, ülke, hedef] */
type Adim = [tur: Kayit["tur"], once: number, adres: string, ulke?: string, hedef?: string];
const hata = (n: number, adres = "abcde"): Adim[] => Array.from({ length: n }, (_, i) => ["giris_hata", (n - i) * 0.5, adres[i % adres.length]]);
export const SENARYO: Record<string, Adim[]> = {
  "SI-01": hata(5, "a"), "SI-02": hata(15, "abc"), "SI-03": [...hata(3, "a"), ["giris_ok", 0, "a"]],
  "SI-04": [["tuzak", 3, "a", "NL", "Ayar dosyası (.env)"], ["tuzak", 2, "a", "NL", "WordPress girişi"], ["tuzak", 0, "a", "NL", "Yedek dosyası"]],
  "SI-05": [["tuzak", 60, "a", "NL", "Yönetici sayfası"], ["giris_hata", 0, "a", "NL"]],
  "SI-06": [["giris_ok", 1440, "a", "TR"], ["giris_ok", 0, "b", "NL"]], "SI-07": [["giris_ok", 0, "a"]],
};
/* Gece kuralı için geçmişteki en yakın 03:00 (İstanbul, UTC+3) */
export const senaryoAni = (kod: string, simdi: number) => { if (kod !== "SI-07") return simdi; const t = Math.floor(simdi / GUN) * GUN; return t <= simdi ? t : t - GUN; };
