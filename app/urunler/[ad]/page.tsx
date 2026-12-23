import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Cagri from "@/components/Cagri";
import Ikon from "@/components/Ikon";
import Sahne from "@/components/sahne/Sahneler";
import Sorular from "@/components/Sorular";
import UrunEkrani from "@/components/UrunEkrani";
import Ust from "@/components/Ust";
import { URUNLER } from "@/lib/urunler";

type P = { params: Promise<{ ad: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => URUNLER.map((u) => ({ ad: u.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { ad } = await params;
  const u = URUNLER.find((x) => x.slug === ad);
  return { title: u?.ad, description: u?.giris };
}

export default async function UrunSayfasi({ params }: P) {
  const { ad } = await params;
  const u = URUNLER.find((x) => x.slug === ad);
  if (!u) notFound();
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="urun-bas">
          <div>
            <p className="urun-ad"><Ikon ad={u.slug} />{u.ad}</p>
            <h1>{u.baslik}</h1>
            <p className="urun-giris">{u.giris}</p>
            <p className="urun-durum">Durum: <strong>{u.durum === "Sırada" ? "Sırada, ilk çıkacak ürün" : "Planlandı"}</strong></p>
          </div>
          <Sahne ad={u.slug} />
        </section>
        <section className="ozellikler">
          <h2>Neler yapacak?</h2>
          <dl>{u.ozellik.map(([b, m]) => <div key={b}><dt>{b}</dt><dd>{m}</dd></div>)}</dl>
        </section>
        <section className="urun-ekran"><h2>Panelde böyle görünecek</h2><UrunEkrani slug={u.slug} /><p className="demo-not">Tasarım ekranı, veriler örnektir.</p></section>
        <section className="sorular"><h2>Merak edilenler</h2><Sorular liste={u.soru} /></section>
        <nav className="diger" aria-label="Diğer ürünler">
          {URUNLER.filter((x) => x !== u).map((x) => <Link key={x.slug} href={`/urunler/${x.slug}`}><Ikon ad={x.slug} /><strong>{x.ad}</strong><span>{x.kisa}</span></Link>)}
        </nav>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
