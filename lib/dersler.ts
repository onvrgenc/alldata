/* Eğitim sayfasındaki kısa dersler: [grup, açıklama, [başlık, maddeler]] */
export const DERSLER: [string, string, [string, string[]][]][] = [
  ["Bütün personel", "Teknik bilgi gerektirmez. Her çalışanın bilmesi gereken üç konu.", [
    ["Güçlü parola nasıl olur?", ["Uzun olsun. Birbiriyle ilgisiz dört beş kelime, kısa ve karışık bir paroladan daha iyidir.", "Her hesapta farklı parola kullanın. Biri çalınırsa diğerleri güvende kalır.", "Parolaları deftere değil, kurumunuzun onayladığı parola yöneticisine yazın.", "Açılabilen her hesapta iki adımlı girişi açın."]],
    ["Telefonda parola isteyen biri aradı", ["Bilgi işlem dahil kimse parolanızı sormaz.", "Acele ettirmesi, korkutması veya bir yöneticinin adını kullanması uyarı işaretidir.", "Telefonu kapatın, kurumun bildiğiniz numarasını kendiniz arayın.", "Bilgi verdiyseniz hemen bildirin. Erken haber, zararı küçültür."]],
    ["Bulduğum USB belleği takabilir miyim?", ["Hayır. Kime ait olduğunu anlamak için bile takmayın.", "Bellek takıldığı anda zararlı yazılım çalıştırabilir.", "Bilgi işleme teslim edin, nerede bulduğunuzu söyleyin."]],
  ]],
  ["Bilgi işlem ekibi", "Günlük işin içinde uygulanabilecek temel önlemler.", [
    ["Yedek gerçekten işe yarar mı?", ["Üç kopya tutun, iki farklı ortamda saklayın, birini kurum dışında bulundurun.", "En az bir kopya ağdan ayrı olsun. Fidye yazılımı ulaşabildiği yedeği de şifreler.", "Geri yüklemeyi düzenli deneyin. Denenmemiş yedek, yedek sayılmaz."]],
    ["Ağı bölmeye nereden başlanır?", ["Önce misafir ağını ayırın, en kolay ve en hızlı kazanç budur.", "Kamera, yazıcı gibi güncellenmeyen cihazları kendi ağına alın.", "Sunucuları kullanıcı bilgisayarlarından ayırın, yalnızca gereken bağlantıya izin verin.", "Her adımda önce izleyin, sonra engelleyin."]],
    ["Olay anında ilk bir saat", ["Etkilenen cihazı ağdan ayırın ama kapatmayın. Bellekteki izler silinebilir.", "Saati ve yaptığınız her işlemi yazın.", "Ele geçirildiği düşünülen hesapların oturumlarını kapatın, parolalarını başka cihazdan değiştirin.", "Kurumunuzun belirlediği kişilere haber verin. Kişisel veri etkilendiyse hukuk birimini de çağırın."]],
  ]],
  ["Yöneticiler", "Karar verenler için, teknik ayrıntıya girmeden.", [
    ["Ekibime hangi soruları sormalıyım?", ["En kritik beş sistemimiz hangisi, durursa ne olur?", "Son yedekten geri dönmeyi en son ne zaman denedik?", "Kurumdan ayrılan birinin hesapları kaç günde kapanıyor?", "Bir saldırı olursa ilk kim aranacak?"]],
    ["Bütçe sınırlıysa ne önce gelir?", ["İki adımlı giriş, güncelleme ve denenmiş yedek. Üçü de yeni cihaz gerektirmez.", "Sonra ne koruduğunuzu bilmek: cihaz ve yazılım listesi.", "Yeni ürün almak bunlardan sonra gelir."]],
    ["Hata yapan çalışana nasıl davranmalı?", ["Bildirdiği için teşekkür edin. Cezadan korkan çalışan bir sonrakini saklar.", "Kişiyi değil, hatayı mümkün kılan süreci düzeltin.", "Yaşananı isim vermeden ekiple paylaşın."]],
  ]],
];
