"use client";

import Link from "next/link";

export default function Dizin({ harf }: { harf: [string, { slug: string; ad: string }[]][] }) {
  return (
    <>
      <div className="bb-harf" role="group" aria-label="Harfe gidin">{harf.map(([h]) => <button key={h} type="button" onClick={() => { const e = document.getElementById(`harf-${h}`)!; e.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); e.focus({ preventScroll: true }); }}>{h}</button>)}</div>
      <div className="bb-dizin">{harf.map(([h, l]) => <section key={h}><h3 id={`harf-${h}`} tabIndex={-1}>{h}</h3><ul>{l.map((x) => <li key={x.slug}><Link href={`/bilgi-bankasi/${x.slug}`} prefetch={false}>{x.ad}</Link></li>)}</ul></section>)}</div>
    </>
  );
}
