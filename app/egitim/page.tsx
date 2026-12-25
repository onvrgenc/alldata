import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Oltalama from "@/components/Oltalama";
import { SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { DERSLER } from "@/lib/dersler";

export const metadata: Metadata = { title: "Eğitim", description: "Sahte e-postayı tanıma alıştırması ve personel, bilgi işlem ekibi ile yöneticiler için kısa güvenlik dersleri." };

export default function Egitim() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Güvenlik, onu kullanan insanla başlar" metin="Birkaç dakikada okunan dersler ve bir alıştırma. Ücretsiz, üyelik istemez, ekibinizle paylaşabilirsiniz." />
        <section className="olta-bolum"><div className="kap">
          <div className="bas"><h2>Bu e-posta sahte. Nereden anlarsınız?</h2><p>İçinde beş uyarı işareti var. Şüphelendiğiniz yere dokunun.</p></div>
          <Oltalama />
        </div></section>
        {DERSLER.map(([ad, metin, ders]) => (
          <section key={ad} className="sorular"><div className="kap">
            <div><h2>{ad}</h2><p className="ders-metin">{metin}</p></div>
            <div className="soru-liste ders">{ders.map(([b, m]) => <details key={b}><summary>{b}</summary><ul>{m.map((x) => <li key={x}>{x}</li>)}</ul></details>)}</div>
          </div></section>
        ))}
        <section className="cagri"><div className="kap"><h2>Kurumunuza özel eğitim</h2><p>Personelinize uygun içerik ve tatbikat planlıyoruz. Kaç kişi olduğunuzu ve hangi konulara ihtiyaç duyduğunuzu yazın.</p><Link className="dugme beyaz" href="/iletisim">Eğitim için yazın</Link></div></section>
      </main>
      <Alt />
    </>
  );
}
