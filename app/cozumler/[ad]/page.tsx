import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ekran from "@/components/Ekranlar";
import Ikon from "@/components/Ikon";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";
import { URUNLER } from "@/lib/urunler";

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
            <div key={d} className="dert"><h3>{d}</h3><p>{y}</p><Link href={`/urunler/${u}`}><Ikon ad={u} />{URUNLER.find((x) => x.slug === u)!.ad}</Link></div>
          ))}
        </div></section>
        <section className="urun-ekran acik"><div className="kap"><Ekran slug={c.dert[0][2]} /></div></section>
        <nav className="diger-cozum" aria-label="Diğer kurumlar"><div className="kap">{COZUMLER.filter((x) => x !== c).map((x) => <Link key={x.slug} href={`/cozumler/${x.slug}`}>{x.ad}</Link>)}</div></nav>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
