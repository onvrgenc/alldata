import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Cagri from "@/components/Cagri";
import SayfaBasi from "@/components/SayfaBasi";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";

export const metadata: Metadata = { title: "Çözümler" };

export default function Cozumler() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Kurumunuzu seçin" metin="Her kurumun derdi farklı. Sizinkini seçin, AllData'nın nereden başlayacağını görün." />
        <section className="cozum-liste">{COZUMLER.map((c) => <Link key={c.slug} href={`/cozumler/${c.slug}`}><h2>{c.ad}</h2><p>{c.giris}</p></Link>)}</section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
