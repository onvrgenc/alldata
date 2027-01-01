import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Ust from "@/components/Ust";
import { GUNCEL, metinBul, METINLER, SURUM, type Blok } from "@/lib/yasal";
import "../yasal.css";

export const dynamicParams = false;
export const generateStaticParams = () => METINLER.map((m) => ({ metin: m.slug }));
type P = { params: Promise<{ metin: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const m = metinBul((await params).metin); return m ? { title: m.ad, description: m.giris } : {}; }

/* Metindeki [yazı](adres) biçimini bağlantıya çevirir. */
const Yazi = ({ s }: { s: string }) => <>{s.split(/(\[[^\]]+\]\([^)]+\))/).map((p, i) => { const e = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p); return !e ? p : e[2].startsWith("/") ? <Link key={i} href={e[2]}>{e[1]}</Link> : <a key={i} href={e[2]}>{e[1]}</a>; })}</>;
function Parca({ b }: { b: Blok }) {
  if (typeof b === "string") return <p><Yazi s={b} /></p>;
  if ("l" in b) return <ul>{b.l.map((x) => <li key={x}><Yazi s={x} /></li>)}</ul>;
  return <div className="ya-tablo"><table><thead><tr>{b.bas.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{b.sat.map((s) => <tr key={s[0]}>{s.map((h, i) => i ? <td key={i} data-ad={b.bas[i]}>{h}</td> : <th key={i} scope="row">{h}</th>)}</tr>)}</tbody></table></div>;
}

export default async function YasalMetin({ params }: P) {
  const m = metinBul((await params).metin);
  if (!m) notFound();
  return (
    <>
      <Ust />
      <main id="icerik" className="ya"><div className="kap">
        <nav aria-label="Yasal metinler"><h2>Yasal metinler</h2><ul>{METINLER.map((x) => <li key={x.slug}><Link href={`/yasal/${x.slug}`} aria-current={x === m ? "page" : undefined}>{x.ad}</Link></li>)}</ul></nav>
        <article>
          <h1>{m.ad}</h1><p className="ya-giris">{m.giris}</p><p className="ya-tarih">Sürüm {SURUM}, yürürlük {GUNCEL}</p>
          {m.bolum.map((b) => <section key={b.ad}><h2>{b.ad}</h2>{b.icerik.map((x, i) => <Parca key={i} b={x} />)}</section>)}
        </article>
      </div></main>
      <Alt />
    </>
  );
}
