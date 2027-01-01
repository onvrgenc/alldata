/* AD SIEM ortak kayıt biçimi. Her kaynak kendi kaydını bu alanlara çevirir. */
export const TUR = {
  giris_hata: { ad: "Hatalı giriş", kaynak: "AD Center girişi", onem: "Orta" },
  giris_kilit: { ad: "Sınıra takılan giriş", kaynak: "AD Center girişi", onem: "Orta" },
  giris_ok: { ad: "Başarılı giriş", kaynak: "AD Center girişi", onem: "Bilgi" },
  cikis: { ad: "Çıkış", kaynak: "AD Center girişi", onem: "Bilgi" },
  tuzak: { ad: "Tuzak adrese istek", kaynak: "Tuzak adresler", onem: "Düşük" },
  panel_ret: { ad: "Reddedilen panel isteği", kaynak: "AD Center", onem: "Düşük" },
  tarama: { ad: "Tarama başlatıldı", kaynak: "AD Scanner", onem: "Bilgi" },
  deneme: { ad: "Deneme kaydı", kaynak: "AD SIEM", onem: "Bilgi" },
} as const;
export type Tur = keyof typeof TUR;
export type Onem = "Kritik" | "Yüksek" | "Orta" | "Düşük" | "Bilgi";

/* zaman: ms. iz: adresin anahtarlı özeti, aynı adresin kayıtlarını eşlemek içindir. ip: son bölümü silinmiş adres. */
export type Kayit = { id: number; zaman: number; tur: Tur; iz: string; ip: string; ulke: string; hedef: string; ajan: string };
export type UyariDurum = "Açık" | "İnceleniyor" | "Çözüldü";
export type Uyari = { id: number; kural: string; baslik: string; onem: Onem; durum: UyariDurum; ilk: number; son: number; adet: number; iz: string; ip: string; ozet: string };
export type Kural = { kod: string; ad: string; kosul: string; onem: Onem; etkin: boolean };

/* Gerçek sitede bulunmayan, yalnızca açık arayan botların istediği adresler: [kısa ad, açıklama, yollar] */
export const TUZAKLAR: [string, string, string[]][] = [
  ["ayar-dosyasi", "Ayar dosyası (.env)", ["/.env", "/.env.:ek", "/api/.env", "/config.json"]],
  ["kaynak-kod", "Kaynak kod deposu (.git)", ["/.git/:yol*", "/.svn/:yol*"]],
  ["wp-giris", "WordPress girişi", ["/wp-login.php", "/wp-admin/:yol*", "/xmlrpc.php"]],
  ["wp-dosya", "WordPress dosyaları", ["/wp-includes/:yol*", "/wp-content/:yol*", "/wp-config.php", "/wp-json/:yol*"]],
  ["veritabani", "Veritabanı paneli", ["/phpmyadmin/:yol*", "/pma/:yol*", "/adminer.php"]],
  ["yonetici", "Yönetici sayfası", ["/admin/:yol*", "/administrator/:yol*", "/cgi-bin/:yol*"]],
  ["yedek", "Yedek dosyası", ["/backup.zip", "/backup.sql", "/dump.sql", "/db.sql"]],
  ["sunucu-durumu", "Sunucu durum sayfası", ["/phpinfo.php", "/info.php", "/server-status", "/actuator/:yol*"]],
];
export const tuzakAdi = (k: string) => TUZAKLAR.find((t) => t[0] === k)?.[1];
