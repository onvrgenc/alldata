/* Ürün menüsündeki küçük resimler. Cihazların kendi görseli, yazılımların ekranından birer kesit. */
const K = "#5b90ff", A = "#a9c3ff", S = "#2b4a8f", R = "#ff6b54", Y = "#f0b93f", G = "#3fbf95";
const CIHAZ: Record<string, string> = { "ad-firewall": "firewall", "ad-switch": "switch", "ad-sd-wan": "sdwan", "ad-wifi": "wifi", "ad-center": "center" };
const cub = (l: number[], f: (i: number) => string, gen = 5, ara = 8, x0 = 11) => l.map((h, i) => <rect key={i} x={x0 + i * ara} y={52 - h} width={gen} height={h} rx="1" fill={f(i)} />);

const CIZIM: Record<string, React.ReactNode> = {
  /* İstekler: biri kapıda duruyor */
  "ad-waf": <><path d="M8 17h34M8 30h34M8 43h34" stroke={K} strokeWidth="3" strokeLinecap="round" strokeDasharray="7 6" /><rect x="46" y="8" width="6" height="44" rx="2" fill={A} /><path d="M57 17h31M57 43h31" stroke={G} strokeWidth="3" strokeLinecap="round" strokeDasharray="7 6" /><path d="m60 25 10 10m0-10L60 35" stroke={R} strokeWidth="3.4" strokeLinecap="round" /></>,
  /* Kayıt ağacı */
  "ad-dns": <><path d="M20 30h20M40 13v34M40 13h16M40 30h16M40 47h16" stroke={S} strokeWidth="2.4" fill="none" /><circle cx="17" cy="30" r="8" fill={K} /><rect x="56" y="8" width="30" height="10" rx="2" fill={A} /><rect x="56" y="25" width="22" height="10" rx="2" fill={K} /><rect x="56" y="42" width="27" height="10" rx="2" fill={A} /></>,
  /* Ani yığılma */
  "ad-ddos": <>{cub([9, 12, 10, 14, 12, 36, 43, 31, 13, 10], (i) => (i > 4 && i < 8 ? R : K))}<path d="M8 27h80" stroke={A} strokeWidth="1.6" strokeDasharray="4 4" /></>,
  /* Tünel */
  "ad-vpn": <><rect x="7" y="19" width="18" height="22" rx="3" fill={A} /><rect x="71" y="12" width="18" height="36" rx="3" fill={K} /><path d="M29 24h38M29 36h38" stroke={S} strokeWidth="3" /><path d="M31 30h34" stroke={G} strokeWidth="4" strokeLinecap="round" strokeDasharray="6 7" /></>,
  /* Cihazlar: biri ayrı tutuluyor */
  "ad-nac": <>{Array.from({ length: 15 }, (_, i) => { const x = 12 + (i % 5) * 15.5, y = 10 + Math.floor(i / 5) * 15.5, s = i === 8; return <rect key={i} x={x} y={y} width="10" height="10" rx="2" fill={s ? Y : i % 4 === 2 ? A : K} stroke={s ? Y : "none"} strokeWidth="1.6" />; })}<rect x="54.5" y="21.5" width="18" height="18" rx="4" fill="none" stroke={Y} strokeWidth="1.8" /></>,
  /* Puan göstergesi */
  "ad-scanner": <><path d="M14 47a22 22 0 1 1 38 0" stroke={S} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M14 47a22 22 0 0 1 31-29.500" stroke={G} strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="33" cy="36" r="4" fill="#fff" /><path d="M64 18h24M64 30h16M64 42h20" stroke={A} strokeWidth="4" strokeLinecap="round" /></>,
  /* Gün ve saate göre yoğunluk */
  "ad-siem": <>{Array.from({ length: 40 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8), v = (x * 7 + y * 5 + x * y) % 6; return <rect key={i} x={9 + x * 10} y={6 + y * 10} width="8" height="8" rx="1.4" fill={x === 5 && y === 2 ? R : [S, S, "#3b6be0", K, "#2f56b5", A][v]} />; })}</>,
};

export default function Minik({ slug }: { slug: string }) {
  const c = CIHAZ[slug];
  return <span className="minik" aria-hidden="true">{c
    /* eslint-disable-next-line @next/next/no-img-element */
    ? <img src={`/urun/kucuk/${c}.webp`} width={96} height={60} alt="" decoding="async" /> : <svg viewBox="0 0 96 60" fill="none">{CIZIM[slug]}</svg>}</span>;
}
