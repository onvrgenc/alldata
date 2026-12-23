import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ekran from "@/components/Ekranlar";
import Ikon from "@/components/Ikon";
import { Cagri } from "@/components/Parca";
import Sorular from "@/components/Sorular";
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
        <section className="sayfa-basi urun-bas"><div className="kap">
          <div>
            <p className="urun-ad"><Ikon ad={u.slug} /><b>{u.ad}</b> {u.tur}</p>
            <h1>{u.baslik}</h1>
            <p>{u.giris}</p>
            <div className="dugmeler"><Link className="dugme" href="/iletisim">Görüşme isteyin</Link><Link className="durum" href="/yol-haritasi">{u.durum === "Sırada" ? "Geliştiriliyor, ilk çıkacak ürün" : "Yol haritasında"}</Link></div>
          </div>
        </div></section>
        <section className="urun-ekran"><div className="kap"><Ekran slug={u.slug} /></div></section>
        <section className="ozellikler"><div className="kap">
          <h2>Yetenekler</h2>
          <dl>{u.ozellik.map(([b, m]) => <div key={b}><dt>{b}</dt><dd>{m}</dd></div>)}</dl>
        </div></section>
        <section className="sorular"><div className="kap"><h2>Sorular</h2><Sorular liste={u.soru} /></div></section>
        <nav className="diger" aria-label="Diğer ürünler"><div className="kap">
          {URUNLER.filter((x) => x !== u).map((x) => <Link key={x.slug} href={`/urunler/${x.slug}`}><Ikon ad={x.slug} /><strong>{x.ad}</strong><span>{x.kisa}</span></Link>)}
        </div></nav>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
