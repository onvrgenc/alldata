/* Ölçümü kontrole ve puana çeviren saf kurallar. Ağ erişimi yoktur, tek başına sınanır. */
import type { Kontrol, ModulKod, Onem, Rapor } from "./tur";

type Ek = { kanit?: string[]; etki?: string; cozum?: string; kaynak?: string; durum: string };
/* Puan tavana eşitse geçti, sıfırsa kaldı, arasıysa uyarı. */
export function kontrol(modul: ModulKod, kod: string, ad: string, onem: Onem, puan: number, tavan: number, ek: Ek): Kontrol {
  const sonuc = tavan === 0 ? "bilgi" : puan >= tavan ? "gecti" : puan <= 0 ? "kaldi" : "uyari";
  return { modul, kod, ad, puan, tavan, sonuc, onem: sonuc === "gecti" || sonuc === "bilgi" ? "bilgi" : onem, ...ek, ...(sonuc === "gecti" ? { cozum: undefined } : {}) };
}
export const olculemedi = (modul: ModulKod, kod: string, ad: string, durum = "Ölçülemedi"): Kontrol => ({ modul, kod, ad, puan: 0, tavan: 0, sonuc: "olculemedi", onem: "bilgi", durum });

const kes = (s: string, n = 300) => (s.length > n ? `${s.slice(0, n)}…` : s);

