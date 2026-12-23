export type GrupKod = "web" | "ag" | "altyapi" | "yonetim";
export type Hucre = [string, string, string, string, "y" | "o" | "i" | "d"];
export type Urun = {
  slug: string; ad: string; grup: GrupKod; ikon: string; tur: string; kisa: string; baslik: string; giris: string;
  bicim: "Cihaz" | "Yazılım" | "Cihaz ve yazılım"; faz: 1 | 2 | 3 | 4; foto: string;
  ekran?: "waf" | "firewall" | "switch" | "scanner"; ekranBas: string; kolon?: string[]; satir?: Hucre[];
  ozellik: [string, string][]; soru: [string, string][];
};

/* AD, AllData'nın kısaltmasıdır. */
export const GRUPLAR: { kod: GrupKod; ad: string; ikon: string; metin: string }[] = [
  { kod: "web", ad: "Web güvenliği", ikon: "waf", metin: "Sitelerinizin ve servislerinizin önünde durur. Alan adını, web trafiğini ve istek yığılmalarını yönetir." },
  { kod: "ag", ad: "Ağ güvenliği", ikon: "firewall", metin: "Kurum ağının sınırıdır. Kimin, nereden, neye bağlanacağına karar verir, şubeleri ve uzaktan çalışanları bağlar." },
  { kod: "altyapi", ad: "Ağ altyapısı", ikon: "switch", metin: "Binanın içindeki kablolu ve kablosuz ağdır. Cihazları bağlar, tanımadığını ayrı ağa alır." },
  { kod: "yonetim", ad: "Yönetim ve izleme", ikon: "center", metin: "Bütün ürünlerin ortak merkezidir. Kayıtları toplar, açıkları bulur, tek panelden yönetir." },
];

