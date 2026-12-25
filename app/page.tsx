import Link from "next/link";
import Acilis from "@/components/Acilis";
import Alt from "@/components/Alt";
import Dunya from "@/components/Dunya";
import Foto from "@/components/Foto";
import KomutaMerkezi from "@/components/KomutaMerkezi";
import Mimari from "@/components/Mimari";
import OlayIzi from "@/components/OlayIzi";
import { Cagri } from "@/components/Parca";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";
import { urunBul } from "@/lib/urunler";

const URUN = [
  { slug: "ad-firewall", baslik: "Ağınızın sınırını tek cihaz korusun", metin: "AD Firewall trafiği kullanıcıya, birime ve uygulamaya göre denetler. Saldırı engelleme, web filtresi ve VPN aynı cihazda." },
  { slug: "ad-switch", baslik: "Her portu, her katı, her arızayı görün", metin: "AD Switch ağı birimlere böler, cihazları kablodan besler. Bir port düştüğünde yerini ve etkilenenleri bildirir." },
  { slug: "ad-waf", baslik: "Web uygulamalarınızı saldırıya kapatın", metin: "Sitenize gelen her istek önce AD WAF'tan geçer. Saldırı kalıpları ve parola denemeleri sunucunuza ulaşmadan durur." },
] as const;

export default function AnaSayfa() {
  return (
    <>
      <Acilis />
      <Ust />
      <main id="icerik">
        <section className="kahraman">
          <div className="ilk-ekran">
            <Dunya />
            <div className="kap">
              <div className="kahraman-metin">
                <h1>İnternetten masanıza kadar bütün güvenlik tek sistemde</h1>
                <p>Web güvenliği, güvenlik duvarı ve ağ yönetimini tek platformda birleştiren siber güvenlik altyapısı.</p>
              </div>
              <div className="dugmeler"><Link className="dugme" href="/iletisim">Görüşme isteyin</Link><Link className="dugme cam" href="/urunler">Ürünleri inceleyin</Link></div>
            </div>
          </div>
        </section>

        <section className="komuta-bolum"><div className="kap">
          <div className="bas orta"><h2>Bütün altyapınız tek komuta ekranında</h2><p>Web siteleri, güvenlik duvarı, ağ cihazları ve açıklar için ayrı ayrı panel açmazsınız.</p></div>
          <KomutaMerkezi />
        </div></section>

        <section className="vitrin"><div className="kap">
          <div className="bas orta"><h2>AD ürün ailesi</h2><p>Firewall, switch, kablosuz ağ, web güvenliği ve merkezi yönetim. Tek ürünle başlayın, diğerlerini aynı panele ekleyin.</p></div>
          <Foto ad="aile" alt="AD Center, AD Firewall, AD Switch, AD SD-WAN ve AD Wi-Fi prototipleri" sizes="(max-width: 860px) 100vw, 1200px" />
          <p className="prototip">Görseller prototip tasarımıdır.</p>
          <Link href="/urunler" className="dugme">Bütün ürünleri görün</Link>
        </div></section>

        <section className="mimari-bolum"><div className="kap">
          <div className="bas"><h2>Dört katman, tek sistem</h2><p>Trafik yukarıdan aşağıya iner. Her katman kendi işini yapar, hepsi aynı kuralları ve kayıtları paylaşır.</p></div>
          <Mimari />
        </div></section>

        {URUN.map((u) => (
          <section key={u.slug} className="urun-satir"><div className="kap">
            <div><p className="urun-etiket">{urunBul(u.slug).ad}</p><h2>{u.baslik}</h2><p>{u.metin}</p><Link href={`/urunler/${u.slug}`} className="bag">{urunBul(u.slug).ad} ayrıntıları</Link></div>
            <Foto ad={urunBul(u.slug).foto} alt={`${urunBul(u.slug).ad} prototip görseli`} sizes="(max-width: 860px) 100vw, 760px" />
          </div></section>
        ))}

        <section className="iz-bolum"><div className="kap">
          <div className="bas"><h2>Üç ayrı uyarı yerine tek olay</h2><p>Aynı saldırı her sistemde farklı bir iz bırakır. AllData izleri birleştirir, size sonucu ve yapılacak işi gösterir.</p></div>
          <OlayIzi />
        </div></section>

        <section className="ana-red"><div className="kap"><div><h2>Güvenlik değerlendirme hizmetleri</h2><p>Sızma testi, Red Team tatbikatı ve doğrulama testleriyle kurumunuzun mevcut güvenlik düzeyi yetkilendirilmiş çalışmalarla değerlendirilir ve raporlanır.</p></div><Link className="dugme" href="/hizmetler">Hizmetleri inceleyin</Link></div></section>

        <section className="kurumlar"><div className="kap">
          <div className="bas"><h2>Kurumsal çözümler</h2><p>Tek bir ürünle değil, çözmek istediğiniz konuyla başlayın.</p></div>
          <ul>{COZUMLER.map((c) => <li key={c.slug}><Link href={`/cozumler/${c.slug}`}><h3>{c.ad}</h3><p>{c.giris}</p></Link></li>)}
            <li className="kurulum-kart"><Link href="/sorular"><h3>Kendi sunucunuzda da çalışır</h3><p>Kapalı ağlar için kurum içi kurulum planlanıyor.</p></Link></li></ul>
        </div></section>

        <Cagri />
      </main>
      <Alt />
    </>
  );
}
