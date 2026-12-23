import Link from "next/link";
import KalePlani from "@/components/KalePlani";
import Logo from "@/components/Logo";

const OLCUTLER = [
  ["Kurum içinde çalışacak", "Sistem kendi sunucunuza kurulacak. Kayıtlar kurum dışına çıkmadan saklanacak."],
  ["Kayıtlar denetime hazır olacak", "Kim, ne zaman, neyi değiştirdi sorusunun yanıtı tek ekranda duracak ve dışa aktarılacak."],
  ["Yetki göreve göre verilecek", "Birim sorumlusu kendi birimini görecek. Kritik değişiklikler ikinci bir onay isteyecek."],
  ["Türkçe konuşacak", "Uyarılar ne olduğunu ve ne yapmanız gerektiğini Türkçe anlatacak."],
];

const YOL = [
  ["Varlık envanteri ve zafiyet taraması", "Neyiniz var, hangisi açık veriyor? Yalnızca sahipliği doğrulanan adresler taranır.", "Sırada"],
  ["Sur", "Web uygulamalarının önüne geçen koruma ve saldırı kayıtları.", "Planlandı"],
  ["Geçit", "Güvenlik duvarı, saldırı tespiti ve VPN yönetimi.", "Planlandı"],
  ["Omurga", "Ağ cihazlarının envanteri, ayar yedekleri ve arıza takibi.", "Planlandı"],
];

const POSTA = "mailto:info@alldata.com.tr?subject=AllData%20g%C3%B6r%C3%BC%C5%9Fme%20talebi";

export default function AnaSayfa() {
  return (
    <>
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <header className="ust">
        <Link href="/" aria-label="AllData ana sayfa"><Logo /></Link>
        <nav aria-label="Ana menü">
          <a href="#kurumlar">Kurumlar</a>
          <a href="#yol">Yol haritası</a>
          <Link href="/panel">Panel</Link>
        </nav>
        <a className="dugme kucuk" href={POSTA}>Görüşme isteyin</a>
      </header>

      <main id="icerik">
        <section className="giris">
          <h1>Kurumunuzun ağı tek surun içinde</h1>
          <div className="giris-yan">
            <p>
              AllData; web uygulamalarınızı, ağ geçidinizi ve iç ağınızı tek Türkçe panelden
              korumanız için Türkiye&apos;de geliştiriliyor.
            </p>
            <div className="dugmeler">
              <a className="dugme" href={POSTA}>Görüşme isteyin</a>
              <Link className="dugme bos" href="/panel">Paneli inceleyin</Link>
            </div>
          </div>
        </section>

        <KalePlani />

        <section className="kurumlar" id="kurumlar">
          <div className="kurumlar-bas">
            <h2>Kamu kurumunun çalışma biçimine göre tasarlanıyor</h2>
            <p>
              Bakanlık birimi, belediye, üniversite, hastane ya da şirket: verinin nerede durduğu
              ve kimin neye eriştiği her kurumda ilk sorudur. Kararlarımızı bu sorulara göre alıyoruz.
            </p>
          </div>
          <dl>
            {OLCUTLER.map(([b, m]) => (
              <div key={b}><dt>{b}</dt><dd>{m}</dd></div>
            ))}
          </dl>
        </section>

        <section className="yol-haritasi" id="yol">
          <h2>Neredeyiz, sırada ne var?</h2>
          <p className="ozet">Platform geliştirme aşamasında. Bir bölüm hazır olmadan burada hazır yazmaz.</p>
          <ol>
            {YOL.map(([b, m, d]) => (
              <li key={b}>
                <h3>{b}</h3>
                <p>{m}</p>
                <span className={d === "Sırada" ? "durum etkin" : "durum"}>{d}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="cagri">
          <h2>Kurumunuzun ihtiyacını dinleyelim</h2>
          <p>Hangi sistemleri kullandığınızı ve en çok neyin zaman aldığını yazın. Erken kullanıcı kurumlarla birlikte geliştiriyoruz.</p>
          <a className="dugme acik-zemin" href={POSTA}>E-posta gönderin</a>
        </section>
      </main>

      <footer className="alt">
        <Logo />
        <p>AllData özel bir girişimdir, resmî bir kamu kurumu sitesi değildir.</p>
        <a href="mailto:info@alldata.com.tr">info@alldata.com.tr</a>
      </footer>
    </>
  );
}
