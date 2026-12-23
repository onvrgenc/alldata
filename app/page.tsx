import Link from "next/link";
import Alt from "@/components/Alt";
import Demo from "@/components/Demo";
import KalePlani from "@/components/KalePlani";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { URUNLER } from "@/lib/urunler";

const ISLER: [string, string, string, string][] = [
  ["Sunucularınızda bilmediğiniz bir açık var.", "bulur ve nasıl kapatılacağını yazar.", "Tarama", "tarama"],
  ["Birisi web sitenize saldırıyor.", "zararlı isteği siteye ulaşmadan durdurur.", "Sur", "sur"],
  ["Yetkisiz biri ağınıza girmeye çalışıyor.", "bağlantıyı keser ve size haber verir.", "Geçit", "gecit"],
  ["Bir kattaki internet gitti, nedeni belli değil.", "arızalı cihazı ve kimlerin etkilendiğini gösterir.", "Omurga", "omurga"],
];

const ADIM = [
  ["Kurulur", "Kurumunuzun sunucusuna yüklenir. Mevcut sistemlerinizi değiştirmeden yanlarında çalışmaya başlar."],
  ["Tanır", "Sitelerinizi, sunucularınızı ve ağ cihazlarınızı listeler. Her birine bir sorumlu atarsınız."],
  ["İzler ve durdurur", "Gelen trafiği kurallarınıza göre inceler. Zararlı olanı engeller, şüpheli olanı işaretler."],
  ["Anlatır", "Ne olduğunu, kimi etkilediğini ve ne yapmanız gerektiğini Türkçe yazar."],
];

const KURUM = [
  ["Belediyeler", "Vatandaşa açık başvuru ve ödeme sayfaları, dağınık hizmet binaları", "Sur ve Geçit"],
  ["Üniversiteler", "Binlerce öğrenci cihazı, birimlerin kendi açtığı siteler", "Tarama ve Omurga"],
  ["Hastaneler", "Durmaması gereken sistemler, ağa bağlı tıbbi cihazlar", "Omurga ve Geçit"],
  ["Taşra teşkilatları", "Küçük bilgi işlem ekibi, uzaktan yönetilen çok sayıda nokta", "Omurga ve Geçit"],
  ["Şirketler", "Şubeler, uzaktan çalışanlar ve müşteriye açık uygulamalar", "Sur ve Tarama"],
];

const KURULUM: [string, string, string, string][] = [
  ["Sistem nerede çalışır?", "Kendi sunucunuzda", "Türkiye'deki veri merkezinde", "İkisinin birleşimi"],
  ["Kayıtlar nerede durur?", "Kurum içinde", "Türkiye'de", "Kurum içinde"],
  ["Güncellemeyi kim yapar?", "Siz onaylarsınız", "Biz yaparız", "Birlikte planlarız"],
  ["Kime uygun?", "Kapalı ağı olan kurumlar", "Küçük ekipler ve şirketler", "Çok şubeli kurumlar"],
];

const SORU: [string, string][] = [
  ["AllData şu anda kullanılabiliyor mu?", "Henüz değil. Tasarım ve ilk ürün olan Tarama üzerinde çalışıyoruz. Erken kullanıcı olmak isteyen kurumlarla görüşüyoruz."],
  ["İnternete kapalı ağda çalışacak mı?", "Kurum içi kurulum bunun için planlanıyor. Güncellemeler dosya olarak alınıp içeride yüklenebilecek."],
  ["Bütün ürünleri birlikte almak zorunda mıyız?", "Hayır. Tek ürünle başlayabilir, sonra diğerlerini aynı panele ekleyebilirsiniz."],
  ["Açık kaynak bileşen kullanıyor musunuz?", "Gerektiğinde evet. Kullandığımız bileşenleri ve lisanslarını yayımlayacağız."],
  ["Fiyatı ne olacak?", "Fiyatlar henüz belli değil. Erken kullanıcı kurumlarla kapsamı birlikte belirliyoruz."],
];

