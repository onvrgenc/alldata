"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { Terim } from "@/lib/bilgi/sozluk";

export type Kisa = { slug: string; ad: string; en: string; tanim: string; konu: string };
const sade = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

/* Arama yazılınca sayfanın geri kalanı yerine sonuçlar gösterilir. */
export default function Giris({ liste, sozluk, konuSayisi, ag, children }: { liste: Kisa[]; sozluk: Terim[]; konuSayisi: number; ag: React.ReactNode; children: React.ReactNode }) {
  const [q, setQ] = useState(""), k = sade(q.trim()), git = useRouter();
  const puan = (x: Kisa) => { const a = sade(x.ad), e = sade(x.en); return a.startsWith(k) || e.startsWith(k) ? 0 : a.includes(k) || e.includes(k) ? 1 : sade(x.tanim).includes(k) ? 2 : 9; };
  const l = k ? liste.map((x) => ({ x, p: puan(x) })).filter((y) => y.p < 9).sort((a, b) => a.p - b.p).map((y) => y.x) : [];
  const t = k ? sozluk.filter((x) => sade(x.ad).includes(k) || sade(x.en).includes(k)) : [];
  return (
    <>
      <section className="bb-bas" data-ara={k ? "" : undefined}><div className="kap">
        <div>
          <h1>Siber güvenlik ansiklopedisi</h1>
          <p>{konuSayisi} konuda {liste.length} ayrıntılı madde ve {sozluk.length} terimlik sözlük. Sade Türkçe, örnekli ve birbirine bağlı.</p>
          <form role="search" onSubmit={(e) => { e.preventDefault(); if (l[0]) git.push(`/bilgi-bankasi/${l[0].slug}`); }}>
            <label htmlFor="bb-ara">Terim arayın</label>
            <input id="bb-ara" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Oltalama, phishing, KVKK" autoComplete="off" enterKeyHint="search" />
          </form>
        </div>
        {ag}
      </div></section>
      <p className="gizli" role="status">{k ? `${l.length + t.length} sonuç` : ""}</p>
      {k ? <section className="bb-sonuc"><div className="kap">
        {(l.length > 0 || !t.length) && <h2>{l.length ? `${l.length} madde` : "Sonuç yok"}</h2>}
        {l.length ? <ul className="bb-liste">{l.map((x) => <li key={x.slug}><Link href={`/bilgi-bankasi/${x.slug}`}><strong>{x.ad}</strong><em>{x.konu}</em><span>{x.tanim}</span></Link></li>)}</ul> : !t.length && <p>Daha kısa bir kelime deneyin ya da İngilizce karşılığını yazın.</p>}
        {t.length > 0 && <div className="bb-soz-sonuc"><h2>Sözlükte {t.length} terim</h2><dl className="bb-soz">{t.map((x) => <div key={x.ad}><dt>{x.ad}{x.en !== x.ad && <span lang="en">{x.en}</span>}</dt><dd>{x.metin}{x.madde && <> <Link href={`/bilgi-bankasi/${x.madde}`}>Ayrıntılı madde</Link></>}</dd></div>)}</dl></div>}
      </div></section> : children}
    </>
  );
}
