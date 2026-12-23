import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { FAZ, URUNLER } from "@/lib/urunler";

export const metadata: Metadata = { title: "Yol haritası" };

const BASLIK = ["", "Zafiyet taraması", "Web güvenliği ve merkezi yönetim", "Ağ güvenliği", "Ağ altyapısı"];

export default function YolHaritasi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Neredeyiz, sırada ne var?" metin="AllData geliştirme aşamasında. Ürünler aşağıdaki sırayla tamamlanacak." />
        <section className="durak"><div className="kap">
          <ol>
            <li className="simdi"><span>Şimdi</span><div><h2>Tasarım</h2><p>Site ve panel ekranları hazırlanıyor.</p></div></li>
            {[1, 2, 3, 4].map((f) => <li key={f}><span>{FAZ[f]}</span><div><h2>{BASLIK[f]}</h2><p className="faz-urun">{URUNLER.filter((u) => u.faz === f).map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`}>{u.ad}</Link>)}</p></div></li>)}
          </ol>
        </div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
