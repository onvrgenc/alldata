export type Cozum = { slug: string; ad: string; baslik: string; giris: string; dert: [string, string, string][] };

export const COZUMLER: Cozum[] = [
  { slug: "belediyeler", ad: "Belediyeler", baslik: "Vatandaş işlemini yapsın, saldırgan dışarıda kalsın",
    giris: "Başvuru ve ödeme sayfaları herkese açık, hizmet binaları şehrin dört yanında.",
    dert: [["Ödeme günü site yavaşlıyor", "Sayfalar önbellekten sunulur, yığılan istekler sıraya girer.", "ad-ddos"], ["Her binanın bağlantısı farklı", "Hizmet binaları tek güvenli ağda birleşir.", "ad-sd-wan"], ["Eski siteler unutuldu", "Size ait bütün siteler bulunur ve listelenir.", "ad-scanner"]] },
  { slug: "universiteler", ad: "Üniversiteler", baslik: "Binlerce cihaz, tek düzenli ağ",
    giris: "Her dönem binlerce yeni telefon ve bilgisayar bağlanıyor, birimler kendi sitelerini açıyor.",
    dert: [["Öğrenci ağı ile idari ağ karışıyor", "İki ağ ayrılır, birbirini göremez.", "ad-switch"], ["Bölüm siteleri güncellenmiyor", "Eski yazılım kullanan siteler listelenir, sorumlusuna bildirilir.", "ad-scanner"], ["Kampüste Wi-Fi şikâyeti bitmiyor", "Hangi noktada sorun olduğu haritada görünür.", "ad-wifi"]] },
  { slug: "hastaneler", ad: "Hastaneler", baslik: "Durmaması gereken sistemler için",
    giris: "Hasta kaydı bir dakika bile açılmazsa iş durur. Üstelik ağa bağlı cihazların çoğu güncellenemiyor.",
    dert: [["Tıbbi cihazlar güncellenemiyor", "Cihazlar ayrı bir ağa alınır, yalnızca gereken yere bağlanır.", "ad-nac"], ["Dışarıdan bakım yapan firmalar var", "Firma yalnızca kendi cihazına, belirlenen saatte bağlanır.", "ad-vpn"], ["Arızanın yeri geç bulunuyor", "Düşen cihaz, katı ve etkilenen birimle birlikte bildirilir.", "ad-switch"]] },
  { slug: "tasra-teskilatlari", ad: "Taşra teşkilatları", baslik: "Küçük ekip, çok sayıda nokta",
    giris: "Bir iki kişilik bilgi işlem ekibi, onlarca noktayı uzaktan yönetmeye çalışıyor.",
    dert: [["Her arıza için yola çıkılıyor", "Sorun uzaktan görülür, ayar uzaktan düzeltilir.", "ad-center"], ["Kimin neye eriştiği bilinmiyor", "Her erişimin sahibi, nedeni ve bitiş tarihi olur.", "ad-firewall"], ["Uyarılar anlaşılmıyor", "Uyarı ne olduğunu ve ne yapılacağını Türkçe yazar.", "ad-siem"]] },
  { slug: "sirketler", ad: "Şirketler", baslik: "İşiniz büyürken güvenliğiniz dağılmasın",
    giris: "Şubeler, evden çalışanlar ve müşteriye açık uygulamalar aynı anda korunmak istiyor.",
    dert: [["Çalışanlar evden bağlanıyor", "Herkes iki adımlı girişle, yalnızca kendi işine erişir.", "ad-vpn"], ["Müşteri uygulaması saldırı alıyor", "Zararlı istek uygulamaya ulaşmadan durur.", "ad-waf"], ["Nerede açık olduğu bilinmiyor", "Açıklar önem sırasıyla listelenir.", "ad-scanner"]] },
];