export default function AnaSayfa() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="kahraman">
          <svg className="kahraman-desen" viewBox="-345 -335 690 690" aria-hidden="true">
            {[320, 250, 180, 110].map((r) => (
              <g key={r}><rect x={-r * 0.72} y={-r * 0.72} width={r * 1.44} height={r * 1.44} /><rect x={-r * 0.72} y={-r * 0.72} width={r * 1.44} height={r * 1.44} transform="rotate(45)" /></g>
            ))}
          </svg>
          <h1>Kurumunuzun siber güvenliğini tek panelden yönetin</h1>
          <p>AllData bir siber güvenlik platformudur. Açıklarınızı bulur, web sitelerinize gelen saldırıları durdurur, ağınıza giriş çıkışı denetler ve cihazlarınızı izler. Kamu kurumları ve şirketler için Türkiye&apos;de geliştiriliyor.</p>
          <div className="dugmeler">
            <Link className="dugme acik-zemin" href="/iletisim">Görüşme isteyin</Link>
            <Link className="dugme koyu-bos" href="/panel">Paneli inceleyin</Link>
          </div>
        </section>
        <div className="demo-zemin"><Demo /></div>

        <section className="ne-yapar" id="ne-yapar">
          <h2>AllData ne yapar?</h2>
          <p className="ozet">Bugün bir kurum bu işler için ayrı ayrı yazılımlar, cihazlar ve ekranlar kullanıyor. AllData hepsini tek yerde toplar.</p>
          <ul>
            {ISLER.map(([sorun, is, ad, slug]) => (
              <li key={slug}><p className="sorun">{sorun}</p><p className="is"><Link href={`/urunler/${slug}`}>{ad}</Link> {is}</p></li>
            ))}
          </ul>
        </section>

        <section className="nasil" id="nasil">
          <h2>Nasıl çalışır?</h2>
          <ol>{ADIM.map(([b, m]) => <li key={b}><h3>{b}</h3><p>{m}</p></li>)}</ol>
        </section>

        <section className="urunler" aria-labelledby="u">
          <h2 id="u">Dört ürün, tek panel</h2>
          <div className="urun-liste">
            {URUNLER.map((u) => (
              <Link key={u.slug} href={`/urunler/${u.slug}`}>
                <h3>{u.ad}</h3><p>{u.giris}</p><span className="incele">{u.ad} ürününü inceleyin</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="plan-bolum" aria-labelledby="p">
          <div className="plan-bas"><h2 id="p">Kurumunuzun ağı tek surun içinde</h2><p>Kale gibi iç içe üç katman: biri aşılırsa sıradaki karşılar. Katmanı seçin, neyi durdurduğunu görün.</p></div>
          <KalePlani />
        </section>

        <section className="anlati">
          <div className="anlati-metin">
            <h2>Üç ayrı uyarı, tek olay</h2>
            <p>Aynı saldırı web sitenizde, güvenlik duvarınızda ve ağ cihazlarınızda ayrı ayrı iz bırakır. AllData bu izleri birleştirir, size tek bir olay ve yapılacak işi gösterir.</p>
          </div>
          <div className="olay-kart">
            <p className="ornek-not">Örnek olay</p>
            <h3>Çalınmış bir parola kullanılıyor olabilir</h3>
            <ol>
              <li><time>21:41</time><span><strong>Sur</strong> Aynı hesap için 340 başarısız giriş</span></li>
              <li><time>21:58</time><span><strong>Geçit</strong> Hesap, alışılmadık bir yerden VPN&apos;e bağlandı</span></li>
              <li><time>22:03</time><span><strong>Omurga</strong> Bağlantı, dosya sunucusunu taramaya başladı</span></li>
            </ol>
            <p className="yapilacak"><strong>Yapılacak:</strong> Hesabı kilitleyin, açık bağlantıları kapatın.</p>
          </div>
        </section>

        <section className="anlati ters">
          <div className="anlati-metin">
            <h2>Denetçi sorduğunda yanıt hazır</h2>
            <p>Her kuralın bir sahibi, nedeni ve onaylayanı olur. Değişiklik geçmişi silinmez, istenen tarih aralığı rapor olarak dışa aktarılır.</p>
          </div>
          <div className="degisiklik">
            <p className="ornek-not">Örnek değişiklik kaydı</p>
            <h3>Bakım firması, yedek sunucusuna bağlanabilir</h3>
            <dl>
              <div><dt>İsteyen</dt><dd>Sistem birimi, 18 Aralık 10:12</dd></div>
              <div><dt>Neden</dt><dd>Yıl sonu yedekleme bakımı</dd></div>
              <div><dt>Onaylayan</dt><dd>Bilgi işlem müdürü, 18 Aralık 11:40</dd></div>
              <div><dt>Bitiş</dt><dd>30 Aralık 18:00</dd></div>
            </dl>
          </div>
        </section>

        <section className="kurum-tablo" id="kurumlar">
          <h2>Her kurumun derdi farklı</h2>
          <ul>
            {KURUM.map(([k, d, u]) => <li key={k}><h3>{k}</h3><p>{d}</p><span>{u} ile başlar</span></li>)}
          </ul>
        </section>

        <section className="kurulum" id="kurulum">
          <h2>Nereye kurulacağına siz karar verin</h2>
          <p className="ozet">Üç kurulum biçimi planlıyoruz.</p>
          <div className="kaydir" tabIndex={0} role="region" aria-label="Kurulum seçenekleri tablosu">
            <table>
              <thead><tr><td /><th scope="col">Kurum içi</th><th scope="col">Barındırılan</th><th scope="col">Karma</th></tr></thead>
              <tbody>{KURULUM.map(([s, a, b, c]) => <tr key={s}><th scope="row">{s}</th><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section className="yol-haritasi" id="yol">
          <h2>Neredeyiz, sırada ne var?</h2>
          <p className="ozet">Bir ürün hazır olmadan burada hazır yazmaz.</p>
          <ol>
            {URUNLER.map((u) => (
              <li key={u.slug}><h3>{u.ad}</h3><p>{u.kisa}.</p><span className={u.durum === "Sırada" ? "durum etkin" : "durum"}>{u.durum}</span></li>
            ))}
          </ol>
        </section>

        <section className="sorular" id="sorular">
          <h2>Sık sorulanlar</h2>
          <Sorular liste={SORU} />
        </section>

        <section className="cagri">
          <h2>Erken kullanıcı kurumlardan biri olun</h2>
          <p>Hangi sistemleri kullandığınızı ve en çok neyin zaman aldığını yazın. Önceliği birlikte belirleyelim.</p>
          <Link className="dugme acik-zemin" href="/iletisim">Görüşme isteyin</Link>
        </section>
      </main>
      <Alt />
    </>
  );
}
