import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Ust from "@/components/Ust";
import { madde } from "@/lib/bilgi";
import { SOZLUK, type Terim } from "@/lib/bilgi/sozluk";
import "../bilgi.css";

export const metadata: Metadata = { title: "Siber güvenlik terimleri sözlüğü", description: `C2, IoC, RPO, SBOM ve diğerleri: ${SOZLUK.length} siber güvenlik teriminin kısa Türkçe açıklaması.` };

export default function Sozluk() {
  const harf = new Map<string, Terim[]>(); for (const t of SOZLUK) { const h = t.ad[0].toLocaleUpperCase("tr"); harf.set(h, [...(harf.get(h) ?? []), t]); }
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="sayfa-basi bb-mbas"><div className="kap"><nav aria-label="Konum" className="bb-iz"><Link href="/bilgi-bankasi">Bilgi bankası</Link></nav><h1>Terimler sözlüğü</h1><p>{SOZLUK.length} terim ve kısaltmanın tek cümlelik açıklaması. Ayrıntısı olanlar ilgili maddeye bağlıdır.</p></div></section>
        <div className="kap bb-sozluk">{[...harf].map(([h, l]) => <section key={h}><h2>{h}</h2><dl className="bb-soz">{l.map((t) => <div key={t.ad}><dt>{t.ad}{t.en !== t.ad && <span lang="en">{t.en}</span>}</dt><dd>{t.metin}{t.madde && <> <Link href={`/bilgi-bankasi/${t.madde}`} prefetch={false}>{madde(t.madde)!.ad}</Link></>}</dd></div>)}</dl></section>)}</div>
      </main>
      <Alt />
    </>
  );
}
