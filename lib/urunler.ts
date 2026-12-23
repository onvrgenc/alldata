export type Urun = {
  slug: "tarama" | "sur" | "gecit" | "omurga";
  ad: string; tur: string; kisa: string; baslik: string; giris: string; durum: "Sırada" | "Planlandı";
  ozellik: [string, string][]; soru: [string, string][];
};

export const URUNLER: Urun[] = [
  {
    slug: "tarama", ad: "Tarama", tur: "Zafiyet yönetimi", kisa: "Varlıkları listeler, açıkları önceliklendirir", durum: "Sırada",
    baslik: "Açıklarınızı saldırgandan önce bulun",
    giris: "Tarama, kurumunuza ait sunucuları, siteleri ve servisleri listeler. Bulduğu açıkları önem sırasına koyar ve nasıl kapatılacağını Türkçe anlatır.",
    ozellik: [
      ["Varlık envanteri", "Alan adları, sunucular ve servisler tek listede. Her varlığın bir sorumlusu olur."],
      ["Sahiplik doğrulama", "Bir adres, size ait olduğu kanıtlanmadan taranmaz."],
      ["Önceliklendirme", "İnternete açık ve kritik bir sistemdeki açık, listenin başına çıkar."],
      ["Yeniden kontrol", "Kapattığınız açık tekrar taranır. Kapandığı görülmeden kayıt kapanmaz."],
    ],
    soru: [["Tarama sistemlerimi yavaşlatır mı?", "Tarama hızını ve saatini siz belirlersiniz. Yoğun saatleri dışarıda bırakabilirsiniz."],
      ["Başkasının sitesini tarayabilir miyim?", "Hayır. Sahipliği doğrulanmayan adres taranmaz."]],
  },
  {
    slug: "sur", ad: "Sur", tur: "Web güvenliği", kisa: "Web sitelerinizi ve DNS'i saldırıdan korur", durum: "Planlandı",
    baslik: "Web uygulamalarınızı saldırıya kapatın",
    giris: "Sur, sitelerinizle internet arasında durur. Alan adınızı yönetir, sayfalarınızı hızlandırır, zararlı isteği sunucunuza ulaşmadan durdurur.",
    ozellik: [
      ["DNS yönetimi", "Alan adı kayıtlarınızı tek yerden yönetir, izinsiz değişikliği bildirir."],
      ["İçerik hızlandırma", "Sık istenen sayfa ve dosyaları önbellekten sunar, sunucunuzun yükünü azaltır."],
      ["DDoS sınırlama", "İstek yığılmasını algılar, gerçek kullanıcıyı ayırıp kalanını keser."],
      ["Web uygulama güvenlik duvarı", "SQL enjeksiyonu ve betik çalıştırma gibi bilinen saldırı kalıplarını ayıklar."],
      ["Bot ayıklama", "Parola deneyen ve içerik kopyalayan otomatik araçları durdurur."],
      ["Sertifika yönetimi", "SSL sertifikalarını yeniler, süresi dolmadan haber verir."],
    ],
    soru: [["Büyük bir DDoS saldırısını durdurur mu?", "Uygulama katmanındaki istek yığılmalarını sınırlar. Hattınızı dolduracak büyüklükteki saldırılar için internet sağlayıcınızın korumasıyla birlikte çalışması gerekir."],
      ["Yanlışlıkla engellenen kullanıcı ne olur?", "Engel sayfasında bir olay numarası çıkar. Numarayı panelde aratıp isteği serbest bırakabilirsiniz."]],
  },
  {
    slug: "gecit", ad: "Geçit", tur: "Güvenlik duvarı", kisa: "Ağa giriş ve çıkışı denetler, VPN sağlar", durum: "Planlandı",
    baslik: "Ağınıza kimin gireceğini siz belirleyin",
    giris: "Geçit; güvenlik duvarını, saldırı engellemeyi, VPN'i ve şube bağlantılarını aynı ekranda toplar. Her kuralın sahibi, nedeni ve bitiş tarihi olur.",
    ozellik: [
      ["Güvenlik duvarı", "Kimin nereye bağlanacağını kullanıcı, birim ve uygulama düzeyinde belirler."],
      ["Saldırı engelleme", "Trafiğin içindeki bilinen saldırı izlerini yakalar ve bağlantıyı keser."],
      ["Web ve uygulama filtresi", "Zararlı siteleri ve izin verilmeyen uygulamaları kapatır."],
      ["VPN", "Uzaktan çalışanı kişiye özel yetkiyle, iki adımlı girişle bağlar."],
      ["Şube bağlantısı (SD-WAN)", "Şubeleri birden çok hat üzerinden bağlar, biri kesilince diğerine geçer."],
      ["İki kişili onay", "Kritik kural, ikinci bir yetkili onaylamadan devreye girmez."],
    ],
    soru: [["Mevcut güvenlik duvarımı değiştirmem gerekir mi?", "Hedefimiz, mevcut cihazınızın yanında izleme yaparak başlamak ve geçişi kademeli yapmak."],
      ["Süresi dolan kural ne olur?", "Bitiş tarihinden önce sahibine sorulur. Yanıt gelmezse kural kapanmaz, yöneticinin listesine düşer."]],
  },
  {
    slug: "omurga", ad: "Omurga", tur: "Ağ yönetimi", kisa: "Anahtar, Wi-Fi ve cihazları yönetir", durum: "Planlandı",
    baslik: "Bütün ağ altyapınızı tek yerden yönetin",
    giris: "Omurga; anahtarları, yönlendiricileri ve erişim noktalarını tek yerden yönetir. Hangi cihaz düştü, hangi ayar değişti, tek bakışta görürsünüz.",
    ozellik: [
      ["Anahtar ve yönlendirici yönetimi", "Portları, sanal ağları ve yönlendirmeyi tek ekrandan ayarlar."],
      ["Wi-Fi yönetimi", "Personel ve misafir ağlarını ayırır, erişim noktalarını birlikte yönetir."],
      ["Ağ erişim denetimi", "Ağa bağlanan cihazı tanır. Tanımadığını ayrı bir ağa alır."],
      ["Ağ haritası", "Cihazların bağlantısını ve arızanın kimi etkilediğini gösterir."],
      ["Ayar yedeği", "Cihaz ayarlarını her değişiklikte yedekler, iki sürümün farkını gösterir."],
      ["Arıza bildirimi", "Yanıt vermeyen cihaz için kat, oda ve sorumlu bilgisiyle uyarı gönderir."],
    ],
    soru: [["Farklı markalardan cihazlarımız var, olur mu?", "Hedefimiz standart yönetim protokollerini destekleyen cihazlarla çalışmak. Desteklenen modelleri, denedikçe yayımlayacağız."],
      ["Cihazlara bir yazılım kurulur mu?", "Hayır. Omurga cihazlarla kendi yönetim protokolleri üzerinden konuşacak."]],
  },
];
