import Link from "next/link";

/* Maddenin yakın çevresi. Her düğüm gerçek bir bağlantıdır; aynı maddeler altındaki listede de bulunduğu için klavye ve ekran okuyucuda yinelenmez. */
const YER: Record<number, number[]> = { 1: [1], 2: [3, 5], 3: [1, 6, 8], 4: [0, 2, 6, 8], 5: [0, 2, 6, 7, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 1, 2, 3, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8] };
const satirla = (ad: string) => ad.split(" ").reduce<string[]>((l, k) => { const s = l.length - 1; if (s >= 0 && `${l[s]} ${k}`.length <= 15) l[s] += ` ${k}`; else l.push(k); return l; }, []);

export default function Yakin({ ad, liste }: { ad: string; liste: { slug: string; ad: string; ayni: boolean }[] }) {
  const d = liste.map((x, j) => { const y = YER[liste.length][j]; return { ...x, x: 60 + (y % 3) * 120, y: 40 + Math.floor(y / 3) * 118 }; }), m = satirla(ad);
  return (
    <svg viewBox="0 0 360 366" className="bb-yakin" aria-hidden="true">
      {d.map((x) => <line key={x.slug} x1="180" y1="158" x2={x.x} y2={x.y} />)}
      {d.map((x) => (
        <Link key={x.slug} href={`/bilgi-bankasi/${x.slug}`} tabIndex={-1} className={x.ayni ? "ayni" : undefined}>
          <rect x={x.x - 58} y={x.y - 30} width="116" height="104" rx="8" />
          <circle cx={x.x} cy={x.y} r="10" />
          <text x={x.x} y={x.y + 29}>{satirla(x.ad).map((s, i) => <tspan key={i} x={x.x} dy={i ? 16 : 0}>{s}</tspan>)}</text>
        </Link>
      ))}
      <circle cx="180" cy="158" r="15" className="orta" />
      <text x="180" y="191" className="orta">{m.map((s, i) => <tspan key={i} x="180" dy={i ? 16 : 0}>{s}</tspan>)}</text>
    </svg>
  );
}
