/* Ölçümü nota çeviren saf kurallar. Ağ erişimi yoktur, bu yüzden tek başına sınanabilir. */
import type { Sertifika } from "./ag";

export type Olcum = {
  kok: string; konak: string;
  mx: string[] | null; txt: string[] | null; dmarc: string[] | null; dkim: string[];
  ns: string[] | null; caa: string[] | null; dnssec: boolean | null;
  https: { sertifika?: Sertifika; basliklar: Record<string, string | undefined> } | null; httpsHata?: string;
  yonlenme: boolean | null; eskiTls: boolean | null;
};
export type Sonuc = "iyi" | "orta" | "kotu" | "olculemedi" | "bilgi";
export type Madde = { ad: string; sonuc: Sonuc; puan: number; tavan: number; durum: string; anlam?: string; cozum?: string };
export type Grup = { ad: string; puan: number; tavan: number; madde: Madde[] };
export type Karne = { alan: string; konak: string; not: string; puan: number; zaman: string; gruplar: Grup[]; kisit?: string };

const m = (ad: string, puan: number, tavan: number, durum: string, anlam?: string, cozum?: string): Madde =>
  ({ ad, puan, tavan, durum, anlam, cozum, sonuc: tavan === 0 ? "bilgi" : puan === tavan ? "iyi" : puan === 0 ? "kotu" : "orta" });
const yok = (ad: string, durum = "Ölçülemedi"): Madde => ({ ad, puan: 0, tavan: 0, durum, sonuc: "olculemedi" });
const etiket = (kayit: string, ad: string) => kayit.split(";").map((x) => x.trim().split("=")).find(([k]) => k.trim().toLowerCase() === ad)?.[1]?.trim().toLowerCase();

function eposta(o: Olcum): Madde[] {
  const r: Madde[] = [];
  r.push(o.mx === null ? yok("E-posta alımı (MX)") : m("E-posta alımı (MX)", 0, 0, o.mx.length ? `${o.mx.length} sunucu kayıtlı` : "Kayıt yok, bu alan adı e-posta almıyor"));
  const spfAnlam = "SPF, alan adınız adına hangi sunucuların e-posta gönderebileceğini söyler.";
  if (o.txt === null) r.push(yok("SPF"));
  else {
    const s = o.txt.filter((x) => /^v=spf1(\s|$)/i.test(x));
    const son = s[0]?.match(/(?:^|\s)([-~?+]?)all(?:\s|$)/i);
    if (!s.length) r.push(m("SPF", 0, 10, "Kayıt yok", spfAnlam, "Kullandığınız e-posta hizmetini belirten bir SPF kaydı ekleyin. E-posta göndermiyorsanız \"v=spf1 -all\" yazın."));
    else if (s.length > 1) r.push(m("SPF", 0, 10, `${s.length} ayrı kayıt var`, "Bir alan adında tek SPF kaydı olabilir. Birden fazlası hepsini geçersiz kılar.", "Kayıtları tek satırda birleştirin."));
    else if (son && (son[1] === "-" || son[1] === "~")) r.push(m("SPF", 10, 10, son[1] === "-" ? "Kesin ret (-all)" : "Şüpheli say (~all)"));
    else if (!son && /redirect=/i.test(s[0])) r.push(m("SPF", 8, 10, "Başka bir kayda yönleniyor", spfAnlam, "Yönlendirilen kaydın ~all veya -all ile bittiğini doğrulayın."));
    else if (son && (son[1] === "+" || son[1] === "")) r.push(m("SPF", 0, 10, "Herkese izin veriyor (+all)", "Bu kayıt, dünyadaki her sunucuya sizin adınıza gönderme izni verir.", "Kaydın sonunu ~all veya -all yapın."));
    else r.push(m("SPF", 4, 10, "Kesin bir kural yok", spfAnlam, "Kaydın sonunu ~all veya -all yapın."));
  }
  const dAnlam = "DMARC, sahte olduğu anlaşılan iletiye ne yapılacağını belirler.";
  if (o.dmarc === null) r.push(yok("DMARC"));
  else {
    const d = o.dmarc.filter((x) => /^v=DMARC1\s*(;|$)/i.test(x)), p = d.length === 1 ? etiket(d[0], "p") : undefined;
    if (d.length !== 1 || !p) r.push(m("DMARC", 0, 15, d.length > 1 ? "Birden fazla kayıt var, geçersiz" : d.length ? "Kural (p=) eksik" : "Kayıt yok", dAnlam, "Önce izleme moduyla başlayın (p=none), raporları inceledikten sonra p=quarantine ve p=reject'e geçin."));
    else if (p === "reject") r.push(m("DMARC", 15, 15, "Sahte ileti reddediliyor"));
    else if (p === "quarantine") r.push(m("DMARC", 12, 15, "Sahte ileti spam'e gidiyor", dAnlam, "Raporlar temizse p=reject'e geçin."));
    else r.push(m("DMARC", 6, 15, "Yalnızca izleme modunda", dAnlam, "Raporları inceleyin, meşru gönderenler tamamsa p=quarantine'e geçin."));
  }
  r.push(m("DKIM", 0, 0, o.dkim.length ? `Bulundu (${o.dkim.join(", ")})` : "Bilinen adlarda bulunamadı. DKIM adı dışarıdan listelenemediği için bu kesin bir eksik değildir."));
  return r;
}

