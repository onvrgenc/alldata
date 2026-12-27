import "server-only";
import { alanAdi } from "./adres";
import { dns, eskiTls, ipBul, iste, type Yanit } from "./ag";
import { puanla, type Karne, type Olcum } from "./puan";

const DKIM = ["default", "google", "selector1", "selector2", "k1", "s1", "s2", "mail", "dkim", "zoho", "resend", "cf2024-1"];
const dene = <T,>(p: Promise<T>): Promise<T | null> => p.catch(() => null);

/* DNS yanıtı 0 (var) veya 3 (böyle ad yok) değilse ölçüm sayılmaz. */
async function kayit(ad: string, tur: string) {
  const r = await dns(ad, tur);
  if (r.durum !== 0 && r.durum !== 3) throw new Error("DNS hatası");
  return r.kayit;
}

/* Yönlendirmeleri kendimiz izleriz; her adımda ad ve IP yeniden denetlenir. */
async function izle(protokol: "http:" | "https:", konak: string): Promise<{ yanit: Yanit; protokol: string; konak: string; ip: string }> {
  let u = new URL(`${protokol}//${konak}/`);
  for (let i = 0; i < 5; i++) {
    const p = u.protocol;
    if ((p !== "http:" && p !== "https:") || u.port || u.username || !alanAdi(u.hostname)) throw new Error("Yönlendirme izlenemedi");
    const ip = await ipBul(u.hostname);
    if (!ip) throw new Error("Site adresi bulunamadı");
    const yanit = await iste(p, u.hostname, u.pathname + u.search, ip);
    const yer = yanit.basliklar.location;
    if (yanit.durum >= 300 && yanit.durum < 400 && yer && !(protokol === "http:" && p === "https:")) { u = new URL(yer, u); continue; }
    return { yanit, protokol: p, konak: u.hostname, ip };
  }
  throw new Error("Çok fazla yönlendirme");
}

export async function karneCikar(girdi: string): Promise<{ karne: Karne } | { hata: string }> {
  const a = alanAdi(girdi);
  if (!a) return { hata: "Geçerli bir alan adı yazın. Örnek: kurum.com.tr" };
  const { kok } = a;
  const varlik = await dene(dns(kok, "NS"));
  if (varlik?.durum === 3) return { hata: `${kok} adında kayıtlı bir alan adı bulunamadı.` };

  let httpsHata: string | undefined, konak = a.konak;
  const site = (async () => {
    /* Çıplak alan adı yanıt vermiyorsa www denenir. */
    for (const k of a.konak === kok ? [kok, `www.${kok}`] : [a.konak]) {
      try {
        const r = await izle("https:", k);
        konak = k;
        return r;
      } catch (e) { httpsHata ??= e instanceof Error && /özel bir ağ|adresi bulunamadı|Zaman aşımı|yönlendirme/i.test(e.message) ? e.message : "HTTPS bağlantısı kurulamadı"; }
    }
    return null;
  })();
  const [s, mx, txt, dmarc, caa, ds, dkim] = await Promise.all([
    site, dene(kayit(kok, "MX")), dene(kayit(kok, "TXT")), dene(kayit(`_dmarc.${kok}`, "TXT")), dene(kayit(kok, "CAA")),
    dene(Promise.all([kayit(kok, "DS"), dns(kok, "SOA")])),
    Promise.all(DKIM.map(async (d) => ((await dene(kayit(`${d}._domainkey.${kok}`, "TXT")))?.some((x) => /(^|;)\s*p=[A-Za-z0-9+/]/.test(x)) ? d : null))),
  ]);
  const [http, eski] = await Promise.all([dene(izle("http:", konak)), s ? (s.protokol === "https:" ? eskiTls(s.konak, s.ip) : null) : null]);
  const basliklar = s && Object.fromEntries(Object.entries(s.yanit.basliklar).map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : v]));
  const o: Olcum = {
    kok, konak, mx: mx?.filter((x) => !/^\d+\s+\.$/.test(x)) ?? null, txt, dmarc, caa,
    dkim: dkim.filter((x) => x !== null), ns: varlik?.durum === 0 ? varlik.kayit : null,
    dnssec: ds ? ds[0].length > 0 && ds[1].dogrulandi : null,
    https: s && s.protokol === "https:" ? { sertifika: s.yanit.sertifika, basliklar: basliklar! } : null, httpsHata: s && s.protokol !== "https:" ? "Site HTTPS yerine HTTP'ye yönleniyor" : httpsHata,
    yonlenme: http ? http.protokol === "https:" : null, eskiTls: eski,
  };
  return { karne: puanla(o) };
}