/* ---------- E-posta ---------- */
export function spf(txt: string[] | null, sorgu: number | null): Kontrol[] {
  if (!txt) return [olculemedi("eposta", "EP-01", "SPF kaydı"), olculemedi("eposta", "EP-02", "SPF sorgu sayısı")];
  const s = txt.filter((x) => /^v=spf1(\s|$)/i.test(x)), kanit = s.map((x) => kes(x)), son = s[0]?.match(/(?:^|\s)([-~?+]?)all(?:\s|$)/i);
  const etki = "SPF, alan adı adına hangi sunucuların e-posta gönderebileceğini bildirir. Eksik veya gevşek kayıt, sahte gönderimi kolaylaştırır.", kaynak = "RFC 7208";
  const k = (p: number, durum: string, cozum?: string, onem: Onem = "yuksek") => kontrol("eposta", "EP-01", "SPF kaydı", onem, p, 8, { durum, kanit: kanit.length ? kanit : ["SPF kaydı bulunamadı"], etki, cozum, kaynak });
  const ilk = !s.length ? k(0, "Kayıt yok", "Kullandığınız e-posta hizmetini tanımlayan bir SPF kaydı ekleyin. Alan adından e-posta gönderilmiyorsa \"v=spf1 -all\" yazın.")
    : s.length > 1 ? k(0, `${s.length} ayrı kayıt var, hepsi geçersiz sayılır`, "Kayıtları tek satırda birleştirin.")
    : son && (son[1] === "+" || son[1] === "") ? k(0, "Bütün sunuculara izin veriyor (+all)", "Kaydın sonunu ~all veya -all yapın.")
    : son && son[1] === "-" ? k(8, "Kesin ret (-all)")
    : son && son[1] === "~" ? k(8, "Yetkisiz gönderim şüpheli sayılıyor (~all)")
    : !son && /redirect=/i.test(s[0]) ? k(6, "Başka bir kayda yönleniyor", "Yönlendirilen kaydın ~all veya -all ile bittiğini doğrulayın.", "dusuk")
    : k(3, "Kesin bir kuralla bitmiyor", "Kaydın sonunu ~all veya -all yapın.", "orta");
  const iki = s.length !== 1 || sorgu === null ? olculemedi("eposta", "EP-02", "SPF sorgu sayısı", s.length === 1 ? "Ölçülemedi" : "Geçerli SPF kaydı olmadığı için bakılmadı")
    : kontrol("eposta", "EP-02", "SPF sorgu sayısı", "orta", sorgu > 10 ? 0 : 2, 2, { durum: `${sorgu} DNS sorgusu, sınır 10`, kanit: [`Hesaplanan sorgu: ${sorgu}`], etki: "Sınır aşılırsa alıcılar SPF'i hatalı sayar ve meşru iletiler de reddedilebilir.", cozum: "Kullanılmayan include tanımlarını kaldırın.", kaynak: "RFC 7208 4.6.4" });
  return [ilk, iki];
}
const etiket = (kayit: string, ad: string) => kayit.split(";").map((x) => x.trim().split("=")).find(([k]) => k.trim().toLowerCase() === ad)?.slice(1).join("=").trim();
export function dmarc(txt: string[] | null): Kontrol {
  if (!txt) return olculemedi("eposta", "EP-03", "DMARC politikası");
  const d = txt.filter((x) => /^v=DMARC1\s*(;|$)/i.test(x)), p = d.length === 1 ? etiket(d[0], "p")?.toLowerCase() : undefined, rua = d[0] && etiket(d[0], "rua");
  const k = (puan: number, durum: string, cozum?: string, onem: Onem = "yuksek") => kontrol("eposta", "EP-03", "DMARC politikası", onem, puan, 12, { durum, kanit: d.length ? d.map((x) => kes(x)) : ["DMARC kaydı bulunamadı"], etki: "DMARC, kimlik doğrulamasından geçemeyen iletiye ne yapılacağını belirler. Zorunlu kılınmadıkça sahte ileti alıcıya ulaşabilir.", cozum, kaynak: "RFC 7489" });
  if (d.length !== 1 || !p) return k(0, d.length > 1 ? "Birden fazla kayıt var, geçersiz" : d.length ? "Politika (p=) tanımlı değil" : "Kayıt yok", "İzleme moduyla başlayın (p=none), raporları inceledikten sonra p=quarantine ve p=reject'e geçin.");
  if (p === "reject") return k(12, "Sahte ileti reddediliyor (p=reject)");
  if (p === "quarantine") return k(10, "Sahte ileti karantinaya alınıyor (p=quarantine)", "Raporlar temizse p=reject'e geçin.", "dusuk");
  return k(rua ? 5 : 3, rua ? "Yalnızca izleme modunda (p=none)" : "İzleme modunda, rapor adresi de yok", rua ? "Raporlarda meşru gönderenlerin geçtiğini doğrulayıp p=quarantine'e geçin." : "Rapor adresi (rua) ekleyin, ardından politikayı sıkılaştırın.", "orta");
}
export const dkim = (bulunan: string[]) => kontrol("eposta", "EP-04", "DKIM anahtarı", "bilgi", 0, 0, { durum: bulunan.length ? `${bulunan.length} anahtar bulundu` : "Bilinen adlarda bulunamadı", kanit: bulunan.length ? bulunan.map((x) => `${x}._domainkey`) : undefined, etki: "DKIM anahtarının adı dışarıdan listelenemez. Bulunamaması kesin bir eksik değildir.", kaynak: "RFC 6376" });
export function mtaSts(txt: string[] | null, mxVar: boolean): Kontrol {
  if (!txt || !mxVar) return olculemedi("eposta", "EP-05", "MTA-STS", mxVar ? "Ölçülemedi" : "Alan adı e-posta almadığı için bakılmadı");
  const v = txt.some((x) => /^v=STSv1/i.test(x));
  return kontrol("eposta", "EP-05", "MTA-STS", "dusuk", v ? 2 : 0, 2, { durum: v ? "Tanımlı" : "Yok", kanit: v ? txt.map((x) => kes(x)) : ["_mta-sts kaydı bulunamadı"], etki: "Gönderen sunucuyu şifreli iletime zorlar, iletinin yolda şifresiz okunmasını önler.", cozum: "E-posta sağlayıcınız destekliyorsa MTA-STS politikası yayınlayın.", kaynak: "RFC 8461" });
}
export function tlsRpt(txt: string[] | null, mxVar: boolean): Kontrol {
  if (!txt || !mxVar) return olculemedi("eposta", "EP-06", "TLS raporlaması", mxVar ? "Ölçülemedi" : "Alan adı e-posta almadığı için bakılmadı");
  const v = txt.some((x) => /^v=TLSRPTv1/i.test(x));
  return kontrol("eposta", "EP-06", "TLS raporlaması", "dusuk", v ? 1 : 0, 1, { durum: v ? "Tanımlı" : "Yok", kanit: v ? txt.map((x) => kes(x)) : ["_smtp._tls kaydı bulunamadı"], etki: "Şifreli iletim sorunlarından haberdar olmanızı sağlar.", cozum: "Rapor adresi içeren bir TLSRPTv1 kaydı ekleyin.", kaynak: "RFC 8460" });
}