function web(o: Olcum, simdi: number): Madde[] {
  if (!o.https) return [yok("Sertifika", o.httpsHata), yok("HTTPS'e yönlendirme"), yok("Eski TLS sürümleri")];
  const s = o.https.sertifika, gun = s?.bitis ? Math.floor((Date.parse(s.bitis) - simdi) / 864e5) : null;
  const r: Madde[] = [];
  if (!s) r.push(yok("Sertifika"));
  else if (!s.gecerli) r.push(m("Sertifika", 0, 15, gun !== null && gun < 0 ? "Süresi dolmuş" : `Geçersiz (${s.hata})`, "Tarayıcılar ziyaretçiye güvenlik uyarısı gösterir.", "Sertifikayı güvenilir bir kuruluştan yenileyin ve ara sertifikaları da yükleyin."));
  else if (gun !== null && gun < 14) r.push(m("Sertifika", 10, 15, `Geçerli, ${gun} gün kaldı`, "Süre dolarsa site uyarı verir.", "Otomatik yenilemenin çalıştığını kontrol edin."));
  else r.push(m("Sertifika", 15, 15, gun !== null ? `Geçerli, ${gun} gün kaldı` : "Geçerli"));
  r.push(o.yonlenme === null ? yok("HTTPS'e yönlendirme") : o.yonlenme ? m("HTTPS'e yönlendirme", 7, 7, "HTTP istekleri HTTPS'e gidiyor") : m("HTTPS'e yönlendirme", 0, 7, "HTTP sayfası şifresiz açılıyor", "Aradaki biri içeriği okuyabilir veya değiştirebilir.", "Bütün HTTP isteklerini kalıcı olarak HTTPS'e yönlendirin."));
  r.push(o.eskiTls === null ? yok("Eski TLS sürümleri") : o.eskiTls ? m("Eski TLS sürümleri", 0, 5, "TLS 1.0 veya 1.1 açık", "Bu sürümler kullanımdan kaldırıldı ve bilinen zayıflıkları var.", "En düşük sürümü TLS 1.2 yapın.") : m("Eski TLS sürümleri", 5, 5, "Kapalı"));
  return r;
}

