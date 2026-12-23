import type { Urun } from "@/lib/urunler";
import Oyna from "./Oyna";

const Saldirgan = () => (
  <g>
    <path d="M0-34 32 24H-32Z" fill="var(--mercan)" stroke="var(--mercan)" strokeWidth="12" strokeLinejoin="round" />
    <path d="M-17 1-3 8-15 13ZM17 1 3 8 15 13Z" fill="#fff" />
  </g>
);

const Kisi = () => (
  <g>
    <path d="M-30 44C-30 8 30 8 30 44Z" fill="var(--cini)" />
    <circle cy="-14" r="24" fill="#f0c7a2" />
    <path d="M-24-16A24 24 0 0 1 24-16C10-24-8-26-24-16Z" fill="var(--petrol)" />
    <circle cx="-7" cy="-11" r="2.8" fill="var(--petrol)" /><circle cx="9" cy="-11" r="2.8" fill="var(--petrol)" />
    <path d="M-6-1Q1 5 8-1" fill="none" stroke="var(--petrol)" strokeWidth="2.6" strokeLinecap="round" />
  </g>
);

const Tik = ({ r = 18 }: { r?: number }) => (
  <g><circle r={r} fill="#0c6d6b" /><path d={`M${-r * 0.42} 0 ${-r * 0.1} ${r * 0.34} ${r * 0.45} ${-r * 0.34}`} fill="none" stroke="#fff" strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" /></g>
);

/* Sur: kötü istek duvara çarpıp geri düşer, temiz istek kapıdan geçer. */
function SurSahnesi() {
  const satir = [74, 114, 154, 254, 294, 334];
  return (
    <svg viewBox="0 30 612 350" role="img" aria-label="Kırmızı istekler duvara çarpıp düşüyor, yeşil istekler kapıdan geçip web sitesine ulaşıyor.">
      <g transform="translate(400 118)">
        <rect width="186" height="176" fill="#fff" stroke="var(--petrol)" strokeWidth="5" rx="6" />
        <path d="M0 34H186" stroke="var(--petrol)" strokeWidth="5" />
        <circle cx="18" cy="18" r="5" fill="var(--petrol)" /><circle cx="35" cy="18" r="5" fill="var(--petrol)" />
        <rect x="20" y="54" width="146" height="42" fill="var(--cini-acik)" /><rect x="20" y="110" width="110" height="11" fill="var(--cizgi)" /><rect x="20" y="132" width="146" height="11" fill="var(--cizgi)" />
        <g transform="translate(178 168)"><g className="s-kalp"><Tik r={21} /></g></g>
      </g>
      {[0, 1, 2].map((i) => <circle key={i} cy="222" r="14" fill="var(--cini)" className="s-gecen" style={{ animationDelay: `${i * 1.2}s` }} />)}
      {[94, 142, 278, 322].map((y, i) => (
        <g key={y} transform={`translate(0 ${y})`}><g className="s-carpan" style={{ animationDelay: `${[0.3, 1.7, 1, 2.6][i]}s` }}><g transform="scale(.62)"><Saldirgan /></g></g></g>
      ))}
      <g fill="var(--petrol)">
        {satir.map((y, i) => (
          <g key={y}><rect x={i % 2 ? 284 : 268} y={y} width={i % 2 ? 56 : 50} height="35" /><rect x={i % 2 ? 268 : 322} y={y} width={i % 2 ? 12 : 18} height="35" /></g>
        ))}
        <rect x="262" y="42" width="22" height="28" /><rect x="293" y="42" width="22" height="28" /><rect x="324" y="42" width="22" height="28" /><rect x="256" y="66" width="96" height="6" />
      </g>
      {[94, 142, 278, 322].map((y, i) => <rect key={y} x="262" y={y - 19} width="7" height="38" fill="var(--mercan)" className="s-parla" style={{ animationDelay: `${[0.3, 1.7, 1, 2.6][i]}s` }} />)}
    </svg>
  );
}

/* Geçit: tanınan kişi için kol kalkar, saldırgan geri döner. */
function GecitSahnesi() {
  return (
    <svg viewBox="20 60 560 300" role="img" aria-label="Yetkili kişi için bariyer açılıyor, saldırgan için kapalı kalıp onu geri gönderiyor.">
      <path d="M20 330H580" stroke="var(--petrol)" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(0 286)"><g className="g-kisi"><Kisi /></g></g>
      <g transform="translate(0 292)"><g className="g-kotu"><g className="g-salla"><Saldirgan /></g></g></g>
      <rect x="372" y="196" width="40" height="134" fill="var(--petrol)" />
      <circle cx="392" cy="220" r="11" className="g-isik" />
      <g className="g-kol">
        <rect x="196" y="250" width="196" height="17" fill="#fff" stroke="var(--petrol)" strokeWidth="4" />
        <path d="M216 250h26l-12 17h-26ZM272 250h26l-12 17h-26ZM328 250h26l-12 17h-26Z" fill="var(--mercan)" />
      </g>
      <g className="g-hosgeldin"><path d="M118 96h152v58H206l-16 20-4-20h-68Z" fill="#0c6d6b" /><text x="194" y="133" textAnchor="middle">Hoş geldin</text></g>
      <g className="g-dur"><path d="M136 96h116v58H206l-16 20-4-20h-50Z" fill="#c22f2b" /><text x="194" y="133" textAnchor="middle">Dur!</text></g>
    </svg>
  );
}