/* ---------- DNS ---------- */
export function dnsKontrol(o: { ds: string[] | null; dogrulandi: boolean; caa: string[] | null; ns: string[] | null }): Kontrol[] {
  const r: Kontrol[] = [], acik = !!o.ds?.length && o.dogrulandi;
  r.push(!o.ds ? olculemedi("dns", "DN-01", "DNSSEC") : kontrol("dns", "DN-01", "DNSSEC", o.ds.length ? "yuksek" : "orta", acik ? 7 : 0, 7, { durum: acik ? "Açık ve doğrulanıyor" : o.ds.length ? "DS kaydı var ama doğrulanamıyor" : "Kapalı", kanit: o.ds.length ? o.ds.map((x) => `DS ${kes(x, 120)}`) : ["Üst alanda DS kaydı yok"], etki: "Kapalıyken DNS yanıtının yolda değiştirilip değiştirilmediği doğrulanamaz.", cozum: "DNS hizmetinizde DNSSEC'i açın ve verdiği DS kaydını alan adını aldığınız firmaya girin.", kaynak: "RFC 4033" }));
  r.push(!o.caa ? olculemedi("dns", "DN-02", "Sertifika yetkisi (CAA)") : kontrol("dns", "DN-02", "Sertifika yetkisi (CAA)", "dusuk", o.caa.length ? 3 : 0, 3, { durum: o.caa.length ? `${o.caa.length} kayıt` : "Yok", kanit: o.caa.length ? o.caa.map((x) => kes(x, 120)) : ["CAA kaydı bulunamadı"], etki: "Kayıt yoksa her sertifika kuruluşu bu alan adına sertifika verebilir.", cozum: "Yalnızca kullandığınız sertifika kuruluşlarına izin veren CAA kayıtları ekleyin.", kaynak: "RFC 8659" }));
  r.push(!o.ns ? olculemedi("dns", "DN-03", "Ad sunucusu yedekliliği") : kontrol("dns", "DN-03", "Ad sunucusu yedekliliği", "orta", o.ns.length > 1 ? 5 : 0, 5, { durum: `${o.ns.length} ad sunucusu`, kanit: o.ns, etki: "Tek sunucu durursa site ve e-posta birlikte erişilemez olur.", cozum: "En az iki ad sunucusu kullanın.", kaynak: "RFC 2182" }));
  return r;
}