function baslik(o: Olcum): Madde[] {
  const b = o.https?.basliklar;
  if (!b) return ["HSTS", "İçerik güvenlik politikası (CSP)", "İçerik türü koruması", "Çerçeve koruması", "Yönlendiren bilgisi"].map((x) => yok(x));
  const omur = Number(b["strict-transport-security"]?.match(/max-age\s*=\s*"?(\d+)/i)?.[1] ?? 0);
  const csp = b["content-security-policy"];
  return [
    omur >= 15552000 ? m("HSTS", 6, 6, "Açık") : m("HSTS", omur > 0 ? 3 : 0, 6, omur > 0 ? "Süresi kısa" : "Yok", "Tarayıcıya siteyi hep HTTPS ile açmasını söyler.", "Strict-Transport-Security başlığını en az 6 ay süreyle ekleyin."),
    !csp ? m("İçerik güvenlik politikası (CSP)", 0, 6, "Yok", "Sayfaya sızdırılan zararlı betiğin çalışmasını zorlaştırır.", "Önce yalnızca raporlayan modda deneyip sonra zorunlu hâle getirin.")
      : /'unsafe-inline'|'unsafe-eval'/.test(csp) && !/'nonce-|'sha(256|384|512)-|'strict-dynamic'/.test(csp) ? m("İçerik güvenlik politikası (CSP)", 4, 6, "Var, ama satır içi betiklere izin veriyor", "Politikanın koruması kısmen zayıflar.", "Satır içi betikleri nonce veya hash ile tanımlayın.")
      : m("İçerik güvenlik politikası (CSP)", 6, 6, "Açık"),
    /nosniff/i.test(b["x-content-type-options"] ?? "") ? m("İçerik türü koruması", 3, 3, "Açık") : m("İçerik türü koruması", 0, 3, "Yok", "Tarayıcının dosya türünü tahmin etmesi saldırıya yol açabilir.", "X-Content-Type-Options: nosniff ekleyin."),
    /frame-ancestors/i.test(csp ?? "") || /deny|sameorigin/i.test(b["x-frame-options"] ?? "") ? m("Çerçeve koruması", 3, 3, "Açık") : m("Çerçeve koruması", 0, 3, "Yok", "Siteniz başka bir sayfanın içine gizlenip kullanıcı tıklamaya kandırılabilir.", "CSP'ye frame-ancestors 'self' ekleyin."),
    b["referrer-policy"] && !/unsafe-url/i.test(b["referrer-policy"]) ? m("Yönlendiren bilgisi", 2, 2, "Sınırlı") : m("Yönlendiren bilgisi", 0, 2, "Kural yok", "Sayfa adresleriniz dış sitelere gereğinden fazla bilgi taşıyabilir.", "Referrer-Policy: strict-origin-when-cross-origin ekleyin."),
  ];
}

function dnsGrubu(o: Olcum): Madde[] {
  return [
    o.dnssec === null ? yok("DNSSEC") : o.dnssec ? m("DNSSEC", 10, 10, "Açık") : m("DNSSEC", 0, 10, "Kapalı", "DNS yanıtlarının yolda değiştirilmediğini doğrulatır.", "DNS hizmetinizde açın, verdiği DS kaydını alan adını aldığınız firmaya girin."),
    o.caa === null ? yok("CAA") : o.caa.length ? m("CAA", 5, 5, "Kayıt var") : m("CAA", 0, 5, "Yok", "Adınıza hangi kuruluşların sertifika verebileceğini sınırlar.", "Kullandığınız sertifika kuruluşu için CAA kaydı ekleyin."),
    o.ns === null ? yok("Ad sunucusu yedekliliği") : o.ns.length > 1 ? m("Ad sunucusu yedekliliği", 5, 5, `${o.ns.length} sunucu`) : m("Ad sunucusu yedekliliği", 0, 5, `${o.ns.length} sunucu`, "Tek sunucu durursa siteniz ve e-postanız da durur.", "En az iki ad sunucusu kullanın."),
  ];
}

export function puanla(o: Olcum, simdi = Date.now()): Karne {
  const gruplar = ([["E-posta güvenliği", eposta(o)], ["HTTPS ve sertifika", web(o, simdi)], ["Güvenlik başlıkları", baslik(o)], ["Alan adı (DNS)", dnsGrubu(o)]] as [string, Madde[]][])
    .map(([ad, madde]) => ({ ad, madde, puan: madde.reduce((t, x) => t + x.puan, 0), tavan: madde.reduce((t, x) => t + x.tavan, 0) }));
  const tavan = gruplar.reduce((t, g) => t + g.tavan, 0), toplam = gruplar.reduce((t, g) => t + g.puan, 0);
  let puan = tavan ? Math.round((toplam / tavan) * 100) : 0, kisit: string | undefined;
  /* Sertifikası geçersiz bir site, geri kalanı iyi olsa da yüksek not alamaz. */
  if (o.https?.sertifika && !o.https.sertifika.gecerli && puan > 55) { puan = 55; kisit = "Sertifika geçersiz olduğu için not en fazla D olabilir."; }
  let not = puan >= 90 ? "A" : puan >= 75 ? "B" : puan >= 60 ? "C" : puan >= 45 ? "D" : puan >= 30 ? "E" : "F";
  if (tavan < 60) { not = "?"; kisit = "Yeterli ölçüm alınamadığı için not verilmedi."; }
  return { alan: o.kok, konak: o.konak, not, puan, zaman: new Date(simdi).toISOString(), gruplar, kisit };
}
