import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ekran from "@/components/Ekranlar";
import Foto from "@/components/Foto";
import Ikon from "@/components/Ikon";
import { Cagri } from "@/components/Parca";
import Sorular from "@/components/Sorular";
import Ust from "@/components/Ust";
import { FAZ, URUNLER } from "@/lib/urunler";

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
        <section className="sayfa-basi urun-bas"><div className="kap">
          <div>
            <p className="urun-ad"><b>{u.ad}</b> {u.tur}</p>
            <h1>{u.baslik}</h1>
            <p>{u.giris}</p>
            <div className="dugmeler"><Link className="dugme" href="/iletisim">Görüşme isteyin</Link></div>
            <dl className="kunye"><div><dt>Biçim</dt><dd>{u.bicim}</dd></div><div><dt>Yol haritası</dt><dd><Link href="/yol-haritasi">{FAZ[u.faz]}</Link></dd></div></dl>
          </div>
          <figure><Foto ad={u.foto} alt={`${u.ad} prototip görseli`} sizes="(max-width: 860px) 100vw, 760px" once /><figcaption>Prototip tasarımı</figcaption></figure>
        </div></section>
        <section className="ozellikler"><div className="kap">
          <h2>Yetenekler</h2>
          <dl>{u.ozellik.map(([b, m]) => <div key={b}><dt>{b}</dt><dd>{m}</dd></div>)}</dl>
        </div></section>
        <section className="urun-ekran acik"><div className="kap"><h2>Panelde nasıl görünür?</h2><Ekran slug={u.slug} /></div></section>
        <section className="sorular"><div className="kap"><h2>Sorular</h2><Sorular liste={u.soru} /></div></section>
        <nav className="diger" aria-label="Diğer ürünler"><div className="kap">
          {URUNLER.filter((x) => x !== u && x.grup === u.grup).map((x) => <Link key={x.slug} href={`/urunler/${x.slug}`}><Ikon ad={x.ikon} /><strong>{x.ad}</strong><span>{x.kisa}</span></Link>)}
          <Link href="/urunler"><Ikon ad="center" /><strong>Bütün ürünler</strong><span>12 ürünü birlikte görün</span></Link>
        </div></nav>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
