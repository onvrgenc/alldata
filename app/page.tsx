import Link from "next/link";
import Acilis from "@/components/Acilis";
import Alt from "@/components/Alt";
import Dunya from "@/components/Dunya";
import Ekran from "@/components/Ekranlar";
import KomutaMerkezi from "@/components/KomutaMerkezi";
import Mimari from "@/components/Mimari";
import OlayIzi from "@/components/OlayIzi";
import { Cagri } from "@/components/Parca";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";

const URUN = [
  { slug: "sur", baslik: "Web uygulamalarınızı saldırıya kapatın", metin: "Sitenize gelen her istek önce Sur'dan geçer. Saldırı kalıpları, parola denemeleri ve istek yığılmaları sunucunuza ulaşmadan durur.", madde: ["Web uygulama güvenlik duvarı", "DDoS sınırlama ve bot ayıklama", "DNS, hızlandırma ve sertifika yönetimi"] },
  { slug: "gecit", baslik: "Kimin neye erişeceğini tek kuralla belirleyin", metin: "Kurallar port numarasıyla değil, birim ve uygulama adıyla yazılır. Her kuralın sahibi, gerekçesi ve bitiş tarihi olur.", madde: ["Yeni nesil güvenlik duvarı", "Saldırı tespiti ve engelleme", "VPN ve şubeler arası SD-WAN"] },
  { slug: "omurga", baslik: "Arızanın yerini dakikalar içinde görün", metin: "Anahtarlar, erişim noktaları ve sunucular tek haritada. Bir cihaz düştüğünde yeri, nedeni ve kimleri etkilediği bellidir.", madde: ["Anahtar ve Wi-Fi yönetimi", "Ağ erişim denetimi", "Ayar yedeği ve değişiklik kaydı"] },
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
              <div className="dugmeler"><Link className="dugme" href="/iletisim">Görüşme isteyin</Link><Link className="dugme cam" href="/urunler">Platformu inceleyin</Link></div>
            </div>
          </div>
        </section>

        <section className="komuta-bolum"><div className="kap">
          <div className="bas orta"><h2>Bütün altyapınız tek komuta ekranında</h2><p>Web siteleri, güvenlik duvarı, ağ cihazları ve açıklar için ayrı ayrı panel açmazsınız.</p></div>
          <KomutaMerkezi />
        </div></section>

        <section className="mimari-bolum"><div className="kap">
          <div className="bas"><h2>Dört katman, tek platform</h2><p>Trafik yukarıdan aşağıya iner. Her katman kendi işini yapar, hepsi aynı kuralları ve kayıtları paylaşır.</p></div>
          <Mimari />
        </div></section>

        {URUN.map((u) => (
          <section key={u.slug} className="urun-satir"><div className="kap">
            <div><h2>{u.baslik}</h2><p>{u.metin}</p><ul>{u.madde.map((m) => <li key={m}>{m}</li>)}</ul><Link href={`/urunler/${u.slug}`} className="bag">Ürünü inceleyin</Link></div>
            <Ekran slug={u.slug} />
          </div></section>
        ))}

        <section className="iz-bolum"><div className="kap">
          <div className="bas"><h2>Üç ayrı uyarı yerine tek olay</h2><p>Aynı saldırı her sistemde farklı bir iz bırakır. AllData izleri birleştirir, size sonucu ve yapılacak işi gösterir.</p></div>
          <OlayIzi />
        </div></section>

        <section className="kurumlar"><div className="kap">
          <div className="bas"><h2>Kurumunuza göre başlayın</h2></div>
          <ul>{COZUMLER.map((c) => <li key={c.slug}><Link href={`/cozumler/${c.slug}`}><h3>{c.ad}</h3><p>{c.giris}</p></Link></li>)}
            <li className="kurulum-kart"><Link href="/kurulum"><h3>Kendi sunucunuzda da çalışır</h3><p>Kapalı ağlar için kurum içi kurulum planlanıyor.</p></Link></li></ul>
        </div></section>

        <Cagri />
      </main>
      <Alt />
    </>
  );
}