/* ---------- TLS ---------- */
export type Sertifika = { gecerli: boolean; hata?: string; baslangic?: string; bitis?: string; veren?: string; konu?: string; surum?: string; sifre?: string; bit?: number; egri?: string; adlar?: string[] };
export function tlsKontrol(o: { s?: Sertifika; hata?: string; yonlenme: boolean | null; surum: Record<string, boolean | null> }, simdi: number): Kontrol[] {
  const r: Kontrol[] = [], s = o.s, gun = s?.bitis ? Math.floor((Date.parse(s.bitis) - simdi) / 864e5) : null;
  if (!s) r.push(olculemedi("tls", "TL-01", "Sertifika geçerliliği", o.hata));
  else {
    const p = !s.gecerli ? 0 : gun !== null && gun < 14 ? 9 : 14;
    r.push(kontrol("tls", "TL-01", "Sertifika geçerliliği", s.gecerli ? "orta" : "yuksek", p, 14, { durum: !s.gecerli ? (gun !== null && gun < 0 ? `Süresi ${-gun} gün önce dolmuş` : `Geçersiz: ${s.hata}`) : `Geçerli${gun !== null ? `, ${gun} gün kaldı` : ""}`, kanit: [`Veren: ${s.veren ?? "bilinmiyor"}`, `Bitiş: ${s.bitis ? new Date(s.bitis).toLocaleDateString("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }) : "bilinmiyor"}`], etki: "Geçersiz sertifikada tarayıcı uyarı gösterir, ziyaretçi araya giren biriyle gerçek siteyi ayırt edemez.", cozum: s.gecerli ? "Otomatik yenilemenin çalıştığını kontrol edin." : "Güvenilir bir kuruluştan sertifika alın, ara sertifikaları da yükleyin.", kaynak: "CWE-295" }));
  }
  r.push(o.yonlenme === null ? olculemedi("tls", "TL-02", "HTTPS'e yönlendirme") : kontrol("tls", "TL-02", "HTTPS'e yönlendirme", "yuksek", o.yonlenme ? 6 : 0, 6, { durum: o.yonlenme ? "HTTP istekleri HTTPS'e gidiyor" : "HTTP sayfası şifresiz açılıyor", etki: "Şifresiz sayfada aradaki biri içeriği okuyabilir veya değiştirebilir.", cozum: "Bütün HTTP isteklerini kalıcı olarak HTTPS'e yönlendirin.", kaynak: "CWE-319" }));
  const eski = ["TLSv1", "TLSv1.1"].filter((x) => o.surum[x]), biliniyor = ["TLSv1", "TLSv1.1"].every((x) => o.surum[x] != null), ad = (x: string) => x.replace(/^TLSv1$/, "TLS 1.0").replace("TLSv", "TLS ");
  r.push(!eski.length && !biliniyor ? olculemedi("tls", "TL-03", "Eski TLS sürümleri") : kontrol("tls", "TL-03", "Eski TLS sürümleri", "orta", eski.length ? 0 : 5, 5, { durum: eski.length ? `${eski.map(ad).join(" ve ")} açık` : "Kapalı", kanit: Object.entries(o.surum).map(([k, v]) => `${ad(k)}: ${v === null ? "ölçülemedi" : v ? "kabul ediliyor" : "reddediliyor"}`), etki: "Bu sürümler kullanımdan kaldırıldı ve bilinen zayıflıkları var.", cozum: "En düşük sürümü TLS 1.2 yapın.", kaynak: "RFC 8996" }));
  const uc = o.surum["TLSv1.3"];
  r.push(uc == null ? olculemedi("tls", "TL-04", "TLS 1.3 desteği") : kontrol("tls", "TL-04", "TLS 1.3 desteği", "dusuk", uc ? 2 : 0, 2, { durum: uc ? "Destekleniyor" : "Desteklenmiyor", etki: "TLS 1.3 daha hızlı bağlanır ve zayıf şifre takımlarını tümüyle dışarıda bırakır.", cozum: "Sunucuda TLS 1.3'ü etkinleştirin.", kaynak: "RFC 8446" }));
  const zayif = s?.bit ? (s.egri ? s.bit < 256 : s.bit < 2048) : null;
  r.push(zayif === null ? olculemedi("tls", "TL-05", "Sertifika anahtarı") : kontrol("tls", "TL-05", "Sertifika anahtarı", "orta", zayif ? 0 : 1, 1, { durum: `${s!.egri ? `ECDSA ${s!.egri}` : "RSA"}, ${s!.bit} bit`, etki: "Kısa anahtar kırılabilir.", cozum: "En az RSA 2048 veya ECDSA P-256 anahtarla yeni sertifika alın.", kaynak: "CWE-326" }));
  return r;
}

