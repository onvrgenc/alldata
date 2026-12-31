"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type Kisa = { slug: string; ad: string; en: string; tanim: string; konu: string };
const sade = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

/* Arama yazılınca sayfanın geri kalanı yerine sonuçlar gösterilir. */
export default function Giris({ liste, konuSayisi, ag, children }: { liste: Kisa[]; konuSayisi: number; ag: React.ReactNode; children: React.ReactNode }) {
  const [q, setQ] = useState(""), k = sade(q.trim()), git = useRouter();
  const puan = (x: Kisa) => { const a = sade(x.ad), e = sade(x.en); return a.startsWith(k) || e.startsWith(k) ? 0 : a.includes(k) || e.includes(k) ? 1 : sade(x.tanim).includes(k) ? 2 : 9; };
  const l = k ? liste.map((x) => ({ x, p: puan(x) })).filter((y) => y.p < 9).sort((a, b) => a.p - b.p).map((y) => y.x) : [];
  return (
    <>
      <section className="bb-bas" data-ara={k ? "" : undefined}><div className="kap">
        <div>
          <h1>Siber güvenlik ansiklopedisi</h1>
          <p>{konuSayisi} konuda {liste.length} madde. Her biri sade Türkçe, birbirine bağlı ve ne yapmanız gerektiğini söylüyor.</p>
          <form role="search" onSubmit={(e) => { e.preventDefault(); if (l[0]) git.push(`/bilgi-bankasi/${l[0].slug}`); }}>
            <label htmlFor="bb-ara">Terim arayın</label>
            <input id="bb-ara" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Oltalama, phishing, KVKK" autoComplete="off" enterKeyHint="search" />
          </form>
        </div>
        {ag}
      </div></section>
      <p className="gizli" role="status">{k ? `${l.length} sonuç` : ""}</p>
      {k ? <section className="bb-sonuc"><div className="kap">
        <h2>{l.length ? `${l.length} sonuç` : "Sonuç yok"}</h2>
        {l.length ? <ul className="bb-liste">{l.map((x) => <li key={x.slug}><Link href={`/bilgi-bankasi/${x.slug}`}><strong>{x.ad}</strong><em>{x.konu}</em><span>{x.tanim}</span></Link></li>)}</ul> : <p>Daha kısa bir kelime deneyin ya da İngilizce karşılığını yazın.</p>}
      </div></section> : children}
    </>
  );
}
