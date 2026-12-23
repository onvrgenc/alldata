import type { Urun } from "./urunler";
export type Cozum = { slug: string; ad: string; baslik: string; giris: string; dert: [string, string, Urun["slug"]][] };

export const COZUMLER: Cozum[] = [
  { slug: "belediyeler", ad: "Belediyeler", baslik: "Vatandaş işlemini yapsın, saldırgan dışarıda kalsın",
    giris: "Başvuru ve ödeme sayfaları herkese açık, hizmet binaları şehrin dört yanında.",
    dert: [["Ödeme günü site yavaşlıyor", "Sayfalar önbellekten sunulur, yığılan istekler sıraya girer.", "sur"], ["Her binanın bağlantısı farklı", "Hizmet binaları tek güvenli ağda birleşir.", "gecit"], ["Eski siteler unutuldu", "Size ait bütün siteler bulunur ve listelenir.", "tarama"]] },
  { slug: "universiteler", ad: "Üniversiteler", baslik: "Binlerce cihaz, tek düzenli ağ",
    giris: "Her dönem binlerce yeni telefon ve bilgisayar bağlanıyor, birimler kendi sitelerini açıyor.",
    dert: [["Öğrenci ağı ile idari ağ karışıyor", "İki ağ ayrılır, birbirini göremez.", "omurga"], ["Bölüm siteleri güncellenmiyor", "Eski yazılım kullanan siteler listelenir, sorumlusuna bildirilir.", "tarama"], ["Kampüste Wi-Fi şikâyeti bitmiyor", "Hangi noktada sorun olduğu haritada görünür.", "omurga"]] },
  { slug: "hastaneler", ad: "Hastaneler", baslik: "Durmaması gereken sistemler için",
    giris: "Hasta kaydı bir dakika bile açılmazsa iş durur. Üstelik ağa bağlı cihazların çoğu güncellenemiyor.",
    dert: [["Tıbbi cihazlar güncellenemiyor", "Cihazlar ayrı bir ağa alınır, yalnızca gereken yere bağlanır.", "omurga"], ["Dışarıdan bakım yapan firmalar var", "Firma yalnızca kendi cihazına, belirlenen saatte bağlanır.", "gecit"], ["Arızanın yeri geç bulunuyor", "Düşen cihaz, katı ve etkilenen birimle birlikte bildirilir.", "omurga"]] },
  { slug: "tasra-teskilatlari", ad: "Taşra teşkilatları", baslik: "Küçük ekip, çok sayıda nokta",
    giris: "Bir iki kişilik bilgi işlem ekibi, onlarca noktayı uzaktan yönetmeye çalışıyor.",
    dert: [["Her arıza için yola çıkılıyor", "Sorun uzaktan görülür, ayar uzaktan düzeltilir.", "omurga"], ["Kimin neye eriştiği bilinmiyor", "Her erişimin sahibi, nedeni ve bitiş tarihi olur.", "gecit"], ["Uyarılar anlaşılmıyor", "Uyarı ne olduğunu ve ne yapılacağını Türkçe yazar.", "tarama"]] },
  { slug: "sirketler", ad: "Şirketler", baslik: "İşiniz büyürken güvenliğiniz dağılmasın",
    giris: "Şubeler, evden çalışanlar ve müşteriye açık uygulamalar aynı anda korunmak istiyor.",
    dert: [["Çalışanlar evden bağlanıyor", "Herkes iki adımlı girişle, yalnızca kendi işine erişir.", "gecit"], ["Müşteri uygulaması saldırı alıyor", "Zararlı istek uygulamaya ulaşmadan durur.", "sur"], ["Nerede açık olduğu bilinmiyor", "Açıklar önem sırasıyla listelenir.", "tarama"]] },
];
