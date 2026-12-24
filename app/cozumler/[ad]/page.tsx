import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ekran from "@/components/Ekranlar";
import Foto from "@/components/Foto";
import Ikon from "@/components/Ikon";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";
import { urunBul } from "@/lib/urunler";

type P = { params: Promise<{ ad: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COZUMLER.map((c) => ({ ad: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { ad } = await params;
  const c = COZUMLER.find((x) => x.slug === ad);
  return { title: c?.ad, description: c?.giris };
}

export default async function CozumSayfasi({ params }: P) {
  const { ad } = await params;
  const c = COZUMLER.find((x) => x.slug === ad);
  if (!c) notFound();
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik={c.baslik} metin={c.giris} />
        <section className="dertler"><div className="kap">
          <h2>Sık karşılaşılan sorunlar</h2>
          {c.dert.map(([d, y, u]) => (
            <div key={d} className="dert"><h3>{d}</h3><p>{y}</p><Link href={`/urunler/${u}`}><Ikon ad={urunBul(u).ikon} />{urunBul(u).ad}</Link></div>
          ))}
        </div></section>
        <section className="urun-ekran acik"><div className="kap"><h2>Panelde nasıl görünür?</h2><Ekran slug={c.dert[0][2]} /></div></section>
        <section className="cozum-adim"><div className="kap">
          <h2>Nasıl devreye alınır?</h2>
          <ol>{c.adim.map(([a, m], i) => <li key={a}><span>{i + 1}</span><h3>{a}</h3><p>{m}</p></li>)}</ol>
        </div></section>
        <section className="cozum-urun"><div className="kap">
          <h2>Birlikte çalışan ürünler</h2>
          <div className="aile-izgara">{c.dert.map(([, , s]) => urunBul(s)).map((u) => (
            <Link key={u.slug} href={`/urunler/${u.slug}`}><Foto ad={u.foto} alt="" sizes="(max-width: 860px) 100vw, 300px" /><h3>{u.ad}</h3><p>{u.tur}</p></Link>
          ))}</div>
          <p className="prototip">Görseller prototip tasarımıdır.</p>
        </div></section>
        <nav className="diger-cozum" aria-label="Diğer çözümler"><div className="kap">{COZUMLER.filter((x) => x !== c).map((x) => <Link key={x.slug} href={`/cozumler/${x.slug}`}>{x.ad}</Link>)}</div></nav>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