const U = (u: Urun) => u;
export const URUNLER: Urun[] = [
  U({ slug: "ad-waf", ad: "AD WAF", grup: "web", ikon: "waf", tur: "Web uygulama güvenlik duvarı", kisa: "Web sitelerine gelen saldırıları durdurur", bicim: "Yazılım", faz: 2, foto: "waf", ekran: "waf", ekranBas: "İstekler",
    baslik: "Web uygulamalarınızı saldırıya kapatın", giris: "AD WAF, sitenizle internet arasında durur. Gelen her isteği inceler, zararlı olanı sunucunuza ulaşmadan durdurur.",
    ozellik: [["Saldırı kalıpları", "SQL enjeksiyonu ve betik çalıştırma gibi bilinen saldırıları ayıklar."], ["Bot ayıklama", "Parola deneyen ve içerik kopyalayan otomatik araçları durdurur."], ["Deneme kipi", "Yeni kuralı önce yalnızca izler, neyi durduracağını gösterir."], ["Hızlandırma", "Sık istenen sayfaları önbellekten sunar."], ["Sertifika yönetimi", "SSL sertifikalarını yeniler, süresi dolmadan bildirir."], ["Olay numarası", "Engellenen kullanıcı numarasını iletir, isteği saniyeler içinde bulursunuz."]],
    soru: [["Yanlışlıkla engellenen kullanıcı ne olur?", "Engel sayfasında bir olay numarası çıkar. Numarayı panelde aratıp isteği serbest bırakabilirsiniz."], ["Sitemizde değişiklik gerekir mi?", "Hayır. Trafik AD WAF üzerinden geçecek biçimde yönlendirilir, sitenin koduna dokunulmaz."]] }),
  U({ slug: "ad-dns", ad: "AD DNS", grup: "web", ikon: "dns", tur: "DNS yönetimi ve koruması", kisa: "Alan adı kayıtlarını yönetir ve korur", bicim: "Yazılım", faz: 2, foto: "dns", ekranBas: "Alan adı kayıtları", kolon: ["Kayıt", "Değer", "Tür", "Durum"],
    satir: [["www", "192.0.2.10", "A", "Korunuyor", "i"], ["basvuru", "192.0.2.14", "A", "Korunuyor", "i"], ["eposta", "mx1.kurum.example", "MX", "Doğrudan", "d"], ["eski-portal", "198.51.100.40", "A", "Kullanılmıyor", "o"], ["odeme", "192.0.2.22", "A", "Değişiklik onayda", "o"]],
    baslik: "Alan adınız sizin kontrolünüzde kalsın", giris: "AD DNS bütün alan adı kayıtlarınızı tek yerde toplar. İzinsiz değişikliği bildirir, zararlı adreslere giden sorguları keser.",
    ozellik: [["Merkezi kayıt yönetimi", "Bütün alan adları ve kayıtlar tek listede durur."], ["Değişiklik onayı", "Kritik kayıt, ikinci bir yetkili onaylamadan değişmez."], ["Zararlı adres filtresi", "Kurum içinden zararlı alan adlarına giden sorguları keser."], ["Unutulmuş kayıtlar", "Kullanılmayan alt alan adlarını bulup listeler."]],
    soru: [["Alan adımızı taşımamız gerekir mi?", "Hayır. Alan adı kaydı yerinde kalır, yalnızca DNS sunucuları değişir."]] }),
  U({ slug: "ad-ddos", ad: "AD DDoS", grup: "web", ikon: "ddos", tur: "Yığılma saldırısı koruması", kisa: "Ani istek yığılmasında siteyi ayakta tutar", bicim: "Yazılım", faz: 2, foto: "ddos", ekranBas: "Yığılma olayları", kolon: ["Hedef", "Belirti", "Tepe", "Durum"],
    satir: [["basvuru.kurum.example", "Aynı sayfaya yoğun istek", "18.400 istek/sn", "Sınırlandı", "y"], ["www.kurum.example", "Olağan dışı ülke dağılımı", "2.100 istek/sn", "Doğrulama açıldı", "o"], ["odeme.kurum.example", "Ödeme günü yoğunluğu", "3.250 istek/sn", "Olağan", "i"], ["duyuru.kurum.example", "Olağan trafik", "140 istek/sn", "Olağan", "i"]],
    baslik: "Yoğunluk ne olursa olsun hizmetiniz açık kalsın", giris: "AD DDoS olağan trafiğinizi öğrenir. Ani bir yığılmada gerçek kullanıcıyı ayırır, kalanını sınırlar.",
    ozellik: [["Olağan trafik profili", "Her site için gün ve saate göre beklenen yoğunluğu öğrenir."], ["Kademeli sınırlama", "Önce doğrulama ister, sürerse kaynağı keser."], ["Öncelikli kullanıcı", "Oturum açmış kullanıcıların erişimi korunur."], ["Olay raporu", "Saldırının başlangıcını, tepe noktasını ve etkisini özetler."]],
    soru: [["Çok büyük saldırılarda yeterli mi?", "Uygulama katmanındaki yığılmaları sınırlar. Hattınızı dolduracak büyüklükteki saldırılar için internet sağlayıcınızın korumasıyla birlikte çalışması gerekir."]] }),

  U({ slug: "ad-firewall", ad: "AD Firewall", grup: "ag", ikon: "firewall", tur: "Yeni nesil güvenlik duvarı", kisa: "Ağa giriş ve çıkışı denetler", bicim: "Cihaz ve yazılım", faz: 3, foto: "firewall", ekran: "firewall", ekranBas: "Erişim kuralları",
    baslik: "Ağınıza kimin gireceğini siz belirleyin", giris: "AD Firewall trafiği yalnızca porta göre değil; kullanıcıya, birime ve uygulamaya göre denetler. Her kuralın sahibi, nedeni ve bitiş tarihi olur.",
    ozellik: [["Uygulama ve kullanıcı denetimi", "Kuralları birim ve uygulama adıyla yazarsınız."], ["Saldırı engelleme", "Trafiğin içindeki bilinen saldırı izlerini yakalar, bağlantıyı keser."], ["Web filtresi", "Zararlı siteleri ve izin verilmeyen uygulamaları kapatır."], ["İki kişili onay", "Kritik kural, ikinci bir yetkili onaylamadan devreye girmez."], ["Kural temizliği", "Kullanılmayan ve çakışan kuralları gösterir."], ["Yedekli çalışma", "İki cihaz birlikte çalışır, biri durursa diğeri devralır."]],
    soru: [["Mevcut güvenlik duvarımızı değiştirmemiz gerekir mi?", "Hedefimiz, mevcut cihazınızın yanında izleyerek başlamak ve geçişi kademeli yapmak."], ["Süresi dolan kural ne olur?", "Bitiş tarihinden önce sahibine sorulur. Yanıt gelmezse yöneticinin listesine düşer."]] }),
  U({ slug: "ad-vpn", ad: "AD VPN", grup: "ag", ikon: "vpn", tur: "Güvenli uzaktan erişim", kisa: "Uzaktan çalışanı güvenle içeri alır", bicim: "Yazılım", faz: 3, foto: "vpn", ekranBas: "Açık oturumlar", kolon: ["Kullanıcı", "Eriştiği yer", "Süre", "Durum"],
    satir: [["a.demir", "Muhasebe uygulaması", "2 sa 14 dk", "Doğrulandı", "i"], ["o.yilmaz", "Dosya sunucusu", "3 dk", "Yeni konum", "o"], ["bakim-firmasi", "Yedek sunucusu", "41 dk", "Süreli erişim", "i"], ["s.kaya", "E-posta", "5 sa 02 dk", "Doğrulandı", "i"], ["m.arslan", "Bağlantı reddedildi", "0 dk", "Cihaz güncel değil", "y"]],
    baslik: "Ofis dışından güvenle bağlanın", giris: "AD VPN çalışanı ağın tamamına değil, yalnızca işi için gereken uygulamaya bağlar.",
    ozellik: [["İki adımlı giriş", "Parola çalınsa bile tek başına yetmez."], ["Uygulama bazlı erişim", "Kullanıcı yalnızca yetkili olduğu uygulamayı görür."], ["Cihaz kontrolü", "Güncel olmayan bilgisayar bağlanamaz."], ["Süreli erişim", "Dışarıdan gelen firma, belirlenen saatte bağlanır, süre dolunca çıkar."]],
    soru: [["Hangi cihazlarda çalışacak?", "Windows, macOS, Linux, Android ve iOS için planlanıyor."]] }),
  U({ slug: "ad-sd-wan", ad: "AD SD-WAN", grup: "ag", ikon: "sdwan", tur: "Şube bağlantısı", kisa: "Şubeleri birden çok hat üzerinden bağlar", bicim: "Cihaz", faz: 3, foto: "sdwan", ekranBas: "Şube hatları", kolon: ["Şube", "Kullanılan hat", "Gecikme", "Durum"],
    satir: [["Merkez", "Fiber ve yedek fiber", "2 ms", "İyi", "i"], ["Kuzey hizmet binası", "Fiber", "9 ms", "İyi", "i"], ["Sahil birimi", "4.5G yedek hat", "38 ms", "Yedekte", "o"], ["Arşiv binası", "Fiber", "11 ms", "İyi", "i"], ["Şantiye noktası", "Bağlantı yok", "0 ms", "Kesik", "y"]],
    baslik: "Hat kesilir, şube çalışmaya devam eder", giris: "AD SD-WAN şubelerinizi fiber, DSL ve mobil hatlar üzerinden birlikte bağlar. Hangi trafiğin hangi hattan gideceğine o anki duruma göre karar verir.",
    ozellik: [["Otomatik geçiş", "Hat kesildiğinde trafik diğerine aktarılır."], ["Uygulama önceliği", "Görüntülü görüşme ve kurum uygulamaları önden gider."], ["Uzaktan kurulum", "Cihaz şubeye gönderilir, takılınca ayarını merkezden alır."], ["Şifreli tünel", "Şubeler arasındaki bütün trafik şifrelenir."]],
    soru: [["Her şubeye teknik personel gerekir mi?", "Hayır. Cihazın kablolarını takmak yeterli olacak biçimde tasarlanıyor."]] }),

  U({ slug: "ad-switch", ad: "AD Switch", grup: "altyapi", ikon: "switch", tur: "Yönetilebilir ağ anahtarı", kisa: "Kablolu ağı bağlar ve böler", bicim: "Cihaz", faz: 4, foto: "switch", ekran: "switch", ekranBas: "Ağ haritası",
    baslik: "Kablolu ağınızın her portunu görün", giris: "AD Switch cihazlarınızı bağlar, ağı birimlere böler ve her portun durumunu tek ekranda gösterir.",
    ozellik: [["24 bakır, 8 fiber port", "Prototip, kat dağıtımı için bu düzende tasarlandı."], ["Sanal ağlar", "Birimleri, misafirleri ve kameraları birbirinden ayırır."], ["Kablodan besleme", "Kamera ve erişim noktalarına aynı kablodan elektrik verir."], ["Ayar yedeği", "Her değişiklikte yedek alır, iki sürümün farkını gösterir."], ["Arıza bildirimi", "Yanıt vermeyen cihazın katını ve etkilenenleri bildirir."], ["Merkezden yönetim", "Bütün anahtarların ayarı AD Center'dan yapılır."]],
    soru: [["Başka marka anahtarlarla çalışır mı?", "Hedefimiz standart protokolleri destekleyen cihazlarla aynı ağda çalışmak."]] }),
  U({ slug: "ad-wifi", ad: "AD Wi-Fi", grup: "altyapi", ikon: "wifi", tur: "Kablosuz erişim noktası", kisa: "Personel ve misafir ağını ayırır", bicim: "Cihaz", faz: 4, foto: "wifi", ekranBas: "Erişim noktaları", kolon: ["Konum", "Bağlı cihaz", "Doluluk", "Durum"],
    satir: [["Giriş salonu", "64", "%78", "Yoğun", "o"], ["Kat 1 koridor", "31", "%42", "İyi", "i"], ["Toplantı salonu", "22", "%35", "İyi", "i"], ["Kat 3 koridor", "0", "%0", "Kapalı", "y"], ["Yemekhane", "47", "%55", "İyi", "i"]],
    baslik: "Her katta güçlü ve ayrılmış kablosuz ağ", giris: "AD Wi-Fi tavana monte edilir, kurulumunu merkezden alır. Personel, misafir ve cihaz ağlarını birbirinden ayırır.",
    ozellik: [["Ayrı ağlar", "Misafir internete çıkar, kurum içini göremez."], ["Kesintisiz geçiş", "Kullanıcı katlar arasında yürürken bağlantısı kopmaz."], ["Yoğunluk haritası", "Hangi noktanın dolduğunu gösterir."], ["Tek kablo", "Elektriğini ağ kablosundan alır."]],
    soru: [["Misafir girişleri kayıt altına alınacak mı?", "Kurumunuzun yükümlülüklerine göre kayıt tutma seçeneği planlanıyor."]] }),
  U({ slug: "ad-nac", ad: "AD NAC", grup: "altyapi", ikon: "nac", tur: "Ağ erişim denetimi", kisa: "Ağa takılan cihazı tanır", bicim: "Yazılım", faz: 4, foto: "nac", ekranBas: "Bağlanan cihazlar", kolon: ["Cihaz", "Bağlandığı yer", "Sahibi", "Karar"],
    satir: [["PC-MUH-014", "Kat 2, port 8", "Muhasebe", "İzin verildi", "i"], ["Tanınmayan cihaz", "Kat 1, port 21", "Bilinmiyor", "Ayrı ağa alındı", "o"], ["KAMERA-07", "Giriş, port 3", "Güvenlik", "Kamera ağı", "i"], ["TELEFON-A.DEMİR", "Wi-Fi, kat 2", "Muhasebe", "Misafir ağı", "i"], ["PC-ESKİ-02", "Kat 3, port 11", "Destek birimi", "Engellendi", "y"]],
    baslik: "Tanımadığınız cihaz ağınıza giremesin", giris: "AD NAC kabloya ya da Wi-Fi'ye bağlanan her cihazı tanır. Kurum cihazını doğru ağa, yabancıyı ayrı bir ağa yerleştirir.",
    ozellik: [["Cihaz tanıma", "Bilgisayar, yazıcı, kamera ve telefonu ayırt eder."], ["Otomatik ağ seçimi", "Cihazı türüne ve sahibine göre doğru ağa koyar."], ["Uygunluk kontrolü", "Güncel olmayan bilgisayarı uyarır ya da durdurur."], ["Misafir kaydı", "Ziyaretçiye süreli ve sınırlı erişim verir."]],
    soru: [["Cihazlara yazılım kurmak gerekir mi?", "Temel tanıma için gerekmez. Ayrıntılı uygunluk kontrolü için isteğe bağlı bir uygulama planlanıyor."]] }),

  U({ slug: "ad-center", ad: "AD Center", grup: "yonetim", ikon: "center", tur: "Merkezi yönetim", kisa: "Bütün ürünleri tek panelden yönetir", bicim: "Cihaz ve yazılım", faz: 2, foto: "center", ekranBas: "Yönetilen ürünler", kolon: ["Ürün", "Kapsam", "Sürüm", "Durum"],
    satir: [["AD Firewall", "2 cihaz, yedekli", "Güncel", "Çalışıyor", "i"], ["AD Switch", "38 cihaz", "Güncel", "1 arıza", "y"], ["AD Wi-Fi", "54 erişim noktası", "3 bekleyen", "Güncelleme var", "o"], ["AD WAF", "14 uygulama", "Güncel", "Çalışıyor", "i"], ["AD Scanner", "128 varlık", "Güncel", "Çalışıyor", "i"]],
    baslik: "Bütün güvenlik ürünleriniz tek merkezde", giris: "AD Center diğer bütün AD ürünlerinin kurallarını, sürümlerini ve kullanıcılarını yönetir. Kurum içinde kendi cihazında ya da sanal sunucuda çalışır.",
    ozellik: [["Ortak kural seti", "Bir kez yazdığınız kural ilgili bütün ürünlere dağıtılır."], ["Göreve göre yetki", "Birim sorumlusu yalnızca kendi birimini görür."], ["Güncelleme planı", "Sürümleri belirlediğiniz saatte, sırayla yükler."], ["Değişiklik geçmişi", "Kim, ne zaman, neyi değiştirdi kayıt altındadır."]],
    soru: [["İnternete kapalı ağda çalışacak mı?", "Kurum içi kurulum bunun için planlanıyor. Güncellemeler dosya olarak yüklenebilecek."]] }),
  U({ slug: "ad-scanner", ad: "AD Scanner", grup: "yonetim", ikon: "scanner", tur: "Zafiyet taraması", kisa: "Açıkları bulur ve önceliklendirir", bicim: "Yazılım", faz: 1, foto: "scanner", ekran: "scanner", ekranBas: "Bulgular",
    baslik: "Açıklarınızı saldırgandan önce bulun", giris: "AD Scanner sunucularınızı, sitelerinizi ve servislerinizi listeler. Bulduğu açıkları önem sırasına koyar, nasıl kapatılacağını Türkçe anlatır.",
    ozellik: [["Varlık envanteri", "Alan adları, sunucular ve servisler tek listede. Her birinin bir sorumlusu olur."], ["Sahiplik doğrulama", "Bir adres, size ait olduğu kanıtlanmadan taranmaz."], ["Önceliklendirme", "İnternete açık ve kritik sistemdeki açık listenin başına çıkar."], ["Yeniden kontrol", "Kapattığınız açık tekrar taranır, kapandığı görülmeden kayıt kapanmaz."]],
    soru: [["Tarama sistemlerimizi yavaşlatır mı?", "Hızını ve saatini siz belirlersiniz. Yoğun saatleri dışarıda bırakabilirsiniz."], ["Başkasının sitesini tarayabilir miyiz?", "Hayır. Sahipliği doğrulanmayan adres taranmaz."]] }),
  U({ slug: "ad-siem", ad: "AD SIEM", grup: "yonetim", ikon: "siem", tur: "Kayıt ve olay yönetimi", kisa: "Kayıtları toplar, olayları birleştirir", bicim: "Yazılım", faz: 2, foto: "siem", ekranBas: "Birleştirilen olaylar", kolon: ["Olay", "Kaynaklar", "Kayıt", "Önem"],
    satir: [["Çalınmış parola kullanımı", "WAF, VPN, Switch", "412", "Kritik", "y"], ["Mesai dışı yönetici girişi", "Firewall, Center", "6", "Orta", "o"], ["Yeni cihazdan dosya kopyalama", "NAC, Switch", "38", "Yüksek", "y"], ["Süresi dolan sertifika", "WAF", "2", "Orta", "o"], ["Planlı bakım", "Center", "120", "Bilgi", "d"]],
    baslik: "Binlerce kayıt yerine birkaç gerçek olay", giris: "AD SIEM bütün ürünlerden gelen kayıtları tek yerde toplar. Aynı saldırıya ait izleri birleştirip tek olay olarak gösterir.",
    ozellik: [["Merkezi kayıt", "Firewall, switch, sunucu ve uygulama kayıtları bir arada durur."], ["Olay birleştirme", "Farklı kaynaklardaki izleri aynı olaya bağlar."], ["Değişmez arşiv", "Kayıtlar sonradan değiştirilemeyecek biçimde saklanır."], ["Hazır raporlar", "Denetim için istenen tarih aralığını dışa aktarır."]],
    soru: [["Başka marka ürünlerin kayıtlarını alır mı?", "Yaygın kayıt biçimlerini gönderebilen cihazların desteklenmesi planlanıyor."]] }),
];

export const urunBul = (slug: string) => URUNLER.find((u) => u.slug === slug)!;
export const FAZ = ["", "İlk çıkacak ürün", "İkinci aşama", "Üçüncü aşama", "Dördüncü aşama"];
