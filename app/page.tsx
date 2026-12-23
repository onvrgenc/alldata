import Link from "next/link";
import Acilis from "@/components/Acilis";
import Alt from "@/components/Alt";
import Cagri from "@/components/Cagri";
import Dunya from "@/components/Dunya";
import Birlesim from "@/components/sahne/Birlesim";
import Mesajlar from "@/components/sahne/Mesajlar";
import Sahne from "@/components/sahne/Sahneler";
import Ust from "@/components/Ust";

const ANLATIM = [
  { slug: "sur", baslik: "Saldırı sitenize ulaşamaz", metin: "Sur, web sitenizin önünde durur. Kötü istekler duvara çarpar, ziyaretçileriniz kapıdan geçer.", bag: "Sur nasıl korur?" },
  { slug: "gecit", baslik: "Ağınıza yalnızca tanıdıklarınız girer", metin: "Geçit herkese kim olduğunu sorar. Çalışanınıza kapıyı açar, yabancıyı geri gönderir.", bag: "Geçit nasıl karar verir?" },
  { slug: "omurga", baslik: "Arızayı aramazsınız, o size yerini söyler", metin: "Omurga bütün ağ cihazlarınızı izler. Biri düşerse hangi katta olduğunu gösterir.", bag: "Omurga neleri izler?" },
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
            <div className="kahraman-metin">
              <h1>İnternetten masanıza kadar bütün güvenlik tek sistemde</h1>
              <p>Web sitesi koruması, güvenlik duvarı ve ağ yönetimi bugün üç ayrı ürün. AllData üçünü tek platformda birleştirir.</p>
            </div>
            <div className="dugmeler">
              <Link className="dugme acik-zemin" href="/iletisim">Görüşme isteyin</Link>
              <Link className="dugme koyu-bos" href="/panel">Paneli inceleyin</Link>
            </div>
          </div>
        </section>

        <Birlesim />

        {ANLATIM.map((a) => (
          <section key={a.slug} className={`anlatim anlatim-${a.slug}`}>
            <div><h2>{a.baslik}</h2><p>{a.metin}</p><Link href={`/urunler/${a.slug}`}>{a.bag}</Link></div>
            <Sahne ad={a.slug} />
          </section>
        ))}

        <section className="konusma">
          <div><h2>Sizinle Türkçe konuşur</h2><p>Kod ve kısaltma yok. Ne oldu, neden oldu, ne yapmalısınız: hepsi düz cümleyle.</p></div>
          <Mesajlar />
        </section>

        <Cagri />
      </main>
      <Alt />
    </>
  );
}
