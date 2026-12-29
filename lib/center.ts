/* AD Center ekranlarının tanımı ve örnek verisi. Hiçbir satır gerçek bir kuruma ait değildir:
   adresler belgeleme için ayrılmış aralıklardan, alan adları .example uzantısından seçildi. */
export type Tip = "kod" | "durum" | "anahtar" | "puan";
export type Kolon = [ad: string, tip?: Tip];
export type Eylem = { ad: string; kolon: number; deger: string; ne?: string[] };
export type Tablo = { ad: string; kolon: Kolon[]; satir: string[][]; suz?: number; ekle?: string; eylem?: Eylem[]; iz?: Record<string, [string, string][]> };
export type Ozel = "harita" | "portlar" | "hatlar" | "isi";
export type Bolum = {
  yol: string; ad: string; ikon: string; ozet: string;
  sayi?: [ad: string, deger: string, not?: string][];
  saatlik?: { ad: string; birim: string; veri: number[] };
  dagilim?: { ad: string; veri: [string, number][] };
  ozel?: Ozel; tablo: Tablo[];
};

export type Ton = "kotu" | "uyari" | "iyi" | "bilgi";
const TON: Record<Ton, string[]> = {
  kotu: ["Kritik", "Yüksek", "Arızalı", "Kesik", "Engellendi", "Reddedildi", "Süresi doldu", "Tıkladı", "Başarısız", "Kilitli", "Engelle", "Yanıt yok"],
  uyari: ["Orta", "Onay bekliyor", "Uyarı", "İnceleniyor", "Bekliyor", "Yavaş", "Karantinada", "Yeni", "Açık", "Taslak", "Hazırlanıyor", "Askıda", "Sınırla", "Sürüyor", "Eski sürüm"],
  iyi: ["Çalışıyor", "Çözüldü", "Düzeltildi", "Onaylı", "Bağlı", "İzin ver", "Hazır", "Başarılı", "Tamamlandı", "Bildirdi", "Etkin", "Güncel", "Temiz", "Gönderildi"],
  bilgi: [],
};
export const ton = (d: string): Ton => (Object.keys(TON) as Ton[]).find((t) => TON[t].includes(d)) ?? "bilgi";

export const KAYNAK: [ulke: string, enlem: number, boylam: number, deneme: number][] = [
  ["Hollanda", 52.3, 4.9, 3184], ["ABD", 39, -77.5, 2710], ["Singapur", 1.3, 103.8, 1932], ["Almanya", 50.1, 8.7, 1406], ["Brezilya", -23.5, -46.6, 981], ["Hindistan", 19.1, 72.9, 764], ["Vietnam", 10.8, 106.7, 512], ["Güney Afrika", -26.2, 28, 208],
];

export const SITE_PUAN: [string, number][] = [["www.kurum.example", 91], ["basvuru.kurum.example", 84], ["eposta.kurum.example", 72], ["arsiv.kurum.example", 58], ["test.kurum.example", 43]];

export const HATLAR: [nokta: string, hat: string, gecikme: string, saat: string][] = [
  ["Merkez", "Fiber", "4 ms", "111111111111111111111111"], ["Merkez", "Yedek fiber", "7 ms", "111111111111111111111111"],
  ["Ankara şube", "Fiber", "9 ms", "111111110011111111111111"], ["Ankara şube", "Mobil", "38 ms", "111111111111111112211111"],
  ["İzmir şube", "Fiber", "12 ms", "111111111111111111111111"], ["İzmir şube", "Mobil", "44 ms", "111111111111221111111111"],
  ["Erzurum depo", "Radyolink", "61 ms", "111221111112211111122222"], ["Erzurum depo", "Mobil", "Yok", "111111111111111111100000"],
];

const EYLEM_BULGU: Eylem[] = [{ ad: "Düzeltildi olarak işaretleyin", kolon: 3, deger: "Düzeltildi", ne: ["Açık", "Kabul edildi"] }, { ad: "Riski kabul edin", kolon: 3, deger: "Kabul edildi", ne: ["Açık"] }, { ad: "Yeniden açın", kolon: 3, deger: "Açık", ne: ["Düzeltildi", "Kabul edildi"] }];

