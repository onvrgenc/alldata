"use client";

import Link from "next/link";
import { useState } from "react";
import { ALANLAR, alanBul, PROGRAMLAR, saat, SEVIYE } from "@/lib/egitim";
import Ikon from "./Ikon";

export default function Katalog() {
  const [alan, setAlan] = useState("");
  const [sev, setSev] = useState(-1);
  const liste = PROGRAMLAR.filter((p) => (!alan || p.alan === alan) && (sev < 0 || p.seviye === sev));
  return (
    <div className="katalog">
      <div className="kt-suz">
        <div role="group" aria-label="Alan"><span>Alan</span>{[["", "Tümü"], ...ALANLAR.map((a) => [a.kod, a.ad])].map(([k, a]) => <button key={k} type="button" aria-pressed={alan === k} onClick={() => setAlan(k)}>{a}</button>)}</div>
        <div role="group" aria-label="Seviye"><span>Seviye</span>{["Tümü", ...SEVIYE].map((a, i) => <button key={a} type="button" aria-pressed={sev === i - 1} onClick={() => setSev(i - 1)}>{a}</button>)}</div>
      </div>
      <p className="kt-say" aria-live="polite">{liste.length} program</p>
      <ul>{liste.map((p) => (
        <li key={p.kod}><Link href={`/egitim/${p.slug}`}>
          <Ikon ad={alanBul(p.alan).ikon} />
          <div className="kt-ad"><h3>{p.ad}</h3><p>{p.ozet}</p></div>
          <code>{p.kod}</code>
          <Seviye s={p.seviye} />
          <span className="kt-saat">{saat(p)} saat</span>
        </Link></li>
      ))}</ul>
    </div>
  );
}
export function Seviye({ s }: { s: number }) {
  return <span className="seviye"><i data-n={s}>{[0, 1, 2].map((i) => <b key={i} />)}</i>{SEVIYE[s]}</span>;
}
