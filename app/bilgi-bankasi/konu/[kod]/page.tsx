import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ikon from "@/components/Ikon";
import Ust from "@/components/Ust";
import { konu, konuMaddeleri, KONULAR } from "@/lib/bilgi";
import "../../bilgi.css";

type P = { params: Promise<{ kod: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => KONULAR.map((k) => ({ kod: k.kod }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const k = konu((await params).kod); return k ? { title: `${k.ad} | Bilgi bankası`, description: k.metin } : {}; }

export default async function Konu({ params }: P) {
  const k = konu((await params).kod); if (!k) notFound();
  const l = konuMaddeleri(k.kod);
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="sayfa-basi bb-mbas"><div className="kap"><nav aria-label="Konum" className="bb-iz"><Link href="/bilgi-bankasi">Bilgi bankası</Link></nav><h1>{k.ad}</h1><p>{k.metin}</p></div></section>
        <section className="bb-sonuc"><div className="kap"><h2>{l.length} madde</h2><ul className="bb-liste">{l.map((x) => <li key={x.slug}><Link href={`/bilgi-bankasi/${x.slug}`}><strong>{x.ad}</strong><em>{x.en}</em><span>{x.tanim}</span></Link></li>)}</ul></div></section>
        <section className="bb-konu"><div className="kap"><h2>Diğer konular</h2><ul>{KONULAR.filter((x) => x !== k).map((x) => <li key={x.kod}><Link href={`/bilgi-bankasi/konu/${x.kod}`}><Ikon ad={x.ikon} /><span><strong>{x.ad}</strong>{x.metin}</span><b>{konuMaddeleri(x.kod).length}</b></Link></li>)}</ul></div></section>
      </main>
      <Alt />
    </>
  );
}