export const GRUPLAR: { ad: string; bolum: Bolum[] }[] = [
  { ad: "Genel", bolum: [
    { yol: "", ad: "Genel bakış", ikon: "durum", ozet: "Bütün ürünlerden gelen durum, son 24 saat.", ozel: "harita",
      sayi: [["Engellenen istek", "11.697", "son 24 saat"], ["Açık olay", "4", "1 kritik"], ["Açık bulgu", "7", "2 yüksek"], ["Çevrimiçi cihaz", "412", "toplam 415"]],
      saatlik: { ad: "Saatlik engellenen istek", birim: "istek", veri: [310, 284, 252, 231, 268, 301, 344, 402, 471, 520, 498, 466, 488, 512, 561, 604, 640, 702, 1184, 842, 610, 498, 402, 307] }, tablo: [] },
    { yol: "olaylar", ad: "Olaylar", ikon: "olay", ozet: "İlişkili uyarılar tek olayda toplanır, sorumlusuna atanır.",
      sayi: [["Kritik", "1"], ["Atanmamış", "1"], ["Ortalama ilk yanıt", "6 dk"], ["Bu hafta kapanan", "23"]],
      tablo: [{ ad: "Olaylar", suz: 2, kolon: [["Olay"], ["No", "kod"], ["Önem", "durum"], ["Durum", "durum"], ["Kaynak"], ["Sorumlu"], ["Başlangıç"]],
        satir: [
          ["Yönetici hesabına parola denemesi", "OL-1042", "Kritik", "İnceleniyor", "AD SIEM", "E. Demir", "Bugün 18:04"],
          ["Kat 3 anahtarı yanıt vermiyor", "OL-1041", "Yüksek", "Açık", "AD Switch", "Atanmadı", "Bugün 17:32"],
          ["Başvuru sitesine veritabanı komutu denemesi", "OL-1040", "Orta", "İnceleniyor", "AD WAF", "S. Kaya", "Bugün 14:18"],
          ["Yeni konumdan VPN bağlantısı", "OL-1039", "Orta", "Açık", "AD VPN", "O. Yılmaz", "Bugün 11:47"],
          ["Muhasebe ağında tanınmayan cihaz", "OL-1038", "Düşük", "Çözüldü", "AD NAC", "S. Kaya", "Dün 16:20"],
          ["Erzurum depo hattı kesildi", "OL-1037", "Yüksek", "Çözüldü", "AD SD-WAN", "E. Demir", "Dün 09:05"],
        ],
        eylem: [{ ad: "Olayı üstlenin", kolon: 3, deger: "İnceleniyor", ne: ["Açık"] }, { ad: "Çözüldü olarak kapatın", kolon: 3, deger: "Çözüldü", ne: ["Açık", "İnceleniyor"] }, { ad: "Yeniden açın", kolon: 3, deger: "Açık", ne: ["Çözüldü"] }],
        iz: {
          "OL-1042": [["18:04", "203.0.113.24 adresinden 5 dakikada 214 hatalı giriş"], ["18:05", "AD WAF adresi 24 saatliğine engelledi"], ["18:07", "Aynı kullanıcı adı AD VPN üzerinde de denendi"], ["18:09", "İki uyarı tek olayda birleştirildi"], ["18:15", "E. Demir olayı üstlendi, hesabın parolası yenilendi"]],
          "OL-1041": [["17:32", "sw-kat3 üç yoklamaya yanıt vermedi"], ["17:33", "Bağlı 3 cihazın bağlantısı kesildi"], ["17:34", "Güç kaynağı uyarısı bulundu"]],
          "OL-1040": [["14:18", "/basvuru/ara adresine 37 zararlı istek geldi"], ["14:18", "İsteklerin tamamı WAF-104 kuralıyla durduruldu"], ["14:30", "S. Kaya uygulama kayıtlarını incelemeye aldı"]],
          "OL-1039": [["11:47", "o.yilmaz hesabı ilk kez farklı bir ülkeden bağlandı"], ["11:48", "İkinci doğrulama adımı istendi"]],
        } }] },
    { yol: "varliklar", ad: "Varlıklar", ikon: "varlik", ozet: "Kurumun sunucu, uygulama ve ağ cihazlarının tek listesi.",
      sayi: [["Toplam varlık", "543"], ["İnternete açık", "14"], ["Sahibi belirsiz", "6"], ["Destek süresi biten", "3"]],
      tablo: [{ ad: "Varlıklar", suz: 1, ekle: "Varlık ekleyin", kolon: [["Ad", "kod"], ["Tür"], ["Adres", "kod"], ["Sorumlu birim"], ["Önem"], ["Durum", "durum"]], satir: [
        ["www.kurum.example", "Web sitesi", "192.0.2.10", "Kurumsal iletişim", "Yüksek önem", "Çalışıyor"], ["basvuru.kurum.example", "Web sitesi", "192.0.2.14", "Bilgi işlem", "Yüksek önem", "Çalışıyor"], ["db-01", "Sunucu", "10.20.1.11", "Bilgi işlem", "Yüksek önem", "Çalışıyor"], ["dosya-02", "Sunucu", "10.20.1.24", "Bilgi işlem", "Normal", "Eski sürüm"], ["sw-kat3", "Anahtar", "10.20.0.13", "Ağ ekibi", "Normal", "Yanıt yok"], ["fw-merkez", "Güvenlik duvarı", "10.20.0.1", "Ağ ekibi", "Yüksek önem", "Çalışıyor"], ["yazici-muh-1", "Yazıcı", "10.20.6.40", "Muhasebe", "Normal", "Eski sürüm"],
      ] }] },
  ] },
  { ad: "Web güvenliği", bolum: [
    { yol: "waf", ad: "AD WAF", ikon: "waf", ozet: "Web uygulamalarına gelen zararlı istekleri durdurur.",
      sayi: [["İncelenen istek", "1,84 mn", "son 24 saat"], ["Engellenen", "8.412"], ["Korunan uygulama", "14"], ["Etkin kural", "5"]],
      dagilim: { ad: "Engelleme nedenleri", veri: [["Otomatik tarama", 3910], ["Parola denemesi", 2145], ["Veritabanı komutu", 1204], ["Betik ekleme", 706], ["Dosya yolu denemesi", 447]] },
      tablo: [
        { ad: "Kurallar", suz: 2, ekle: "Kural ekleyin", kolon: [["Kural"], ["Kod", "kod"], ["İşlem", "durum"], ["Uygulama"], ["Eşleşme"], ["Etkin", "anahtar"]], satir: [["Veritabanı komutu içeren istek", "WAF-104", "Engelle", "Hepsi", "1.204", "1"], ["Betik ekleme denemesi", "WAF-110", "Engelle", "Hepsi", "706", "1"], ["Giriş sayfasında dakikada 10 deneme", "WAF-201", "Sınırla", "basvuru", "2.145", "1"], ["Yönetim yoluna yalnızca iç ağdan erişim", "WAF-220", "Engelle", "www", "318", "1"], ["Kurum taşınabilir istemcisi", "WAF-300", "İzin ver", "api", "44.120", "1"], ["Eski tarayıcı uyarısı", "WAF-410", "Sınırla", "www", "92", "0"]] },
        { ad: "Son istekler", suz: 3, kolon: [["İstek", "kod"], ["Adres", "kod"], ["Neden"], ["Karar", "durum"], ["Saat"]], satir: [["POST /giris", "203.0.113.24", "Parola denemesi", "Engellendi", "18:04"], ["GET /basvuru/ara?q=…", "198.51.100.7", "Veritabanı komutu", "Engellendi", "14:18"], ["GET /.env", "198.51.100.61", "Otomatik tarama", "Engellendi", "14:02"], ["POST /iletisim", "192.0.2.88", "Betik ekleme", "Engellendi", "12:55"], ["GET /api/v1/durum", "192.0.2.140", "Tanımlı istemci", "İzin ver", "12:54"]] },
        { ad: "Uygulamalar", ekle: "Uygulama ekleyin", kolon: [["Uygulama", "kod"], ["Sunucu", "kod"], ["Sertifika bitişi"], ["Koruma", "durum"]], satir: [["www.kurum.example", "192.0.2.10", "14.03.2027", "Etkin"], ["basvuru.kurum.example", "192.0.2.14", "02.04.2027", "Etkin"], ["eposta.kurum.example", "192.0.2.25", "07.01.2027", "Uyarı"], ["api.kurum.example", "192.0.2.30", "19.02.2027", "Etkin"]] },
      ] },
    { yol: "dns", ad: "AD DNS", ikon: "dns", ozet: "Alan adı kayıtları ve değişiklik geçmişi.",
      sayi: [["Alan adı", "3"], ["Kayıt", "86"], ["Günlük sorgu", "412 bin"], ["Ortalama yanıt", "11 ms"]],
      tablo: [
        { ad: "Kayıtlar", suz: 1, ekle: "Kayıt ekleyin", kolon: [["Ad", "kod"], ["Tür"], ["Değer", "kod"], ["Süre"], ["Durum", "durum"]], satir: [["kurum.example", "A", "192.0.2.10", "5 dk", "Etkin"], ["www", "CNAME", "kurum.example", "5 dk", "Etkin"], ["basvuru", "A", "192.0.2.14", "5 dk", "Etkin"], ["kurum.example", "MX", "10 eposta.kurum.example", "1 sa", "Etkin"], ["_dmarc", "TXT", "v=DMARC1; p=reject", "1 sa", "Etkin"], ["eski-portal", "CNAME", "portal.eski.example", "1 sa", "Uyarı"]] },
        { ad: "Değişiklikler", kolon: [["Değişiklik"], ["Kişi"], ["Zaman"], ["Durum", "durum"]], eylem: [{ ad: "Onaylayın", kolon: 3, deger: "Onaylı", ne: ["Onay bekliyor"] }, { ad: "Reddedin", kolon: 3, deger: "Reddedildi", ne: ["Onay bekliyor"] }], satir: [["eski-portal kaydı silinecek", "S. Kaya", "Bugün 15:40", "Onay bekliyor"], ["DMARC kuralı reddet yapıldı", "E. Demir", "Dün 10:12", "Onaylı"], ["api kaydı eklendi", "E. Demir", "24.12.2026", "Onaylı"]] },
      ] },
    { yol: "ddos", ad: "AD DDoS", ikon: "ddos", ozet: "Servisi durdurmaya yönelik yoğun trafiği ayıklar.",
      sayi: [["Şu anki trafik", "1,2 Gb/sn"], ["Ayıklanan", "340 Mb/sn"], ["Bu ay durdurulan", "9 saldırı"], ["En yüksek", "18,4 Gb/sn"]],
      saatlik: { ad: "Saatlik ayıklanan trafik", birim: "Mb/sn", veri: [40, 38, 35, 41, 39, 44, 52, 60, 71, 80, 76, 90, 88, 84, 92, 110, 140, 420, 3800, 1900, 340, 210, 120, 96] },
      tablo: [
        { ad: "Saldırılar", suz: 4, kolon: [["Hedef", "kod"], ["Yöntem"], ["En yüksek"], ["Süre"], ["Durum", "durum"], ["Başlangıç"]], satir: [["www.kurum.example", "HTTP isteği yığma", "3,8 Gb/sn", "42 dk", "Sürüyor", "Bugün 18:02"], ["192.0.2.10", "UDP yansıtma", "18,4 Gb/sn", "11 dk", "Tamamlandı", "21.12.2026"], ["basvuru.kurum.example", "SYN yığma", "6,1 Gb/sn", "26 dk", "Tamamlandı", "14.12.2026"]] },
        { ad: "Koruma profilleri", ekle: "Profil ekleyin", kolon: [["Profil"], ["Eşik"], ["Kapsam"], ["Etkin", "anahtar"]], satir: [["Normal gün", "500 Mb/sn", "Bütün servisler", "1"], ["Başvuru dönemi", "2 Gb/sn", "basvuru", "0"], ["Saldırı altında", "50 Mb/sn", "www", "1"]] },
      ] },
  ] },
  { ad: "Ağ güvenliği", bolum: [
    { yol: "firewall", ad: "AD Firewall", ikon: "firewall", ozet: "Ağlar arası geçiş kuralları. Her kuralın sahibi ve bitiş tarihi vardır.",
      sayi: [["Kural", "46"], ["Onay bekleyen", "2"], ["Süresi dolan", "1"], ["Hiç kullanılmayan", "5"]],
      tablo: [
        { ad: "Kurallar", suz: 6, ekle: "Kural ekleyin", kolon: [["Kural"], ["Kaynak", "kod"], ["Hedef", "kod"], ["Servis"], ["Sahibi"], ["Bitiş"], ["Durum", "durum"], ["Etkin", "anahtar"]], eylem: [{ ad: "Onaylayın", kolon: 6, deger: "Onaylı", ne: ["Onay bekliyor"] }, { ad: "Reddedin", kolon: 6, deger: "Reddedildi", ne: ["Onay bekliyor"] }, { ad: "Süreyi uzatın", kolon: 6, deger: "Onay bekliyor", ne: ["Süresi doldu"] }], satir: [["Web sunucusu yayını", "Her yer", "192.0.2.10", "HTTPS", "E. Demir", "Süresiz", "Onaylı", "1"], ["Uygulama veritabanı erişimi", "10.20.2.0/24", "10.20.1.11", "PostgreSQL", "S. Kaya", "30.06.2027", "Onaylı", "1"], ["Bakım firması erişimi", "198.51.100.40", "10.20.8.5", "RDP", "O. Yılmaz", "28.12.2026", "Süresi doldu", "0"], ["Yedekleme trafiği", "10.20.1.0/24", "10.30.0.8", "SMB", "E. Demir", "Süresiz", "Onaylı", "1"], ["Kamera ağı kayıt cihazı", "10.20.9.0/24", "10.20.1.60", "RTSP", "S. Kaya", "31.12.2027", "Onay bekliyor", "0"], ["Misafir ağı iç ağa kapalı", "10.40.0.0/16", "10.20.0.0/16", "Hepsi", "E. Demir", "Süresiz", "Onaylı", "1"]] },
        { ad: "Ağ bölümleri", ekle: "Bölüm ekleyin", kolon: [["Bölüm"], ["Aralık", "kod"], ["Cihaz"], ["Dışarı çıkış", "durum"]], satir: [["Sunucular", "10.20.1.0/24", "38", "Sınırla"], ["Kullanıcılar", "10.20.4.0/22", "296", "İzin ver"], ["Kamera", "10.20.9.0/24", "44", "Engelle"], ["Misafir", "10.40.0.0/16", "37", "İzin ver"]] },
      ] },
    { yol: "vpn", ad: "AD VPN", ikon: "vpn", ozet: "Uzaktan bağlanan kişiler ve erişebildikleri uygulamalar.",
      sayi: [["Bağlı kişi", "5"], ["Yetkili kişi", "61"], ["İki adımlı doğrulama", "%100"], ["Reddedilen deneme", "17"]],
      tablo: [
        { ad: "Oturumlar", suz: 4, kolon: [["Kişi"], ["Konum"], ["Cihaz"], ["Süre"], ["Durum", "durum"]], eylem: [{ ad: "Oturumu kesin", kolon: 4, deger: "Kesik", ne: ["Bağlı", "Bekliyor"] }], satir: [["A. Şahin", "Ankara", "Dizüstü, güncel", "3 sa 12 dk", "Bağlı"], ["M. Aydın", "İzmir", "Dizüstü, güncel", "1 sa 40 dk", "Bağlı"], ["Z. Koç", "Bursa", "Telefon, güncel", "26 dk", "Bağlı"], ["O. Yılmaz", "Yurt dışı", "Dizüstü, tanınmıyor", "2 dk", "Bekliyor"], ["Bakım firması", "İstanbul", "Dizüstü, güncel", "48 dk", "Bağlı"]] },
        { ad: "Erişim grupları", ekle: "Grup ekleyin", kolon: [["Grup"], ["Uygulamalar"], ["Kişi"], ["Saat"], ["Etkin", "anahtar"]], satir: [["Bilgi işlem", "Hepsi", "8", "Her zaman", "1"], ["Muhasebe", "Muhasebe, dosya sunucusu", "12", "07:00-20:00", "1"], ["Saha ekibi", "İş emri", "38", "Her zaman", "1"], ["Bakım firması", "Kamera kayıt cihazı", "3", "09:00-18:00", "1"]] },
      ] },
    { yol: "sd-wan", ad: "AD SD-WAN", ikon: "sdwan", ozet: "Şube hatları ve kesintide yedek hatta geçiş.", ozel: "hatlar",
      sayi: [["Nokta", "4"], ["Hat", "8"], ["Kesik hat", "1"], ["Yedek hatta geçiş", "2", "son 24 saat"]],
      tablo: [{ ad: "Yönlendirme kuralları", ekle: "Kural ekleyin", kolon: [["Uygulama"], ["Öncelikli hat"], ["Yedek"], ["Geçiş koşulu"], ["Etkin", "anahtar"]], satir: [["Sesli görüşme", "Fiber", "Mobil", "Gecikme 80 ms üstü", "1"], ["Kurumsal uygulamalar", "Fiber", "Mobil", "Hat kesintisi", "1"], ["Yedekleme", "Fiber", "Yok", "Yalnızca gece", "1"], ["Misafir ağı", "Mobil", "Yok", "Yok", "0"]] }] },
  ] },
  { ad: "Ağ altyapısı", bolum: [
    { yol: "switch", ad: "AD Switch", ikon: "switch", ozet: "Kenar ve omurga anahtarları, port durumu.", ozel: "portlar",
      sayi: [["Anahtar", "38"], ["Kullanılan port", "1.106"], ["Arızalı", "1"], ["Güncelleme bekleyen", "4"]],
      tablo: [{ ad: "Anahtarlar", suz: 4, ekle: "Anahtar ekleyin", kolon: [["Anahtar", "kod"], ["Konum"], ["Port"], ["Yazılım", "kod"], ["Durum", "durum"]], satir: [["sw-omurga-1", "Sistem odası", "24", "4.2.1", "Çalışıyor"], ["sw-omurga-2", "Sistem odası", "24", "4.2.1", "Çalışıyor"], ["sw-kat1", "Kat 1", "48", "4.2.1", "Çalışıyor"], ["sw-kat2", "Kat 2", "48", "4.1.8", "Eski sürüm"], ["sw-kat3", "Kat 3", "48", "4.2.1", "Yanıt yok"], ["sw-depo", "Erzurum depo", "24", "4.1.8", "Eski sürüm"]] }] },
    { yol: "wifi", ad: "AD Wi-Fi", ikon: "wifi", ozet: "Kablosuz ağlar, erişim noktaları ve bağlı cihazlar.",
      sayi: [["Erişim noktası", "64"], ["Bağlı cihaz", "238"], ["Misafir", "37"], ["Yoğun nokta", "2"]],
      dagilim: { ad: "Noktalara göre bağlı cihaz", veri: [["Kat 1 toplantı salonu", 52], ["Kat 2 açık ofis", 47], ["Giriş", 31], ["Kat 3 koridor", 22], ["Yemekhane", 14]] },
      tablo: [
        { ad: "Ağlar", ekle: "Ağ ekleyin", kolon: [["Ağ adı"], ["Kimler için"], ["Doğrulama"], ["Cihaz"], ["Etkin", "anahtar"]], satir: [["Kurum", "Personel", "Kişisel hesap", "188", "1"], ["Kurum Misafir", "Ziyaretçi", "SMS kodu", "37", "1"], ["Kurum Cihaz", "Yazıcı ve ekranlar", "Cihaz sertifikası", "13", "1"], ["Etkinlik", "Geçici", "Ortak parola", "0", "0"]] },
        { ad: "Erişim noktaları", suz: 4, kolon: [["Nokta", "kod"], ["Konum"], ["Cihaz"], ["Kanal"], ["Durum", "durum"]], satir: [["ap-101", "Kat 1 toplantı salonu", "52", "36", "Yavaş"], ["ap-204", "Kat 2 açık ofis", "47", "44", "Yavaş"], ["ap-001", "Giriş", "31", "1", "Çalışıyor"], ["ap-302", "Kat 3 koridor", "22", "6", "Çalışıyor"], ["ap-010", "Yemekhane", "14", "11", "Çalışıyor"]] },
      ] },
    { yol: "nac", ad: "AD NAC", ikon: "nac", ozet: "Ağa bağlanan her cihaz tanınana kadar ayrı ağda bekler.",
      sayi: [["Tanınan cihaz", "412"], ["Karantinada", "2"], ["Onay bekleyen", "1"], ["Bugün ilk kez görülen", "3"]],
      tablo: [
        { ad: "Cihazlar", suz: 4, kolon: [["Cihaz"], ["Adres", "kod"], ["Tür"], ["Bağlandığı yer"], ["Durum", "durum"]], eylem: [{ ad: "Ağa alın", kolon: 4, deger: "Onaylı", ne: ["Bekliyor", "Karantinada", "Engellendi"] }, { ad: "Karantinaya alın", kolon: 4, deger: "Karantinada", ne: ["Bekliyor", "Onaylı"] }, { ad: "Engelleyin", kolon: 4, deger: "Engellendi", ne: ["Bekliyor", "Karantinada", "Onaylı"] }], satir: [["Bilinmeyen cihaz", "10.20.4.118", "Tespit edilemedi", "sw-kat2, port 17", "Karantinada"], ["Ziyaretçi dizüstü", "10.40.0.52", "Dizüstü", "Kurum Misafir", "Bekliyor"], ["muh-pc-04", "10.20.6.14", "Masaüstü", "sw-kat1, port 8", "Onaylı"], ["yazici-muh-1", "10.20.6.40", "Yazıcı", "sw-kat1, port 22", "Onaylı"], ["kamera-otopark", "10.20.9.12", "Kamera", "sw-kat1, port 41", "Onaylı"], ["Kişisel yönlendirici", "10.20.4.201", "Ağ cihazı", "sw-kat2, port 30", "Karantinada"]] },
        { ad: "Kabul kuralları", ekle: "Kural ekleyin", kolon: [["Kural"], ["Yapılacak"], ["Etkin", "anahtar"]], satir: [["Güncellemesi 30 günden eski", "Yalnızca güncelleme ağına alınır", "1"], ["Virüs koruması kapalı", "Karantinaya alınır", "1"], ["Kurum dışı cihaz", "Misafir ağına alınır", "1"], ["Ağ cihazı takılırsa", "Port kapatılır", "0"]] },
      ] },
  ] },
  { ad: "Tespit ve denetim", bolum: [
    { yol: "scanner", ad: "AD Scanner", ikon: "scanner", ozet: "", tablo: [] },
    { yol: "siteler", ad: "Siteler ve taramalar", ikon: "hedef", ozet: "İzlenen alan adları, tarama geçmişi ve planı.",
      sayi: [["İzlenen site", "5"], ["Ortalama puan", "70"], ["Onaylı alan adı", "3"], ["Sıradaki tarama", "Pzt 03:20"]],
      tablo: [
        { ad: "Siteler", ekle: "Site ekleyin", kolon: [["Alan adı", "kod"], ["Puan", "puan"], ["Alan onayı", "durum"], ["Sertifika bitişi"], ["Son tarama"]], satir: [["www.kurum.example", "91", "Onaylı", "14.03.2027", "Dün 03:20"], ["basvuru.kurum.example", "84", "Onaylı", "02.04.2027", "Dün 03:24"], ["eposta.kurum.example", "72", "Onaylı", "07.01.2027", "Dün 03:29"], ["arsiv.kurum.example", "58", "Bekliyor", "30.01.2027", "Dün 03:33"], ["test.kurum.example", "43", "Bekliyor", "Yok", "Dün 03:36"]] },
        { ad: "Tarama geçmişi", suz: 1, kolon: [["Alan adı", "kod"], ["Tür"], ["Puan", "puan"], ["Değişim"], ["Zaman"], ["Durum", "durum"]], satir: [["www.kurum.example", "Derin", "91", "6 puan arttı", "Dün 03:20", "Tamamlandı"], ["basvuru.kurum.example", "Derin", "84", "Değişmedi", "Dün 03:24", "Tamamlandı"], ["test.kurum.example", "Dış", "43", "9 puan düştü", "Dün 03:36", "Tamamlandı"], ["www.kurum.example", "Dış", "85", "2 puan arttı", "21.12.2026", "Tamamlandı"]] },
        { ad: "Tarama planı", ekle: "Plan ekleyin", kolon: [["Plan"], ["Kapsam"], ["Zaman"], ["Bildirim"], ["Etkin", "anahtar"]], satir: [["Haftalık dış tarama", "Bütün siteler", "Pazartesi 03:20", "Puan düşerse", "1"], ["Aylık derin tarama", "Onaylı siteler", "Ayın ilk pazarı", "Her zaman", "1"], ["Sertifika kontrolü", "Bütün siteler", "Her gün 06:10", "15 gün kala", "1"]] },
      ] },
    { yol: "bulgular", ad: "Bulgular", ikon: "liste", ozet: "Bütün sitelerin açıkları, önem sırasına göre.",
      sayi: [["Yüksek", "2"], ["Orta", "3"], ["Düşük", "2"], ["Ortalama kapanma", "8 gün"]],
      tablo: [{ ad: "Bulgular", suz: 2, eylem: EYLEM_BULGU, kolon: [["Bulgu"], ["Site", "kod"], ["Önem", "durum"], ["Durum", "durum"], ["Sorumlu"], ["Çözüm"]], satir: [["Yönetim sayfası internete açık", "test.kurum.example", "Yüksek", "Açık", "S. Kaya", "Erişimi iç ağla sınırlayın"], ["Web sunucusunda bilinen açık", "arsiv.kurum.example", "Yüksek", "Açık", "E. Demir", "Sunucuyu güncel sürüme yükseltin"], ["Sertifikanın bitmesine 9 gün var", "eposta.kurum.example", "Orta", "Açık", "E. Demir", "Sertifikayı yenileyin"], ["Oturum çerezi güvenli işaretlenmemiş", "basvuru.kurum.example", "Orta", "Açık", "S. Kaya", "Secure ve HttpOnly ekleyin"], ["Eski TLS sürümü açık", "arsiv.kurum.example", "Orta", "Açık", "E. Demir", "TLS 1.0 ve 1.1 desteğini kapatın"], ["Sunucu sürümü görünüyor", "arsiv.kurum.example", "Düşük", "Açık", "Atanmadı", "Sürüm başlığını kaldırın"], ["security.txt yok", "www.kurum.example", "Düşük", "Açık", "S. Kaya", "Bildirim adresini yayınlayın"], ["Kopuk alt alan adı kaydı", "eski-portal.kurum.example", "Orta", "Düzeltildi", "S. Kaya", "Kaydı silin"]] }] },
    { yol: "siem", ad: "AD SIEM", ikon: "siem", ozet: "Bütün cihazların kayıtları tek yerde aranır ve ilişkilendirilir.", ozel: "isi",
      sayi: [["Günlük kayıt", "38,2 mn"], ["Kayıt kaynağı", "97"], ["Üretilen uyarı", "146"], ["Olaya dönüşen", "4"]],
      tablo: [
        { ad: "Kayıtlar", suz: 1, kolon: [["Kayıt", "kod"], ["Kaynak"], ["Cihaz", "kod"], ["Önem", "durum"], ["Saat"]], satir: [["login failed user=yonetici src=203.0.113.24", "AD VPN", "vpn-1", "Yüksek", "18:07:12"], ["rule WAF-201 block src=203.0.113.24", "AD WAF", "waf-1", "Orta", "18:04:51"], ["device unreachable sw-kat3", "AD Switch", "sw-omurga-1", "Yüksek", "17:32:08"], ["config change by e.demir", "AD Firewall", "fw-merkez", "Bilgi", "16:10:44"], ["new device 10.20.4.118 port 17", "AD NAC", "sw-kat2", "Orta", "15:26:30"], ["backup finished 214 GB", "Sunucu", "dosya-02", "Bilgi", "04:12:02"]] },
        { ad: "İlişki kuralları", ekle: "Kural ekleyin", kolon: [["Kural"], ["Koşul"], ["Önem", "durum"], ["Etkin", "anahtar"]], satir: [["Yaygın parola denemesi", "5 dakikada 50 hatalı giriş", "Kritik", "1"], ["Mesai dışı yönetici girişi", "22:00-06:00 arası", "Yüksek", "1"], ["Kısa sürede iki ülkeden giriş", "Aynı hesap, 1 saat içinde", "Yüksek", "1"], ["Toplu dosya silme", "10 dakikada 500 dosya", "Kritik", "1"]] },
        { ad: "Kaynaklar", suz: 3, ekle: "Kaynak ekleyin", kolon: [["Kaynak"], ["Yöntem"], ["Saklama"], ["Durum", "durum"]], satir: [["AD ürünleri", "Doğrudan", "2 yıl", "Bağlı"], ["Windows sunucuları", "Olay aktarımı", "2 yıl", "Bağlı"], ["Linux sunucuları", "Syslog", "2 yıl", "Bağlı"], ["Kat 3 anahtarı", "Syslog", "2 yıl", "Kesik"]] },
      ] },
    { yol: "honeypot", ad: "AD Honeypot", ikon: "tuzak", ozet: "Tuzak adreslere gelen denemeler. Yazılan parolalar kaydedilmez.", ozel: "harita",
      sayi: [["Deneme", "11.697", "son 24 saat"], ["Farklı adres", "1.284"], ["Otomatik engellenen", "316"], ["Etkin tuzak", "5"]],
      dagilim: { ad: "En çok denenen yollar", veri: [["/wp-login.php", 4120], ["/.env", 2866], ["/phpmyadmin", 1740], ["/.git/config", 1312], ["/admin", 1059]] },
      tablo: [
        { ad: "Tuzaklar", ekle: "Tuzak ekleyin", kolon: [["Tuzak"], ["Adres", "kod"], ["Deneme"], ["Etkin", "anahtar"]], satir: [["Sahte yönetim girişi", "/wp-login.php", "4.120", "1"], ["Sahte ayar dosyası", "/.env", "2.866", "1"], ["Sahte veritabanı paneli", "/phpmyadmin", "1.740", "1"], ["Sahte kaynak kod deposu", "/.git/config", "1.312", "1"], ["Sahte yönetici sayfası", "/admin", "1.059", "1"], ["Sahte uzak masaüstü", "rdp.kurum.example", "0", "0"]] },
        { ad: "Saldırganlar", suz: 3, kolon: [["Adres", "kod"], ["Ülke"], ["Deneme"], ["Durum", "durum"], ["Son görülme"]], eylem: [{ ad: "Engelleyin", kolon: 3, deger: "Engellendi", ne: ["İnceleniyor"] }, { ad: "Engeli kaldırın", kolon: 3, deger: "İnceleniyor", ne: ["Engellendi"] }], satir: [["203.0.113.24", "Hollanda", "1.904", "Engellendi", "18:09"], ["198.51.100.61", "Singapur", "1.120", "Engellendi", "17:58"], ["198.51.100.7", "ABD", "866", "Engellendi", "17:41"], ["192.0.2.201", "Brezilya", "214", "İnceleniyor", "17:30"]] },
      ] },
  ] },
  { ad: "Test ve farkındalık", bolum: [
    { yol: "sizma-testi", ad: "Sızma testleri", ikon: "test", ozet: "Yazılı izinle yapılan testler ve düzeltme takibi.",
      sayi: [["Süren test", "1"], ["Planlanan", "1"], ["Açık bulgu", "11"], ["Doğrulanan düzeltme", "26"]],
      tablo: [{ ad: "Projeler", suz: 4, ekle: "Proje ekleyin", kolon: [["Proje"], ["Kapsam"], ["Tarih"], ["İzin belgesi", "durum"], ["Aşama", "durum"]], satir: [["Başvuru sistemi web testi", "basvuru, api", "21.12.2026 - 05.01.2027", "Onaylı", "Sürüyor"], ["İç ağ testi", "10.20.0.0/16", "18.01.2027 - 29.01.2027", "Bekliyor", "Taslak"], ["Dış ağ testi", "14 adres", "02.11.2026 - 13.11.2026", "Onaylı", "Tamamlandı"], ["Düzeltme doğrulaması", "Dış ağ testi bulguları", "07.12.2026", "Onaylı", "Tamamlandı"]] }] },
    { yol: "farkindalik", ad: "Farkındalık", ikon: "egitim", ozet: "Oltalama denemeleri ve personel eğitimi.",
      sayi: [["Personel", "318"], ["Eğitimi tamamlayan", "%82"], ["Son denemede tıklayan", "%9"], ["Bildiren", "%41"]],
      dagilim: { ad: "Son denemenin sonucu, kişi", veri: [["E-postayı alan", 318], ["Açan", 204], ["Bildiren", 130], ["Bağlantıya tıklayan", 29], ["Bilgi yazan", 6]] },
      tablo: [
        { ad: "Oltalama denemeleri", ekle: "Deneme ekleyin", kolon: [["Deneme"], ["Birim"], ["Kişi"], ["Tıklayan"], ["Durum", "durum"]], satir: [["Kargo bildirimi", "Bütün birimler", "318", "%9", "Tamamlandı"], ["Parola yenileme uyarısı", "Muhasebe", "42", "%14", "Tamamlandı"], ["Toplantı daveti", "Yönetim", "18", "Yok", "Taslak"]] },
        { ad: "Eğitimler", ekle: "Eğitim ekleyin", kolon: [["Eğitim"], ["Kimler için"], ["Süre"], ["Tamamlayan"], ["Zorunlu", "anahtar"]], satir: [["Temel güvenlik", "Bütün personel", "45 dk", "261 / 318", "1"], ["Oltalamayı tanıma", "Bütün personel", "20 dk", "274 / 318", "1"], ["Güvenli yazılım geliştirme", "Yazılım ekibi", "3 sa", "9 / 12", "0"], ["Olay anında ne yapılır?", "Birim yöneticileri", "30 dk", "11 / 18", "1"]] },
      ] },
  ] },
  { ad: "Yönetim", bolum: [
    { yol: "raporlar", ad: "Raporlar", ikon: "rapor", ozet: "Yönetim özeti, teknik rapor ve denetim çıktıları.",
      tablo: [
        { ad: "Raporlar", suz: 3, ekle: "Rapor isteyin", kolon: [["Rapor"], ["Dönem"], ["Hazırlayan"], ["Durum", "durum"], ["Sayfa"]], eylem: [{ ad: "Gönderildi olarak işaretleyin", kolon: 3, deger: "Gönderildi", ne: ["Hazır"] }], satir: [["Yönetim özeti", "Aralık 2026", "Otomatik", "Hazırlanıyor", "Yok"], ["Yönetim özeti", "Kasım 2026", "Otomatik", "Gönderildi", "4"], ["Site güvenliği teknik raporu", "Kasım 2026", "S. Kaya", "Hazır", "27"], ["Dış ağ sızma testi raporu", "Kasım 2026", "E. Demir", "Hazır", "41"], ["Kural gözden geçirme", "4. çeyrek 2026", "E. Demir", "Hazır", "9"]] },
        { ad: "Otomatik gönderim", ekle: "Gönderim ekleyin", kolon: [["Rapor"], ["Alıcı"], ["Zaman"], ["Etkin", "anahtar"]], satir: [["Yönetim özeti", "Birim yöneticileri", "Ayın ilk iş günü", "1"], ["Haftalık bulgu listesi", "Bilgi işlem", "Pazartesi 08:30", "1"], ["Kritik olay özeti", "Güvenlik ekibi", "Olay kapanınca", "1"]] },
      ] },
    { yol: "musteriler", ad: "Müşteriler", ikon: "kurum", ozet: "Hizmet verilen kurumlar, kullandıkları ürünler ve sözleşmeler.",
      sayi: [["Müşteri", "4"], ["Etkin ürün", "17"], ["Açık destek talebi", "3"], ["Yenilenecek sözleşme", "1"]],
      tablo: [
        { ad: "Müşteriler", suz: 4, ekle: "Müşteri ekleyin", kolon: [["Kurum"], ["Ürünler"], ["Site puanı", "puan"], ["Sözleşme bitişi"], ["Durum", "durum"]], satir: [["Örnek Holding", "WAF, DNS, Scanner, SIEM", "88", "31.12.2027", "Etkin"], ["Örnek Lojistik", "SD-WAN, Firewall, VPN", "74", "15.02.2027", "Etkin"], ["Örnek Üretim", "Switch, Wi-Fi, NAC", "61", "30.09.2027", "Etkin"], ["Deneme Kurumu", "Scanner", "52", "14.01.2027", "Askıda"]] },
        { ad: "Destek talepleri", suz: 2, kolon: [["Talep"], ["Kurum"], ["Öncelik", "durum"], ["Durum", "durum"], ["Açılış"]], eylem: [{ ad: "Üstlenin", kolon: 3, deger: "İnceleniyor", ne: ["Açık"] }, { ad: "Çözüldü olarak kapatın", kolon: 3, deger: "Çözüldü", ne: ["Açık", "İnceleniyor"] }], satir: [["Şube hattı yavaş", "Örnek Lojistik", "Yüksek", "İnceleniyor", "Bugün 09:40"], ["Yeni site eklenecek", "Örnek Holding", "Düşük", "Açık", "Bugün 13:15"], ["Misafir ağı açılmıyor", "Örnek Üretim", "Orta", "Açık", "Dün 15:02"]] },
      ] },
    { yol: "kullanicilar", ad: "Kullanıcılar", ikon: "kullanici", ozet: "Panele girebilen kişiler, yetkileri ve giriş kayıtları.",
      tablo: [
        { ad: "Kişiler", suz: 1, ekle: "Kişi ekleyin", kolon: [["Kişi"], ["Yetki"], ["Birim"], ["İki adımlı doğrulama", "durum"], ["Son giriş"], ["Etkin", "anahtar"]], satir: [["E. Demir", "Yönetici", "Bilgi işlem", "Etkin", "Bugün 18:11", "1"], ["S. Kaya", "Analist", "Güvenlik ekibi", "Etkin", "Bugün 14:27", "1"], ["O. Yılmaz", "Ağ sorumlusu", "Ağ ekibi", "Etkin", "Bugün 11:49", "1"], ["A. Şahin", "İzleyici", "Yönetim", "Bekliyor", "19.12.2026", "1"], ["Eski çalışan", "İzleyici", "Muhasebe", "Etkin", "02.08.2026", "0"]] },
        { ad: "Yetkiler", kolon: [["Yetki"], ["Görebilir"], ["Değiştirebilir"], ["Kişi"]], satir: [["Yönetici", "Her şey", "Her şey", "1"], ["Analist", "Her şey", "Olay, bulgu, tarama", "1"], ["Ağ sorumlusu", "Ağ bölümleri", "Kural önerir, onaylayamaz", "1"], ["İzleyici", "Genel bakış ve raporlar", "Hiçbir şey", "2"]] },
        { ad: "Giriş kayıtları", suz: 3, kolon: [["Kişi"], ["Adres", "kod"], ["Cihaz"], ["Sonuç", "durum"], ["Zaman"]], satir: [["E. Demir", "10.20.4.12", "Chrome, Windows", "Başarılı", "Bugün 18:11"], ["yonetici", "203.0.113.24", "Bilinmiyor", "Kilitli", "Bugün 18:05"], ["yonetici", "203.0.113.24", "Bilinmiyor", "Başarısız", "Bugün 18:04"], ["S. Kaya", "10.20.4.31", "Firefox, Linux", "Başarılı", "Bugün 14:27"]] },
        { ad: "İşlem kayıtları", kolon: [["İşlem"], ["Kişi"], ["Bölüm"], ["Zaman"]], satir: [["203.0.113.24 engellendi", "Otomatik", "AD WAF", "Bugün 18:05"], ["OL-1042 üstlenildi", "E. Demir", "Olaylar", "Bugün 18:15"], ["Kamera kuralı onaya gönderildi", "S. Kaya", "AD Firewall", "Bugün 10:20"], ["DMARC kaydı değiştirildi", "E. Demir", "AD DNS", "Dün 10:12"]] },
      ] },
    { yol: "ayarlar", ad: "Ayarlar", ikon: "ayar", ozet: "Bildirimler, bağlantılar ve güvenlik kuralları.",
      tablo: [
        { ad: "Bildirimler", ekle: "Bildirim ekleyin", kolon: [["Ne olunca"], ["Kime"], ["Nasıl"], ["Etkin", "anahtar"]], satir: [["Kritik olay açılınca", "Güvenlik ekibi", "SMS ve e-posta", "1"], ["Site puanı düşünce", "Bilgi işlem", "E-posta", "1"], ["Sertifika bitişine 15 gün kala", "Bilgi işlem", "E-posta", "1"], ["Hat kesilince", "Ağ ekibi", "SMS", "1"], ["Yeni cihaz görülünce", "Ağ ekibi", "Panel", "0"]] },
        { ad: "Bağlantılar", kolon: [["Bağlantı"], ["Ne için"], ["Etkin", "anahtar"]], satir: [["Dizin hizmeti (LDAP)", "Personel hesaplarıyla giriş", "1"], ["E-posta sunucusu", "Bildirim ve rapor gönderimi", "1"], ["SMS hizmeti", "Kritik bildirim ve misafir girişi", "0"], ["Syslog", "Diğer cihazlardan kayıt alma", "1"], ["Webhook", "Başka sistemlere olay iletme", "0"], ["Zararlı adres listeleri", "Bilinen saldırgan adresleri engelleme", "1"]] },
        { ad: "Güvenlik", kolon: [["Kural"], ["Değer"], ["Etkin", "anahtar"]], satir: [["İki adımlı doğrulama zorunlu", "Bütün kullanıcılar", "1"], ["Oturum süresi", "8 saat", "1"], ["Hatalı girişte kilitleme", "5 deneme, 15 dakika", "1"], ["Yalnızca izinli adreslerden giriş", "3 adres", "0"], ["Kural değişikliğinde ikinci onay", "Firewall ve DNS", "1"]] },
      ] },
  ] },
];
export const BOLUMLER = GRUPLAR.flatMap((g) => g.bolum);
