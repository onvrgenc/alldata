import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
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
            <p className="urun-ad">{u.ad}</p>
            <h1>{u.baslik}</h1>
          </div>
          <div>
            <p>{u.giris}</p>
            <p className="urun-durum">Durum: <strong>{u.durum === "Sırada" ? "Sırada, ilk çıkacak ürün" : "Planlandı"}</strong></p>
            <Link className="dugme" href="/iletisim">Görüşme isteyin</Link>
          </div>
        </section>
        <div className="urun-ekran"><UrunEkrani slug={u.slug} /><p className="demo-not">Tasarım ekranı, veriler örnektir.</p></div>
        <section className="ozellikler">
          <h2>Neler yapacak?</h2>
          <dl>{u.ozellik.map(([b, m]) => <div key={b}><dt>{b}</dt><dd>{m}</dd></div>)}</dl>
        </section>
        <section className="sorular"><h2>{u.ad} hakkında sorular</h2><Sorular liste={u.soru} /></section>
        <section className="diger">
          <h2>Aynı paneldeki diğer ürünler</h2>
          <ul>{URUNLER.filter((x) => x !== u).map((x) => <li key={x.slug}><Link href={`/urunler/${x.slug}`}>{x.ad}</Link><p>{x.kisa}</p></li>)}</ul>
        </section>
      </main>
      <Alt />
    </>
  );
}
