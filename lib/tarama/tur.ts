export type Sonuc = "gecti" | "uyari" | "kaldi" | "olculemedi" | "bilgi";
export type Onem = "yuksek" | "orta" | "dusuk" | "bilgi";
export type ModulKod = "dns" | "eposta" | "tls" | "web" | "varlik" | "altyapi" | "derin";
export type Kontrol = { kod: string; modul: ModulKod; ad: string; sonuc: Sonuc; onem: Onem; puan: number; tavan: number; durum: string; kanit?: string[]; etki?: string; cozum?: string; kaynak?: string };
export type Varlik = { ad: string; ip: string[]; hedef?: string; durum: "acik" | "yok" | "kopuk" | "ozel" };
export type Bilgi = { baslik: string; satir: [string, string][] };
export type Rapor = { alan: string; konak: string; not: string; puan: number; zaman: string; sureMs: number; derin: boolean; kontroller: Kontrol[]; varliklar: Varlik[]; varlikNotu: string; bilgiler: Bilgi[]; kisit?: string };
export type Olay =
  | { t: "gunluk"; m: ModulKod | "sistem"; ms: number; metin: string }
  | { t: "modul"; m: ModulKod; durum: "basladi" | "bitti"; ms: number; kontrol?: number; sorun?: number }
  | { t: "rapor"; rapor: Rapor }
  | { t: "hata"; metin: string };

export type OnayDurumu = { kok: string; ad: string; deger: string; onayli: boolean };
export const DERIN_MODUL: { kod: ModulKod; ad: string; aciklama: string } = { kod: "derin", ad: "Derin tarama", aciklama: "Açık kalmış dosyalar, eski kitaplıklar, gömülü anahtarlar" };
export const MODULLER: { kod: ModulKod; ad: string; aciklama: string }[] = [
  { kod: "dns", ad: "Alan adı ve DNS", aciklama: "DNSSEC, sertifika yetkisi, ad sunucusu yedekliliği" },
  { kod: "eposta", ad: "E-posta güvenliği", aciklama: "SPF, DMARC, DKIM, iletim şifrelemesi" },
  { kod: "tls", ad: "Şifreleme ve sertifika", aciklama: "TLS sürümleri, sertifika, anahtar, yönlendirme" },
  { kod: "web", ad: "Web uygulaması", aciklama: "Güvenlik başlıkları, çerezler, dış kaynaklar" },
  { kod: "varlik", ad: "Dış varlıklar", aciklama: "Sertifika kayıtlarından alt alan adları, kopuk kayıtlar" },
  { kod: "altyapi", ad: "Altyapı", aciklama: "IP adresi, ağ sahibi, ülke, IPv6" },
];
