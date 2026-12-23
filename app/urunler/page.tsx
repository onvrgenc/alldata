import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Cagri from "@/components/Cagri";
import Demo from "@/components/Demo";
import Hat from "@/components/Hat";
import Ikon from "@/components/Ikon";
import SayfaBasi from "@/components/SayfaBasi";
import Ust from "@/components/Ust";
import { URUNLER } from "@/lib/urunler";

export const metadata: Metadata = { title: "Ürünler" };

export default function Urunler() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Dört ürün, tek sistem" metin="Trafik internetten kurumunuza gelene kadar üç duraktan geçer. Tarama ise hepsinin altında çalışıp açıkları bulur." />
        <section className="hat-bolum"><Hat /></section>
        <section className="urun-dort">
          {URUNLER.map((u) => (
            <Link key={u.slug} href={`/urunler/${u.slug}`}><Ikon ad={u.slug} /><h2>{u.ad}</h2><p>{u.baslik}</p></Link>
          ))}
        </section>
        <section className="panel-bolum"><h2>Hepsi aynı ekranda</h2><p>Ürün adına dokunun, paneldeki halini görün.</p><Demo /></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
