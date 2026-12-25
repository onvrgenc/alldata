"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GRUPLAR, URUNLER } from "@/lib/urunler";
import { useGorunce } from "./Gorunce";
import Ikon from "./Ikon";

/* izometrik izdüşüm */
export const C = Math.cos(Math.PI / 6);
const B = 150;
export const iz = (x: number, y: number, z = 0) => `${((x - y) * C).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
export const kare = (x0: number, y0: number, x1: number, y1: number, z = 0) => [iz(x0, y0, z), iz(x1, y0, z), iz(x1, y1, z), iz(x0, y1, z)].join(" ");

function Levha({ sec, children }: { sec: boolean; children: React.ReactNode }) {
  const k = 15;
  return (
    <g className={sec ? "levha sec" : "levha"}>
      <polygon className="yan1" points={[iz(-B, B), iz(B, B), iz(B, B, -k), iz(-B, B, -k)].join(" ")} />
      <polygon className="yan2" points={[iz(B, -B), iz(B, B), iz(B, B, -k), iz(B, -B, -k)].join(" ")} />
      <polygon className="ust-yuz" points={kare(-B, -B, B, B)} />
      {children}
    </g>
  );
}
export const Kutu = ({ x, y, w, d, h, c = "" }: { x: number; y: number; w: number; d: number; h: number; c?: string }) => (
  <g className={`kutu ${c}`}>
    <polygon className="k1" points={[iz(x, y + d, h), iz(x + w, y + d, h), iz(x + w, y + d), iz(x, y + d)].join(" ")} />
    <polygon className="k2" points={[iz(x + w, y, h), iz(x + w, y + d, h), iz(x + w, y + d), iz(x + w, y)].join(" ")} />
    <polygon className="k3" points={kare(x, y, x + w, y + d, h)} />
  </g>
);

const Z = [0, 118, 236, 354];

export default function Mimari() {
  const [ref, oyna] = useGorunce<HTMLDivElement>(0.35);
  const [s, setS] = useState(0);
  const [elle, setElle] = useState(false);
  useEffect(() => {
    /* Telefonda liste görselin altında; kendiliğinden açılırsa okunan yer kayar. */
    if (!oyna || elle || innerWidth < 861) return;
    const z = setInterval(() => setS((x) => (x + 1) % 4), 4200);
    return () => clearInterval(z);
  }, [oyna, elle]);

  const ic = [
    <g key="a">{[-105, -35, 35].map((x) => <Kutu key={x} x={x} y={-105} w={52} d={210} h={7} />)}{[-90, -45, 0, 45].map((y) => <polyline key={y} className="cizgi" points={`${iz(-95, y, 8)} ${iz(-63, y, 8)}`} />)}</g>,
    <g key="b">{[0, 1, 2, 3, 4].map((i) => <Kutu key={i} x={-112} y={-112 + i * 48} w={224} d={24} h={i % 2 ? 10 : 24} />)}</g>,
    <g key="c">{[[-80, -80], [80, -80], [-80, 80], [80, 80]].map(([x, y]) => <polyline key={`${x}${y}`} className="cizgi" points={`${iz(0, 0, 2)} ${iz(x, y, 2)}`} />)}{[[-105, -105], [58, -105], [-105, 58], [58, 58]].map(([x, y]) => <Kutu key={`${x}${y}`} x={x} y={y} w={47} d={47} h={13} />)}<Kutu x={-30} y={-30} w={60} d={60} h={26} c="ana" /></g>,
    <g key="d">{Array.from({ length: 25 }, (_, i) => { const x = -115 + (i % 5) * 50, y = -115 + Math.floor(i / 5) * 50; return <polygon key={i} className={i === 7 || i === 18 ? "hucre acik" : "hucre"} points={kare(x, y, x + 30, y + 30, 1)} />; })}</g>,
  ];

  return (
    <div className="mimari" ref={ref} data-oyna={oyna || undefined}>
      <svg viewBox="-300 -170 600 740" role="img" aria-label="Dört katmanlı mimari: üstte web güvenliği, altında ağ güvenliği, ağ altyapısı ve en altta yönetim. Kırmızı trafik üst katmanlarda duruyor, mavi trafik alta ulaşıyor.">
        {[3, 2, 1, 0].map((i) => (
          <g key={i} transform={`translate(0 ${Z[i]})`} onClick={() => { setS(i); setElle(true); }}>
            {i < 3 && [[-60, 0, "m"], [40, -50, "m"], [0, 70, "m"]].map(([x, y], k) => (
              <line key={k} x1={(Number(x) - Number(y)) * C} y1={(Number(x) + Number(y)) / 2} x2={(Number(x) - Number(y)) * C} y2={(Number(x) + Number(y)) / 2 + 118} className="isin" style={{ animationDelay: `${k * -0.7 - i * 0.3}s` }} />
            ))}
            <Levha sec={s === i}>{ic[i]}</Levha>
          </g>
        ))}
        {[[-60, 0], [40, -50], [0, 70]].map(([x, y], k) => <line key={k} x1={(x - y) * C} y1="-170" x2={(x - y) * C} y2={(x + y) / 2 - 12} className="isin" style={{ animationDelay: `${k * -0.7}s` }} />)}
        {[[80, 40, -12, 0], [-90, 60, 108, 1.4]].map(([x, y, son, g], k) => <line key={k} x1={(x - y) * C} y1={k ? 60 : -150} x2={(x - y) * C} y2={(x + y) / 2 + son} className="isin kir" style={{ animationDelay: `-${g}s` }} />)}
      </svg>
      <div className="mimari-liste">
        {GRUPLAR.map((g, i) => (
          <div key={g.kod} className={s === i ? "acik" : ""}>
            <button type="button" aria-expanded={s === i} onClick={() => { setS(i); setElle(true); }}><Ikon ad={g.ikon} /><span><strong>{g.ad}</strong>{URUNLER.filter((u) => u.grup === g.kod).map((u) => u.ad).join(", ")}</span></button>
            <div className="mimari-metin"><div><p>{g.metin}</p><p className="mimari-bag">{URUNLER.filter((u) => u.grup === g.kod).map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`} tabIndex={s === i ? 0 : -1}>{u.ad}</Link>)}</p></div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
