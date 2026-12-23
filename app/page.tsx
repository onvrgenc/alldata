import Link from "next/link";
import Acilis from "@/components/Acilis";
import Alt from "@/components/Alt";
import Demo from "@/components/Demo";
import Dunya from "@/components/Dunya";
import Hat from "@/components/Hat";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { URUNLER } from "@/lib/urunler";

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
      <Acilis />
      <Ust />
      <main id="icerik">
        <section className="kahraman">
          <div className="ilk-ekran">
          <Dunya />
          <div className="kahraman-metin">
            <h1>İnternetten masanıza kadar bütün güvenlik tek sistemde</h1>
            <p>Web sitesi koruması, güvenlik duvarı ve ağ yönetimi bugün üç ayrı ürün. AllData üçünü tek platformda birleştirir.</p>
          </div>
          <div className="dugmeler">
            <Link className="dugme acik-zemin" href="/iletisim">Görüşme isteyin</Link>
            <Link className="dugme koyu-bos" href="/panel">Paneli inceleyin</Link>
          </div>
          </div>
          <Hat />
        </section>

        <section className="fark" id="ne-yapar">
          <h2>Üç sistemi ayrı ayrı yönetmeyi bırakın</h2>
          <div className="fark-iki">
            <div className="simdi">
              <h3>Bugün</h3>
              <div className="uclu">
                {["Web koruma servisi", "Güvenlik duvarı", "Ağ yönetim yazılımı"].map((x) => (
                  <div key={x}><strong>{x}</strong><span>Kendi paneli</span><span>Kendi kuralları</span><span>Kendi kayıtları</span><span>Kendi lisansı</span></div>
                ))}
              </div>
              <p>Bir saldırıyı anlamak için üç ekranda aynı saati ararsınız.</p>
            </div>
            <div className="birlikte">
              <h3>AllData ile</h3>
              <div className="tekli">
                <div><strong>Sur</strong><strong>Geçit</strong><strong>Omurga</strong></div>
                <p>Tek panel, ortak kurallar, birleşik kayıt</p>
              </div>
              <p>Sur&apos;da yakalanan bir adres, Geçit ve Omurga&apos;da da engellenir.</p>
            </div>
          </div>
        </section>

        <section className="kapsam" id="kapsam">
          <h2>Platformun içinde ne var?</h2>
          <div className="kapsam-uc">
            {URUNLER.filter((u) => u.slug !== "tarama").map((u) => (
              <div key={u.slug}>
                <h3><Link href={`/urunler/${u.slug}`}>{u.ad}</Link></h3>
                <p className="kapsam-ne">{u.kisa}</p>
                <dl>{u.ozellik.map(([b, m]) => <div key={b}><dt>{b}</dt><dd>{m}</dd></div>)}</dl>
              </div>
            ))}
          </div>
          <div className="kapsam-alt">
            <h3><Link href="/urunler/tarama">Tarama</Link></h3>
            <p>Üç katmanın altında çalışır: bütün varlıklarınızı listeler, açıklarını bulur ve hangisini önce kapatmanız gerektiğini söyler.</p>
          </div>
        </section>

        <section className="panel-bolum">
          <h2>Hepsi aynı ekranda</h2>
          <p>Ürünler arasında geçin, her birinin panelde nasıl göründüğüne bakın.</p>
          <Demo />
        </section>

        <section className="nasil" id="nasil">
          <h2>Nasıl çalışır?</h2>
          <ol>{ADIM.map(([b, m]) => <li key={b}><h3>{b}</h3><p>{m}</p></li>)}</ol>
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
