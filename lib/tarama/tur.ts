export type Sonuc = "gecti" | "uyari" | "kaldi" | "olculemedi" | "bilgi";
export type Onem = "yuksek" | "orta" | "dusuk" | "bilgi";
export type ModulKod = "dns" | "eposta" | "tls" | "web" | "varlik" | "altyapi" | "kesif" | "dosya" | "yazilim" | "altalan" | "etkin" | "oturum";
export type Kontrol = { kod: string; modul: ModulKod; ad: string; sonuc: Sonuc; onem: Onem; puan: number; tavan: number; durum: string; kanit?: string[]; etki?: string; cozum?: string; kaynak?: string };
export type Varlik = { ad: string; ip: string[]; hedef?: string; durum: "acik" | "yok" | "kopuk" | "ozel" };
export type Bilgi = { baslik: string; satir: [string, string][] };
export type Sayfa = { yol: string; durum: number; baslik: string; form: number; ic?: boolean };
export type Giris = { adres: string; sistem?: string };
/* Oturum açıldıktan sonra elde edilen ek sonuç; ana raporla panelde birleştirilir. */
export type OturumSonuc = { kontroller: Kontrol[]; sayfalar: Sayfa[]; bilgiler: Bilgi[] };
export type Rapor = { alan: string; konak: string; not: string; puan: number; zaman: string; sureMs: number; derin: boolean; kontroller: Kontrol[]; varliklar: Varlik[]; varlikNotu: string; bilgiler: Bilgi[]; sayfalar: Sayfa[]; girisler: Giris[]; icTarandi?: boolean; kisit?: string };
export type Olay =
  | { t: "gunluk"; m: ModulKod | "sistem"; ms: number; metin: string }
  | { t: "modul"; m: ModulKod; durum: "basladi" | "bitti"; ms: number; kontrol?: number; sorun?: number }
  | { t: "rapor"; rapor: Rapor }
  | { t: "oturum"; sonuc: OturumSonuc }
  | { t: "nabiz" }
  | { t: "hata"; metin: string };

export type OnayDurumu = { kok: string; ad: string; deger: string; onayli: boolean };
export const DERIN_MODULLER: { kod: ModulKod; ad: string; aciklama: string }[] = [
  { kod: "kesif", ad: "Site gezintisi", aciklama: "150 sayfaya kadar formlar, çerezler, giriş ekranları, kişisel veri" },
  { kod: "etkin", ad: "Etkin testler", aciklama: "Adres parametrelerinde XSS, SQL, şablon, yönlendirme ve açık API denemesi" },
  { kod: "dosya", ad: "Açık kalmış dosyalar", aciklama: "120'den fazla adres: ayar, yedek, döküm, yönetim ekranı" },
  { kod: "yazilim", ad: "Yazılım ve CVE", aciklama: "Kitaplık, sunucu ve eklenti sürümleri, güncel açık kayıtları" },
  { kod: "altalan", ad: "Alt alan taraması", aciklama: "15 alt alan adına kadar sertifika, açık dosya, test ortamı" },
];
/* Giriş bilgisi verilince çalışan ikinci aşama */
export const OTURUM_MODUL: { kod: ModulKod; ad: string; aciklama: string } = { kod: "oturum", ad: "Oturumla tarama", aciklama: "Verdiğiniz hesapla girer, içerideki sayfaları ve yetki denetimini inceler" };
export const MODULLER: { kod: ModulKod; ad: string; aciklama: string }[] = [
  { kod: "dns", ad: "Alan adı ve DNS", aciklama: "DNSSEC, sertifika yetkisi, ad sunucusu yedekliliği" },
  { kod: "eposta", ad: "E-posta güvenliği", aciklama: "SPF, DMARC, DKIM, iletim şifrelemesi" },
  { kod: "tls", ad: "Şifreleme ve sertifika", aciklama: "TLS sürümleri, sertifika, anahtar, yönlendirme" },
  { kod: "web", ad: "Web uygulaması", aciklama: "Güvenlik başlıkları, çerezler, dış kaynaklar" },
  { kod: "varlik", ad: "Dış varlıklar", aciklama: "Sertifika kayıtlarından alt alan adları, kopuk kayıtlar" },
  { kod: "altyapi", ad: "Altyapı", aciklama: "IP adresi, ağ sahibi, ülke, IPv6" },
];
/* Açık kalmış eski sekme ile yeni sunucunun konuşmasını önler. Modül eklenince kendiliğinden, olay biçimi değişince elle artar. */
export const SURUM = `2:${[...MODULLER, ...DERIN_MODULLER].map((m) => m.kod).join(",")}`;
