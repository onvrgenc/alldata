import type { Metadata } from "next";
import AltMenu from "@/components/AltMenu";
import { SayfaBasi } from "@/components/Parca";

export const metadata: Metadata = { title: "İnsan kaynakları", description: "AllData'da çalışma biçimi, ekip kurulacak alanlar ve başvuru." };
const ALAN = [
  ["Ağ ve sistem yazılımı", "Güvenlik duvarı, VPN ve ağ anahtarı tarafı. Linux ağ yapısını bilen, düşük seviyede kod yazabilen kişiler."],
  ["Güvenlik araştırması", "Zafiyet taraması ve saldırı kalıpları. Bulduğunu anlaşılır yazabilen kişiler."],
  ["Arayüz ve ürün", "Panel ve web tarafı. Karmaşık veriyi sade gösterebilen tasarımcı ve geliştiriciler."],
  ["Kurulum ve destek", "Kurumlarla sahada çalışan ekip. Bilgi işlem deneyimi olan, sabırlı anlatan kişiler."],
];
const ISTEK = [
  ["Yaptığınız iş, diplomanızdan önce gelir", "Lise, üniversite veya kendi kendine öğrenme fark etmez. Yaptığınız bir işi gösterin yeter."],
  ["Öğrenmeye vakit ayrılır", "Bu alan hızlı değişiyor. Okumak ve denemek işin parçasıdır."],
  ["Soru sormak serbesttir", "Bilmediğini söyleyen kişi, tahminle ilerleyenden daha güvenlidir."],
];
const govde = "Ad soyad:\nİlgilendiğim alan:\nBugüne kadar yaptığım bir iş (bağlantı olabilir):\nNeden AllData:\n";
const posta = `mailto:info@alldata.com.tr?subject=${encodeURIComponent("Başvuru")}&body=${encodeURIComponent(govde)}`;

export default function InsanKaynaklari() {
  return (
    <>
      <SayfaBasi baslik="Bu sistemi birlikte kuralım" metin="Küçük bir girişimiz. Ekibi, ürünler ilerledikçe adım adım büyüteceğiz." />
      <AltMenu />
      <section className="dertler ik"><div className="kap">
        <h2>Ekip kuracağımız alanlar</h2>
        <p className="ik-durum">Şu anda açık ilan yok. İlgilendiğiniz alan için şimdiden yazabilirsiniz.</p>
        {ALAN.map(([a, m]) => <div key={a} className="dert"><h3>{a}</h3><p>{m}</p></div>)}
      </div></section>
      <section className="nasil hedef uc"><div className="kap"><h2>Nasıl çalışmak istiyoruz?</h2><ul>{ISTEK.map(([a, m]) => <li key={a}><h3>{a}</h3><p>{m}</p></li>)}</ul></div></section>
      <section className="basvuru"><div className="kap">
        <div><h2>Başvuru</h2><p>Düğmeye basınca e-posta uygulamanızda kısa bir taslak açılır. Dört satırı doldurup gönderin.</p><p>Doğrudan yazmak isterseniz: <a href="mailto:info@alldata.com.tr">info@alldata.com.tr</a></p></div>
        <div><a className="dugme" href={posta}>Başvuru e-postası hazırlayın</a><p className="uyari">T.C. kimlik numarası, sağlık bilgisi, adres veya kimlik fotoğrafı göndermeyin. İlk başvuruda bunlara ihtiyacımız yok. Başvurunuz en çok 1 yıl saklanır, ayrıntısı <a href="/yasal/aydinlatma-metni">aydınlatma metnindedir</a>.</p></div>
      </div></section>
    </>
  );
}
