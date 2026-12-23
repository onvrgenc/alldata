import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { URUNLER } from "@/lib/urunler";

export const metadata: Metadata = { title: "Yol haritası" };

export default function YolHaritasi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Neredeyiz, sırada ne var?" metin="AllData geliştirme aşamasında. Ürünler aşağıdaki sırayla tamamlanacak." />
        <section className="durak"><div className="kap">
          <ol>
            <li className="simdi"><span>Şimdi</span><div><h2>Tasarım</h2><p>Site ve panel ekranları hazırlanıyor.</p></div></li>
            {URUNLER.map((u) => <li key={u.slug}><span>{u.durum}</span><div><h2><Link href={`/urunler/${u.slug}`}>{u.ad}</Link></h2><p>{u.kisa}</p></div></li>)}
          </ol>
        </div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
