export type Urun = {
  slug: "tarama" | "sur" | "gecit" | "omurga";
  ad: string; kisa: string; baslik: string; giris: string; durum: "Sırada" | "Planlandı";
  ozellik: [string, string][]; soru: [string, string][];
};

export const URUNLER: Urun[] = [
  {
    slug: "tarama", ad: "Tarama", kisa: "Varlıklarınızı ve açıklarını bulur", durum: "Sırada",
    baslik: "Neyiniz var, hangisi açık veriyor?",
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
    slug: "sur", ad: "Sur", kisa: "Web uygulamalarınızı korur", durum: "Planlandı",
    baslik: "Zararlı istek, uygulamanıza ulaşmadan dursun",
    giris: "Sur, internete açık sitelerinizin önünde durur. Gelen her isteği inceler, zararlı olanı durdurur ve nedenini kaydeder.",
    ozellik: [
      ["Web uygulama güvenlik duvarı", "SQL enjeksiyonu ve betik çalıştırma gibi bilinen saldırı kalıplarını ayıklar."],
      ["İstek sınırlama", "Tek adresten gelen aşırı isteği ve parola denemesini yavaşlatır ya da keser."],
      ["Deneme kipi", "Yeni kuralı önce yalnızca izler. Neyi durduracağını görür, sonra açarsınız."],
      ["Sertifika takibi", "Süresi dolmak üzere olan sertifikaları önceden bildirir."],
    ],
    soru: [["Büyük bir DDoS saldırısını durdurur mu?", "Uygulama katmanındaki istek yığılmalarını sınırlar. Hattınızı dolduracak büyüklükteki saldırılar için internet sağlayıcınızın korumasıyla birlikte çalışması gerekir."],
      ["Yanlışlıkla engellenen kullanıcı ne olur?", "Engel sayfasında bir olay numarası çıkar. Numarayı panelde aratıp isteği serbest bırakabilirsiniz."]],
  },
  {
    slug: "gecit", ad: "Geçit", kisa: "Ağa giriş ve çıkışı denetler", durum: "Planlandı",
    baslik: "Ağınızın kapısında kimin geçeceğine siz karar verin",
    giris: "Geçit, güvenlik duvarı kurallarını, saldırı tespitini ve uzaktan bağlantıları aynı ekranda toplar. Her kuralın sahibi, nedeni ve bitiş tarihi olur.",
    ozellik: [
      ["Okunur kurallar", "Kural, port numarasıyla değil cümleyle görünür: Muhasebe, bordro sunucusuna bağlanabilir."],
      ["İki kişili onay", "Kritik kural, ikinci bir yetkili onaylamadan devreye girmez."],
      ["Saldırı tespiti", "Ağ trafiğindeki şüpheli davranışı yakalar ve ilgili kurala bağlar."],
      ["VPN", "Şubeleri ve uzaktan çalışanları kişiye özel yetkiyle bağlar."],
    ],
    soru: [["Mevcut güvenlik duvarımı değiştirmem gerekir mi?", "Hedefimiz, mevcut cihazınızın yanında izleme yaparak başlamak ve geçişi kademeli yapmak."],
      ["Süresi dolan kural ne olur?", "Bitiş tarihinden önce sahibine sorulur. Yanıt gelmezse kural kapanmaz, yöneticinin listesine düşer."]],
  },
  {
    slug: "omurga", ad: "Omurga", kisa: "İç ağınızı yönetir", durum: "Planlandı",
    baslik: "Ağınızın haritası, ayarları ve arızaları bir arada",
    giris: "Omurga; anahtarları, erişim noktalarını ve sunucuları tek envanterde toplar. Hangi cihaz düştü, hangi ayar değişti, tek bakışta görürsünüz.",
    ozellik: [
      ["Ağ haritası", "Cihazların birbirine nasıl bağlandığını gösterir. Arızanın kimi etkilediği haritada görünür."],
      ["Ayar yedeği", "Cihaz ayarları her değişiklikte yedeklenir. İki sürüm arasındaki farkı görebilirsiniz."],
      ["Yeni cihaz uyarısı", "Ağa ilk kez bağlanan cihaz bildirilir. Tanımıyorsanız ayrı bir ağa alırsınız."],
      ["Arıza bildirimi", "Yanıt vermeyen cihaz için kat, oda ve sorumlu bilgisiyle uyarı gider."],
    ],
    soru: [["Farklı markalardan cihazlarımız var, olur mu?", "Hedefimiz standart yönetim protokollerini destekleyen cihazlarla çalışmak. Desteklenen modelleri, denedikçe yayımlayacağız."],
      ["Cihazlara bir yazılım kurulur mu?", "Hayır. Omurga cihazlarla kendi yönetim protokolleri üzerinden konuşacak."]],
  },
];
