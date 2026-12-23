import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";

export const metadata: Metadata = { title: "Çözümler" };

export default function Cozumler() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Kurumunuza göre çözümler" metin="Kurumunuzun yapısına göre hangi sorunla başlanacağını ve hangi ürünün çözeceğini görün." />
        <section className="cozum-liste"><div className="kap">{COZUMLER.map((c) => <Link key={c.slug} href={`/cozumler/${c.slug}`}><h2>{c.ad}</h2><p>{c.giris}</p></Link>)}</div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
