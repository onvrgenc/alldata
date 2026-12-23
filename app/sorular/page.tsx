import type { Metadata } from "next";
import Alt from "@/components/Alt";
import Cagri from "@/components/Cagri";
import SayfaBasi from "@/components/SayfaBasi";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { SORULAR } from "@/lib/sorular";

export const metadata: Metadata = { title: "Sorular" };

export default function SorularSayfasi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Sık sorulanlar" metin="Yanıtını bulamadığınız soruyu bize yazabilirsiniz." />
        {SORULAR.map(([b, l]) => <section key={b} className="sorular"><h2>{b}</h2><Sorular liste={l} /></section>)}
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
