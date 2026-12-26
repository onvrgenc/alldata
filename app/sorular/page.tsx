import type { Metadata } from "next";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { SORULAR } from "@/lib/sorular";

export const metadata: Metadata = { title: "Sorular", description: "AllData platformu, ürünlerin durumu, kurulum seçenekleri ve kayıtların nerede tutulacağı hakkında sık sorulanlar." };

export default function SorularSayfasi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Sık sorulanlar" metin="Yanıtını bulamadığınız soruyu bize yazabilirsiniz." />
        {SORULAR.map(([b, l]) => <section key={b} className="sorular"><div className="kap"><h2>{b}</h2><Sorular liste={l} /></div></section>)}
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
