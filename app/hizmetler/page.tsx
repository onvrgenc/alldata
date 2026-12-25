import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Alt from "@/components/Alt";
import { Tablo } from "@/components/HizmetMenu";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { gorusme, HIZMETLER, RAPOR } from "@/lib/hizmetler";

export const metadata: Metadata = { title: "Güvenlik değerlendirme hizmetleri", description: "Sızma testi, Red Team tatbikatı, sosyal mühendislik testi, Purple Team çalışması ve doğrulama testi hizmetleri." };

const SUREC = [
  ["Kapsam ve yetkilendirme", "Test edilecek sistemler, çalışma saatleri, iletişim kişileri ve kapsam dışı alanlar belirlenir.", "Yetkilendirme belgesi, gizlilik sözleşmesi"],
  ["Planlama", "Yöntem, ekip ve takvim oluşturulur. Yedekleme ve acil durdurma adımları doğrulanır.", "Test planı"],
  ["Uygulama", "Denemeler plana göre yürütülür. Kritik bulgular rapor beklenmeden bildirilir.", "İşlem kayıtları, acil bulgu bildirimi"],
  ["Raporlama", "Bulgular derecelendirilir, kanıt ve giderme önerileriyle birlikte belgelenir.", "Yönetici özeti, teknik rapor"],
  ["Giderme desteği", "Teknik ekibin soruları yanıtlanır, önerilerin uygulanması izlenir.", "Güncel bulgu izleme tablosu"],
  ["Doğrulama", "Giderilen bulgular yeniden sınanır ve sonuç belgelenir.", "Durum raporu"],
];
const STANDART = [["OWASP WSTG", "Web uygulaması test rehberi"], ["OWASP API Top 10", "API güvenlik riskleri"], ["NIST SP 800-115", "Teknik güvenlik testi rehberi"], ["PTES", "Sızma testi yürütme standardı"], ["MITRE ATT&CK", "Saldırgan teknikleri bilgi tabanı"], ["CVSS 3.1", "Zafiyet derecelendirme sistemi"]];
const DERECE: [string, string, string, string][] = [
  ["Kritik", "9,0 - 10,0", "Yetkisiz kişinin sistemi veya veriyi doğrudan ele geçirmesine imkân verir.", "Tespit edildiği gün"],
  ["Yüksek", "7,0 - 8,9", "Önemli veriye veya yetkiye erişim sağlar, sınırlı bir ön koşul gerektirir.", "Ara bildirim"],
  ["Orta", "4,0 - 6,9", "Etkisi sınırlıdır veya başka bir açıkla birlikte kullanılması gerekir.", "Rapor"],
  ["Düşük", "0,1 - 3,9", "Doğrudan zarara yol açmaz, saldırgana yardımcı bilgi verir.", "Rapor"],
];
const ESAS = [
  ["Yetkilendirme", "Sistem sahibinin yetkili imzası bulunan belge tamamlanmadan hiçbir teknik işlem yapılmaz."],
  ["Kapsam", "Çalışma yalnızca belgede yer alan sistemlerle sınırlıdır. Kapsam değişikliği yazılı onaya bağlıdır."],
  ["Gizlilik", "Kurum bilgileri ve bulgular yalnızca kurumun belirlediği kişilerle paylaşılır."],
  ["Kişisel veriler", "Erişimin mümkün olduğunu göstermek yeterli kabul edilir. Kişisel veri kopyalanmaz veya saklanmaz."],
  ["Hizmet sürekliliği", "Kesintiye yol açabilecek denemeler ayrıca onaylanmadıkça uygulanmaz."],
  ["Kayıt ve imha", "Test kayıtları şifreli saklanır, kararlaştırılan sürenin sonunda silinir ve durum yazılı olarak bildirilir."],
];
const SORU: [string, string][] = [
  ["Hizmet şu anda sunuluyor mu?", "Hizmetler ön görüşme aşamasındadır. Saha çalışmaları, ekip ve gerekli yeterlilik süreçlerinin tamamlanmasının ardından başlayacaktır."],
  ["AllData'nın sızma testi alanında TSE belgesi var mı?", "Henüz bulunmamaktadır. Belge şartı aranan alımlar için bu durumun dikkate alınmasını rica ederiz."],
  ["Sızma testi ile zafiyet taraması arasındaki fark nedir?", "Zafiyet taraması bilinen açıkları otomatik olarak listeler. Sızma testinde bulgular uzmanlarca doğrulanır, birlikte kullanıldıklarında oluşan risk değerlendirilir ve etkileri kanıtlanır."],
  ["Test sırasında kesinti yaşanır mı?", "Çalışma, kesinti riskini en aza indirecek biçimde planlanır. Risk bütünüyle ortadan kalkmadığı için çalışma saatleri, yedekleme ve acil durdurma adımları önceden belirlenir."],
  ["Hangi hizmetle başlanmalıdır?", "Daha önce test yaptırmamış kurumlar için sızma testi önerilir. Red Team tatbikatı, temel bulguları giderilmiş ve izleme altyapısı bulunan kurumlarda anlamlı sonuç verir."],
];