/* ---------- Web ---------- */
export type Sayfa = { basliklar: Record<string, string | undefined>; cerezler: string[]; govde: string; konak: string; html: boolean };
const HTML_KAYNAK = /<(script|link|img|iframe|source|video|audio|object|embed|form)\b([^>]{0,2000})>/gi;
export function sayfaCoz(s: Sayfa) {
  const karisik = new Set<string>(), disKonak = new Set<string>(), sriYok = new Set<string>();
  for (const [, ad, oz] of s.govde.matchAll(HTML_KAYNAK)) {
    const e = ad.toLowerCase(), u = oz.match(/\b(?:src|href|action|data)\s*=\s*["']?([^"'\s>]{1,500})/i)?.[1];
    if (!u) continue;
    if (e === "link" && !/\brel\s*=\s*["']?[^"'>]*(stylesheet|preload|icon|manifest)/i.test(oz)) continue;
    let k: URL; try { k = new URL(u, `https://${s.konak}/`); } catch { continue; }
    if (k.protocol === "http:") karisik.add(`${e}: ${kes(k.href, 120)}`);
    if (/^https?:$/.test(k.protocol) && k.hostname !== s.konak && e !== "form") {
      disKonak.add(k.hostname);
      if ((e === "script" || (e === "link" && /stylesheet/i.test(oz))) && !/\bintegrity\s*=/i.test(oz)) sriYok.add(kes(k.origin + k.pathname, 120));
    }
  }
  const uretici = s.govde.match(/<meta[^>]{0,200}name\s*=\s*["']generator["'][^>]{0,200}>/i)?.[0].match(/content\s*=\s*["']([^"']{1,100})/i)?.[1];
  return { karisik: [...karisik], disKonak: [...disKonak].sort(), sriYok: [...sriYok], uretici };
}
export function webKontrol(s: Sayfa | null): Kontrol[] {
  const adlar: [string, string][] = [["WB-01", "HSTS"], ["WB-02", "İçerik güvenlik politikası (CSP)"], ["WB-03", "Çerçeve koruması"], ["WB-04", "İçerik türü koruması"], ["WB-05", "Yönlendiren bilgisi"], ["WB-06", "Tarayıcı izinleri"], ["WB-07", "Çerez güvenliği"], ["WB-08", "Şifresiz içerik"], ["WB-09", "Yazılım sürümü sızıntısı"], ["WB-10", "Dış betik bütünlüğü"], ["WB-11", "Kaynaklar arası erişim (CORS)"]];
  if (!s) return adlar.map(([k, a]) => olculemedi("web", k, a));
  const b = s.basliklar, r: Kontrol[] = [], y = (i: number, onem: Onem, p: number, t: number, ek: Ek) => r.push(kontrol("web", adlar[i][0], adlar[i][1], onem, p, t, ek));
  const goster = (ad: string) => [b[ad] ? `${ad}: ${kes(b[ad]!)}` : `${ad} başlığı yok`];
  const omur = Number(b["strict-transport-security"]?.match(/max-age\s*=\s*"?(\d+)/i)?.[1] ?? 0);
  y(0, "orta", omur >= 15552000 ? 5 : omur > 0 ? 2 : 0, 5, { durum: omur >= 15552000 ? `Açık, ${Math.round(omur / 86400)} gün` : omur > 0 ? `Süresi kısa, ${Math.round(omur / 86400)} gün` : "Yok", kanit: goster("strict-transport-security"), etki: "Tarayıcıya siteyi hep HTTPS ile açmasını söyler. Yoksa ilk istek şifresiz gidebilir.", cozum: "Strict-Transport-Security başlığını en az 6 ay süreyle ekleyin.", kaynak: "RFC 6797" });
  const csp = b["content-security-policy"], gevsek = !!csp && ((/'unsafe-inline'|'unsafe-eval'/.test(csp.match(/script-src[^;]*/i)?.[0] ?? csp.match(/default-src[^;]*/i)?.[0] ?? "") && !/'nonce-|'sha(256|384|512)-|'strict-dynamic'/.test(csp)) || !/(script|default)-src/i.test(csp));
  y(1, csp ? "dusuk" : "orta", !csp ? 0 : gevsek ? 4 : 6, 6, { durum: !csp ? (b["content-security-policy-report-only"] ? "Yalnızca rapor modunda" : "Yok") : gevsek ? "Var, ama betik kuralı gevşek" : "Açık", kanit: goster("content-security-policy"), etki: "Sayfaya sızdırılan zararlı betiğin çalışmasını zorlaştırır.", cozum: csp ? "Satır içi betikleri nonce veya hash ile tanımlayın, 'unsafe-inline' ifadesini kaldırın." : "Önce rapor modunda deneyin, sorun yoksa zorunlu hâle getirin.", kaynak: "OWASP Secure Headers, CWE-693" });
  const cerceve = /frame-ancestors/i.test(csp ?? "") || /deny|sameorigin/i.test(b["x-frame-options"] ?? "");
  y(2, "orta", cerceve ? 3 : 0, 3, { durum: cerceve ? "Açık" : "Yok", kanit: goster("x-frame-options"), etki: "Site başka bir sayfanın içine gizlenip kullanıcı fark etmeden tıklatılabilir.", cozum: "CSP'ye frame-ancestors 'self' ekleyin.", kaynak: "CWE-1021" });
  const ns = /nosniff/i.test(b["x-content-type-options"] ?? "");
  y(3, "dusuk", ns ? 2 : 0, 2, { durum: ns ? "Açık" : "Yok", kanit: goster("x-content-type-options"), etki: "Tarayıcı dosya türünü tahmin ederse yüklenen bir dosya betik gibi çalışabilir.", cozum: "X-Content-Type-Options: nosniff ekleyin.", kaynak: "CWE-430" });
  const rp = b["referrer-policy"], rpi = !!rp && !/unsafe-url/i.test(rp);
  y(4, "dusuk", rpi ? 1 : 0, 1, { durum: rpi ? "Sınırlı" : rp ? "Tam adresi paylaşıyor" : "Kural yok", kanit: goster("referrer-policy"), etki: "Sayfa adreslerindeki bilgiler dış sitelere taşınabilir.", cozum: "Referrer-Policy: strict-origin-when-cross-origin ekleyin.", kaynak: "CWE-200" });
  y(5, "dusuk", b["permissions-policy"] ? 1 : 0, 1, { durum: b["permissions-policy"] ? "Tanımlı" : "Yok", kanit: goster("permissions-policy"), etki: "Kamera, mikrofon ve konum gibi özellikleri hangi sayfaların kullanabileceğini sınırlar.", cozum: "Kullanmadığınız özellikleri Permissions-Policy ile kapatın.", kaynak: "OWASP Secure Headers" });
  /* Kanıtta çerezin yalnızca adı ve eksiği yazar, değeri yazılmaz. */
  const cerez = s.cerezler.map((c) => ({ ad: kes(c.split("=")[0].trim(), 60), eksik: [/;\s*secure/i.test(c) ? "" : "Secure", /;\s*httponly/i.test(c) ? "" : "HttpOnly", /;\s*samesite\s*=/i.test(c) ? "" : "SameSite"].filter(Boolean) })), kotu = cerez.filter((c) => c.eksik.includes("Secure")), az = cerez.filter((c) => c.eksik.length);
  y(6, kotu.length ? "orta" : "dusuk", kotu.length ? 0 : az.length ? 2 : 3, 3, { durum: !cerez.length ? "Ana sayfada çerez bırakılmıyor" : az.length ? `${cerez.length} çerezin ${az.length} tanesinde eksik koruma` : `${cerez.length} çerezin hepsi korunuyor`, kanit: az.length ? az.map((c) => `${c.ad}: ${c.eksik.join(", ")} eksik`) : undefined, etki: "Korumasız çerez çalınabilir veya başka siteden gelen isteklerle gönderilebilir.", cozum: "Oturum çerezlerine Secure, HttpOnly ve SameSite ekleyin. Betiğin okuması gereken çerezlerde HttpOnly aranmaz.", kaynak: "CWE-614, CWE-1004" });
  const h = s.html ? sayfaCoz(s) : null;
  if (!h) r.push(olculemedi("web", "WB-08", "Şifresiz içerik", "Ana sayfa HTML döndürmedi"));
  else y(7, "orta", h.karisik.length ? 0 : 3, 3, { durum: h.karisik.length ? `${h.karisik.length} öğe HTTP ile çağrılıyor` : "Bulunmadı", kanit: h.karisik.length ? h.karisik.slice(0, 12) : undefined, etki: "HTTPS sayfasında şifresiz çağrılan içerik yolda değiştirilebilir.", cozum: "Bağlantıları HTTPS yapın.", kaynak: "CWE-311" });
  const surum = (["server", "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version"].map((a) => b[a] && /\d/.test(b[a]!) ? `${a}: ${kes(b[a]!, 120)}` : "").concat(h?.uretici && /\d/.test(h.uretici) ? `generator: ${h.uretici}` : "")).filter(Boolean);
  y(8, "dusuk", surum.length ? 0 : 1, 1, { durum: surum.length ? "Sürüm bilgisi görünüyor" : "Sürüm bilgisi görünmüyor", kanit: surum.length ? surum : undefined, etki: "Sürümü bilen saldırgan, o sürüme ait bilinen açıkları doğrudan dener.", cozum: "Sunucu ve uygulama ayarlarından sürüm bilgisini kapatın.", kaynak: "CWE-200" });
  if (!h) r.push(olculemedi("web", "WB-10", "Dış betik bütünlüğü", "Ana sayfa HTML döndürmedi"));
  else y(9, "dusuk", h.sriYok.length ? 0 : 1, 1, { durum: h.sriYok.length ? `${h.sriYok.length} dış dosyada bütünlük denetimi yok` : "Denetimsiz dış dosya yok", kanit: h.sriYok.length ? h.sriYok.slice(0, 12) : undefined, etki: "Dış sağlayıcı ele geçirilirse değiştirilen dosya sitenizde çalışır.", cozum: "Sabit sürümlü dosyalara integrity özniteliği ekleyin ya da dosyayı kendi sunucunuzdan verin.", kaynak: "CWE-353" });
  const kotuCors = b["access-control-allow-origin"] === "*" && /true/i.test(b["access-control-allow-credentials"] ?? "");
  y(10, "orta", kotuCors ? 0 : 1, 1, { durum: kotuCors ? "Hatalı yapılandırma" : b["access-control-allow-origin"] === "*" ? "Herkese açık, kimlik bilgisi paylaşılmıyor" : "Sorun görülmedi", kanit: b["access-control-allow-origin"] ? goster("access-control-allow-origin") : undefined, etki: "Yanlış ayar, başka sitelerin veri okumasına yol açabilir.", cozum: "İzin verilen kaynakları tek tek tanımlayın.", kaynak: "CWE-942" });
  return r;
}

/* ---------- Varlıklar ---------- */
export function varlikKontrol(o: { kopuk: string[] | null; ozel: string[]; guvenlikTxt: boolean | null }): Kontrol[] {
  return [
    !o.kopuk ? olculemedi("varlik", "VR-01", "Kopuk alt alan adı kaydı", "Alt alan adı listesi alınamadı") : kontrol("varlik", "VR-01", "Kopuk alt alan adı kaydı", "yuksek", o.kopuk.length ? 0 : 3, 3, { durum: o.kopuk.length ? `${o.kopuk.length} kayıt var olmayan bir hedefi gösteriyor` : "Bulunmadı", kanit: o.kopuk.length ? o.kopuk.slice(0, 12) : undefined, etki: "Boşa düşen hedefi başkası alırsa sizin alt alan adınızda içerik yayınlayabilir. Ele geçirilebilir olduğu ayrıca doğrulanmalıdır.", cozum: "Kullanılmayan CNAME kayıtlarını silin.", kaynak: "CWE-350" }),
    !o.kopuk ? olculemedi("varlik", "VR-02", "İç ağ adresi sızıntısı", "Alt alan adı listesi alınamadı") : kontrol("varlik", "VR-02", "İç ağ adresi sızıntısı", "dusuk", o.ozel.length ? 0 : 1, 1, { durum: o.ozel.length ? `${o.ozel.length} alt alan adı iç ağ adresi gösteriyor` : "Bulunmadı", kanit: o.ozel.length ? o.ozel.slice(0, 12) : undefined, etki: "İç ağ yapınız hakkında dışarıya bilgi verir.", cozum: "İç adresleri yalnızca kurum içi DNS'te tutun.", kaynak: "CWE-200" }),
    o.guvenlikTxt === null ? olculemedi("varlik", "VR-03", "Güvenlik iletişim dosyası") : kontrol("varlik", "VR-03", "Güvenlik iletişim dosyası", "dusuk", o.guvenlikTxt ? 1 : 0, 1, { durum: o.guvenlikTxt ? "security.txt var" : "security.txt yok", etki: "Açık bulan iyi niyetli kişinin size nereden ulaşacağını gösterir.", cozum: "/.well-known/security.txt dosyasında iletişim adresi yayınlayın.", kaynak: "RFC 9116" }),
  ];
}

/* ---------- Not ---------- */
export function notla(kontroller: Kontrol[]): Pick<Rapor, "not" | "puan" | "kisit"> {
  const tavan = kontroller.reduce((t, k) => t + k.tavan, 0), toplam = kontroller.reduce((t, k) => t + k.puan, 0);
  if (tavan < 55) return { not: "?", puan: 0, kisit: "Yeterli ölçüm alınamadığı için not verilmedi." };
  let puan = Math.round((toplam / tavan) * 100), kisit: string | undefined;
  if (kontroller.some((k) => k.kod === "TL-01" && k.sonuc === "kaldi") && puan > 55) { puan = 55; kisit = "Sertifika geçersiz olduğu için not en fazla D olabilir."; }
  if (kontroller.some((k) => (["DR-01", "DR-02", "DR-06", "AA-01"].includes(k.kod)) && k.sonuc === "kaldi") && puan > 40) { puan = 40; kisit = "Gizli bilgi açıkta olduğu için not en fazla E olabilir."; }
  if (kontroller.some((k) => ["ET-01", "ET-02", "ET-03", "ET-06", "IE-02", "IE-03"].includes(k.kod) && k.sonuc === "kaldi") && puan > 40) { puan = 40; kisit = "Uygulamada ciddi bir açık belirtisi olduğu için not en fazla E olabilir."; }
  return { not: puan >= 90 ? "A" : puan >= 75 ? "B" : puan >= 60 ? "C" : puan >= 45 ? "D" : puan >= 30 ? "E" : "F", puan, kisit };
}
