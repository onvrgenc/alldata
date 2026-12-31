import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Ag from "@/components/bilgi/Ag";
import Dizin from "@/components/bilgi/Dizin";
import Giris from "@/components/bilgi/Giris";
import Ikon from "@/components/Ikon";
import Ust from "@/components/Ust";
import { ag, konu, konuMaddeleri, KONULAR, madde, MADDELER, YOLLAR } from "@/lib/bilgi";
import { SOZLUK } from "@/lib/bilgi/sozluk";
import "./bilgi.css";

export const metadata: Metadata = { title: "Bilgi bankası", description: `Oltalamadan sıfır güvene, KVKK'dan Stuxnet'e: ${MADDELER.length} maddelik Türkçe siber güvenlik ansiklopedisi ve terimler sözlüğü.` };

export default function BilgiBankasi() {
  const harf = new Map<string, { slug: string; ad: string }[]>();
  for (const x of MADDELER) { const h = /\d/.test(x.ad[0]) ? "0-9" : x.ad[0].toLocaleUpperCase("tr"); harf.set(h, [...(harf.get(h) ?? []), { slug: x.slug, ad: x.ad }]); }
  return (
    <>
      <Ust />
      <main id="icerik">
        <Giris sozluk={SOZLUK} konuSayisi={KONULAR.length} liste={MADDELER.map((x) => ({ slug: x.slug, ad: x.ad, en: x.en, tanim: x.tanim, konu: konu(x.konu)!.ad }))} ag={<Ag {...ag()} />}>
          <section className="bb-konu"><div className="kap"><h2>Konular</h2>
            <ul>{KONULAR.map((k) => <li key={k.kod}><Link href={`/bilgi-bankasi/konu/${k.kod}`}><Ikon ad={k.ikon} /><span><strong>{k.ad}</strong>{k.metin}</span><b>{konuMaddeleri(k.kod).length}</b></Link></li>)}</ul>
          </div></section>
          <section className="bb-yol"><div className="kap"><h2>Nereden başlamalı?</h2>
            <div>{YOLLAR.map((y) => <section key={y.ad}><h3>{y.ad}</h3><p>{y.metin}</p><ol>{y.l.map((s) => <li key={s}><Link href={`/bilgi-bankasi/${s}`}>{madde(s)!.ad}</Link></li>)}</ol></section>)}</div>
          </div></section>
          <section className="bb-az"><div className="kap"><div className="bb-azbas"><h2>Bütün maddeler</h2><Link href="/bilgi-bankasi/sozluk">{SOZLUK.length} terimlik sözlük</Link></div><Dizin harf={[...harf]} /></div></section>
        </Giris>
      </main>
      <Alt />
    </>
  );
}