export default function Hizmetler() {
  return (
    <>
      <Ust />
      <main id="icerik" className="hz">
        <section className="hz-bas"><div className="kap">
          <div>
            <h1>Güvenlik değerlendirme hizmetleri</h1>
            <p>Kurumların sistem, ağ ve uygulamalarındaki güvenlik açıklarının yetkilendirilmiş testlerle tespit edilmesi, raporlanması ve giderildiğinin doğrulanmasına yönelik hizmetlerdir.</p>
            <div className="hz-dugme"><a className="dugme" href={gorusme()}>Kapsam görüşmesi talep edin</a><a className="dugme cizgili" href={RAPOR}>Örnek raporu inceleyin (PDF)</a></div>
            <p className="hz-durum"><strong>Hizmet durumu:</strong> Ön görüşme aşamasında. Saha çalışmaları, ekip ve yeterlilik süreçlerinin tamamlanmasının ardından başlayacaktır.</p>
          </div>
          <Image src="/belge/rapor.webp" width={1600} height={1200} preload sizes="(max-width: 860px) 100vw, 640px" alt="AllData örnek sızma testi raporunun kapağı ve bulgu sayfaları" />
        </div></section>

        <section className="hz-bol"><div className="kap">
          <div className="hz-b2"><h2>Hizmet kapsamı</h2><p>Hizmetler tek tek veya birbirini izleyen bir program olarak alınabilir. Aşağıdaki çizelge, kurumun ihtiyacına uygun hizmetin belirlenmesine yardımcı olur.</p></div>
          <Tablo ad="Hizmetlerin karşılaştırması" bas={["Hizmet", "Amaç", "Kapsam", "Bilgilendirme", "Temel çıktı"]} satir={HIZMETLER.map((h) => [<Link key={h.slug} href={`/hizmetler/${h.slug}`}>{h.ad}</Link>, h.kisa, h.kapsamDar, h.bilgi, h.cikti])} />
        </div></section>

        <section className="hz-bol gri"><div className="kap">
          <div className="hz-b2"><h2>Uygulama süreci</h2><p>Bütün çalışmalar altı aşamada yürütülür. Her aşamanın sonunda kuruma yazılı bir çıktı teslim edilir.</p></div>
          <Tablo ad="Uygulama süreci" bas={["Aşama", "Yapılan çalışma", "Çıktı"]} satir={SUREC.map(([a, b, c], i) => [`${i + 1}. ${a}`, b, c])} />
        </div></section>

        <section className="hz-bol"><div className="kap hz-iki">
          <div><h2>Esas alınan kaynaklar</h2><p>Test yöntemi, uluslararası kabul görmüş rehberlere dayanır. Hizmete göre kullanılan kaynaklar raporda belirtilir.</p></div>
          <dl className="hz-kaynak">{STANDART.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div></section>

        <section className="hz-bol gri"><div className="kap">
          <div className="hz-b2"><h2>Raporlama ve önem dereceleri</h2><p>Bulgular CVSS 3.1 temel puanına göre derecelendirilir. Kurumun iş etkisi ayrıca değerlendirilir ve giderme sırasına yansıtılır. <a href={RAPOR}>Örnek raporu inceleyebilirsiniz.</a></p></div>
          <Tablo ad="Önem dereceleri" bas={["Derece", "CVSS puanı", "Tanım", "Kuruma bildirim"]} satir={DERECE.map(([a, b, c, d]) => [<span key={a} className={`derece ${a[0]}`}>{a}</span>, b, c, d])} />
        </div></section>

        <section className="hz-bol"><div className="kap">
          <div className="hz-b2"><h2>Çalışma esasları</h2></div>
          <dl className="hz-esas">{ESAS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div></section>

        <section className="sorular"><div className="kap"><h2>Sık sorulan sorular</h2><Sorular liste={SORU} /></div></section>
        <section className="hz-son"><div className="kap"><div><h2>Kapsam görüşmesi</h2><p>Kurumunuzun ihtiyacını ve hedef takvimini iletmeniz yeterlidir. Teknik ayrıntılar güvenli bir kanal üzerinden alınır.</p></div><a className="dugme" href={gorusme()}>Görüşme talep edin</a></div></section>
      </main>
      <Alt />
    </>
  );
}
