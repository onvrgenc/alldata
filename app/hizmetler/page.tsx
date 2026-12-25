import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import SaldiriYolu from "@/components/SaldiriYolu";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { gorusme, HIZMETLER } from "@/lib/hizmetler";

export const metadata: Metadata = { title: "Red Team hizmetleri", description: "Sızma testi, Red Team tatbikatı, sosyal mühendislik testi, Purple Team çalışması ve doğrulama testi." };

const DONGU = [["Dene", "Red Team açığı bulur ve kanıtlar.", "k"], ["Kapat", "Ekibiniz açığı kapatır, ürünler korumayı devralır.", "m"], ["Yeniden dene", "Aynı yöntem bir daha uygulanır.", "k"], ["İzle", "Blue Team benzer denemeleri sürekli takip eder.", "m"]];
const KURAL = [
  ["Yazılı izin olmadan başlamayız", "Kapsam, tarih ve yetkili imzası tamamlanmadan tek bir istek bile göndermeyiz. İzinsiz test suçtur."],
  ["Kapsamın dışına çıkmayız", "Listede olmayan bir sisteme rastlarsak durur, size sorarız."],
  ["Veriyi almayız", "Erişimin mümkün olduğunu göstermek yeter. Kişisel veri kopyalanmaz."],
  ["Kritik açığı bekletmeyiz", "Acil bir açık bulunursa rapor beklenmez, aynı gün haber verilir."],
];
const SORU: [string, string][] = [
  ["Hizmet şu anda veriliyor mu?", "Henüz değil. Ekip ve gerekli yeterlilikler tamamlanınca başlayacak. İhtiyacınızı şimdiden konuşabiliriz."],
  ["Sızma testi ile Red Team tatbikatı arasındaki fark nedir?", "Sızma testi belirli sistemlerdeki açıkları olabildiğince eksiksiz bulur. Tatbikat ise bir hedefe ulaşmayı dener ve ekibinizin bunu fark edip etmediğini ölçer."],
  ["Test sırasında sistemlerimiz durur mu?", "Test, kesinti yaratmayacak şekilde planlanır ama hiçbir testte risk sıfır değildir. Bu yüzden saatler, yedekler ve acil durdurma hattı önceden belirlenir."],
  ["Kendi ürünlerinizi de test ediyor musunuz?", "Her ürün yayından önce aynı yöntemle sınanacak. Kendi ürünümüz için bağımsız bir ekibin testi de gerekir, çünkü kimse kendi sınavının tek hakemi olmamalı."],
];

export default function Hizmetler() {
  return (
    <>
      <Ust />
      <main id="icerik" className="rt">
        <SaldiriYolu />
        <section className="rt-liste"><div className="kap">
          <div className="bas"><h2>Red Team hizmetleri</h2><p>Nereden başlayacağınız, bugüne kadar ne denediğinize bağlı. Daha önce test yaptırmadıysanız sızma testi doğru ilk adımdır.</p></div>
          <ul>{HIZMETLER.map((h) => <li key={h.slug}><Link href={`/hizmetler/${h.slug}`}><h3>{h.ad}</h3><p>{h.kisa}.</p><span>{h.kime}</span></Link></li>)}</ul>
        </div></section>

        <section className="rt-dongu"><div className="kap">
          <div className="bas"><h2>Kırmızı bulur, mavi kapatır</h2><p>Tek seferlik bir test bir fotoğraftır. Asıl güvenlik, iki tarafın sırayla çalıştığı döngüyle oluşur.</p></div>
          <ol>{DONGU.map(([a, m, r]) => <li key={a} className={r}><h3>{a}</h3><p>{m}</p></li>)}</ol>
        </div></section>

        <section className="rt-rapor"><div className="kap">
          <div><h2>Raporu okuyan ne yapacağını bilsin</h2><p>Her bulgu dört soruya yanıt verir: ne bulundu, ne olabilir, nasıl kanıtlandı, nasıl kapanır.</p><p>Yöneticiye ayrı bir özet, teknik ekibe ayrı bir ayrıntı hazırlanır.</p></div>
          <article className="rapor" aria-label="Örnek bulgu">
            <p className="rp-ust"><span>Bulgu 03</span><em>Örnek rapor</em></p>
            <h3>Başvuru numarası değiştirilerek başkasının belgesi görülebiliyor</h3>
            <p className="rp-onem"><b>Kritik</b><span aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} data-d={i < 9 || undefined} />)}</span></p>
            <dl>
              <div><dt>Etki</dt><dd>Oturum açmış herhangi bir kullanıcı, diğer başvuru sahiplerinin belgelerine ulaşabilir.</dd></div>
              <div><dt>Kanıt</dt><dd>İki test hesabıyla denendi. Gerçek kişilere ait belge açılmadı.</dd></div>
              <div><dt>Kapatma</dt><dd>Sunucu, belgeyi göstermeden önce başvurunun bu kullanıcıya ait olduğunu denetlemeli.</dd></div>
              <div><dt>Geçici önlem</dt><dd><Link href="/urunler/ad-waf">AD WAF</Link> ile art arda numara denemeleri sınırlanabilir.</dd></div>
            </dl>
          </article>
        </div></section>

        <section className="rt-kural"><div className="kap"><h2>Kurallarımız</h2><dl>{KURAL.map(([a, m]) => <div key={a}><dt>{a}</dt><dd>{m}</dd></div>)}</dl></div></section>
        <section className="sorular"><div className="kap"><h2>Sorular</h2><Sorular liste={SORU} /></div></section>
        <section className="cagri"><div className="kap"><h2>Önce neyi denememizi istersiniz?</h2><p>Kurumunuzu ve merak ettiğiniz konuyu yazın. İlk e-postaya IP adresi veya ağ şeması eklemeyin.</p><a className="dugme beyaz" href={gorusme()}>Ön görüşme isteyin</a></div></section>
      </main>
      <Alt />
    </>
  );
}