/* Omurga: bir hat kopar, sistem yerini gösterir, düzelir. */
const DUGUM: [number, number, string][] = [[112, 84, "Kat 1"], [488, 84, "Kat 2"], [96, 326, "Wi-Fi"], [300, 362, "Kamera"], [504, 326, "Sunucu"]];
function OmurgaSahnesi() {
  return (
    <svg viewBox="0 0 600 420" role="img" aria-label="Merkeze bağlı cihazlardan Kat 2 arızalanıyor, sistem yerini gösteriyor ve bağlantı düzeliyor.">
      {DUGUM.map(([x, y, a]) => <path key={a} d={`M300 200 ${x} ${y}`} stroke="var(--petrol)" strokeWidth="4" className={a === "Kat 2" ? "o-hat" : ""} />)}
      {DUGUM.map(([x, y, a], i) => (
        <circle key={a} cx="300" cy="200" r="7" fill="var(--cini)" className={a === "Kat 2" ? "o-nabiz o-kesik" : "o-nabiz"}
          style={{ "--x": `${x - 300}px`, "--y": `${y - 200}px`, animationDelay: a === "Kat 2" ? "0s" : `${i * 0.35}s` } as React.CSSProperties} />
      ))}
      <rect x="236" y="160" width="128" height="80" fill="var(--petrol)" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={252 + i * 26} y="206" width="17" height="14" fill="#4fd1c5" className="o-port" style={{ animationDelay: `${i * 0.23}s` }} />)}
      <text x="300" y="190" textAnchor="middle" fill="#fff">Omurga</text>
      {DUGUM.map(([x, y, a]) => (
        <g key={a} transform={`translate(${x} ${y})`} className={a === "Kat 2" ? "o-arizali" : ""}>
          <rect x="-62" y="-30" width="124" height="60" fill="#fff" stroke="var(--petrol)" strokeWidth="4" /><text y="7" textAnchor="middle" fill="var(--petrol)">{a}</text>
        </g>
      ))}
      <g transform="translate(550 54)"><g className="o-unlem"><circle r="21" fill="#c22f2b" /><path d="M0-10V3" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><circle cy="12" r="3.4" fill="#fff" /></g><g className="o-tik"><Tik r={21} /></g></g>
    </svg>
  );
}

/* Tarama: ışık geçer, açık olanlar kızarır, sonra kapanır. */
function TaramaSahnesi() {
  const acik = [2, 9];
  return (
    <svg viewBox="0 0 600 420" role="img" aria-label="Tarama ışığı sistemlerin üstünden geçiyor, iki açık buluyor ve ikisi de kapanıyor.">
      {Array.from({ length: 12 }, (_, i) => {
        const x = 52 + (i % 4) * 130, y = 50 + Math.floor(i / 4) * 112, k = acik.indexOf(i);
        return (
          <g key={i} transform={`translate(${x} ${y})`} className={k < 0 ? "" : `t-acik t-acik${k}`}>
            <rect width="106" height="88" fill="#fff" stroke="var(--petrol)" strokeWidth="4" />
            <rect x="16" y="18" width="50" height="9" fill="var(--cizgi)" /><rect x="16" y="38" width="74" height="9" fill="var(--cizgi)" /><circle cx="22" cy="66" r="6" fill="var(--cini)" className="t-lamba" />
            {k >= 0 && <g transform="translate(104 4)" className="t-tik"><Tik r={18} /></g>}
          </g>
        );
      })}
      <g className="t-isik"><rect x="-70" y="26" width="70" height="368" fill="var(--cini)" opacity=".18" /><rect x="-4" y="26" width="6" height="368" fill="var(--cini)" /></g>
    </svg>
  );
}

const S = { tarama: TaramaSahnesi, sur: SurSahnesi, gecit: GecitSahnesi, omurga: OmurgaSahnesi };
export default function Sahne({ ad }: { ad: Urun["slug"] }) {
  const X = S[ad];
  return <Oyna className="sahne"><X /></Oyna>;
}
