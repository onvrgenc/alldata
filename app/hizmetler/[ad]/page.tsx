import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ust from "@/components/Ust";
import { gorusme, HIZMETLER } from "@/lib/hizmetler";

type P = { params: Promise<{ ad: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => HIZMETLER.map((h) => ({ ad: h.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { ad } = await params;
  const h = HIZMETLER.find((x) => x.slug === ad);
  return { title: h?.ad, description: h?.giris };
}

export default async function HizmetSayfasi({ params }: P) {
  const { ad } = await params;
  const h = HIZMETLER.find((x) => x.slug === ad);
  if (!h) notFound();
  return (
    <>
      <Ust />
      <main id="icerik" className="rt">
        <section className="sayfa-basi program"><div className="kap">
          <p className="pr-yol"><Link href="/hizmetler">Red Team</Link><span>{h.ad}</span></p>
          <h1>{h.baslik}</h1><p>{h.giris}</p>
        </div></section>
        <section className="pr-govde"><div className="kap">
          <div>
            <h2>Neler denenir?</h2>
            <dl className="hz-kapsam">{h.kapsam.map(([a, m]) => <div key={a}><dt>{a}</dt><dd>{m}</dd></div>)}</dl>
            <h2>Nasıl ilerler?</h2>
            <ol className="pr-modul">{h.adim.map(([a, m]) => <li key={a}><div><h3>{a}</h3><p>{m}</p></div></li>)}</ol>
            <div className="pr-lab"><h2>Sınırımız</h2><p>{h.sinir}</p></div>
          </div>
          <aside>
            <dl>
              <div><dt>Kimler için</dt><dd>{h.kime}</dd></div>
              <div><dt>Başlamadan önce</dt><dd>{h.oncesi}</dd></div>
              <div><dt>Teslim edilenler</dt><dd><ul className="pr-kazanim">{h.teslim.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
            </dl>
            <a className="dugme" href={gorusme(h.ad)}>Ön görüşme isteyin</a>
            <p>Hizmet hazırlanıyor. Yazılı izin olmadan hiçbir test başlamaz.</p>
          </aside>
        </div></section>
        <nav className="diger-cozum" aria-label="Diğer Red Team hizmetleri"><div className="kap">{HIZMETLER.filter((x) => x !== h).map((x) => <Link key={x.slug} href={`/hizmetler/${x.slug}`}>{x.ad}</Link>)}</div></nav>
      </main>
      <Alt />
    </>
  );
}
