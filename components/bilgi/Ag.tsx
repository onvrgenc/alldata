"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dugum } from "@/lib/bilgi";

/* Maddeler arası bağlantı ağı. Kendi hâlinde sırayla bir maddeyi ve komşularını aydınlatır, üzerine gelince o maddeyi gösterir.
   Klavye ve ekran okuyucu için aynı maddeler sayfadaki dizinde bağlantı olarak bulunur. */
export default function Ag({ dugum, bag }: { dugum: Dugum[]; bag: [number, number][] }) {
  const [oto, setOto] = useState(() => dugum.findIndex((d) => d.slug === "fidye-yazilimi")), [el, setEl] = useState(-1), git = useRouter(), kap = useRef<HTMLDivElement>(null);
  const kom = useMemo(() => { const k = dugum.map(() => new Set<number>()); bag.forEach(([a, b]) => { k[a].add(b); k[b].add(a); }); return k; }, [dugum, bag]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gor = false; const io = new IntersectionObserver(([e]) => { gor = e.isIntersecting; }); io.observe(kap.current!);
    const z = setInterval(() => { if (gor && !document.hidden) setOto((o) => { const k = [...kom[o]].filter((x) => kom[x].size > 3); return k.length ? k[Math.floor(Math.random() * k.length)] : (o + 7) % dugum.length; }); }, 2600);
    return () => { io.disconnect(); clearInterval(z); };
  }, [kom, dugum.length]);
  const s = el >= 0 ? el : oto, d = dugum[s];
  return (
    <div className="bb-ag" ref={kap} aria-hidden="true">
      <svg viewBox="0 0 1000 760">
        <g>{bag.map(([a, b]) => <line key={`${a}-${b}`} x1={dugum[a].x} y1={dugum[a].y} x2={dugum[b].x} y2={dugum[b].y} data-ac={a === s || b === s || undefined} />)}</g>
        {dugum.map((x, i) => <g key={x.slug} data-ac={i === s ? "ana" : kom[s].has(i) ? "komsu" : undefined} onPointerEnter={() => setEl(i)} onPointerLeave={() => setEl(-1)} onClick={() => git.push(`/bilgi-bankasi/${x.slug}`)}><circle className="hedef" cx={x.x} cy={x.y} r="19" /><circle cx={x.x} cy={x.y} r={x.r} /></g>)}
      </svg>
      <p style={{ left: `${Math.min(82, Math.max(18, d.x / 10))}%`, top: `${(d.y / 760) * 100}%` }} data-alt={d.y < 110 || undefined}>{d.ad}</p>
    </div>
  );
}
