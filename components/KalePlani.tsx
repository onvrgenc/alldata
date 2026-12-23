"use client";

import { useState } from "react";

const KATMANLAR = [
  {
    ad: "Sur",
    is: "Web uygulamalarınızı korur",
    metin:
      "İnternete açık sitelerinizin ve servislerinizin önünde durur. Zararlı istekleri uygulamaya ulaşmadan ayıklar.",
    maddeler: ["Web uygulama güvenlik duvarı", "İstek sınırlama ve bot ayıklama", "Sertifika yönetimi"],
  },
  {
    ad: "Geçit",
    is: "Ağa giriş ve çıkışı denetler",
    metin:
      "Kurum ağının kapısıdır. Kimin, nereden, hangi servise bağlanacağına kurallarınız karar verir.",
    maddeler: ["Güvenlik duvarı kuralları", "Saldırı tespiti ve engelleme", "Şubeler ve uzaktan çalışanlar için VPN"],
  },
  {
    ad: "Omurga",
    is: "İç ağınızı yönetir",
    metin:
      "Anahtarlarınızı, erişim noktalarınızı ve sunucularınızı tek envanterde toplar. Değişen ayarı ve düşen cihazı gösterir.",
    maddeler: ["Cihaz envanteri", "Ayar yedeği ve değişiklik kaydı", "Ağ haritası ve arıza bildirimi"],
  },
];

const T = Math.PI * 2;
const nokta = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;

/* Dış sur: ok uçlu tabyalar */
const dis = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * T + T / 16;
  return [nokta(232, a - 0.13), nokta(262, a - 0.2), nokta(318, a), nokta(262, a + 0.2), nokta(232, a + 0.13)];
}).flat().join(" ");

/* Orta sur: yuvarlak burçlu sekizgen */
const ortaKose = Array.from({ length: 8 }, (_, i) => (i / 8) * T + T / 16);
const orta = ortaKose.map((a) => nokta(172, a)).join(" ");

/* İç kale: üst üste iki kareden sekiz köşeli yıldız */
const ic = Array.from({ length: 16 }, (_, i) => nokta(i % 2 ? 77 : 100, (i / 16) * T)).join(" ");

/* Tehditler: açı (derece), durduğu katman, gecikme */
const TEHDIT: [number, number, number][] = [
  [-160, 0, 0], [-118, 0, 1.3], [-62, 0, 2.6], [-20, 0, 0.7], [25, 0, 3.4], [155, 0, 2],
  [-135, 1, 1.8], [-45, 1, 0.3], [180, 1, 3.1], [0, 1, 2.3],
  [-90, 2, 1], [135, 2, 2.9],
];

export default function KalePlani() {
  const [secili, setSecili] = useState(0);
  const k = KATMANLAR[secili];

  return (
    <div className="plan">
      <svg viewBox="-345 -335 690 700" className="plan-cizim" data-secili={secili} aria-hidden="true">
        <g onClick={() => setSecili(0)} className={secili === 0 ? "duvar acik" : "duvar"}>
          <polygon points={dis} className="alan" />
          <polygon points={dis} className="tas" strokeWidth="17" />
        </g>
        <g onClick={() => setSecili(1)} className={secili === 1 ? "duvar acik" : "duvar"}>
          <polygon points={orta} className="alan" />
          <polygon points={orta} className="tas" strokeWidth="14" />
          {ortaKose.map((a) => (
            <circle key={a} cx={(172 * Math.cos(a)).toFixed(1)} cy={(172 * Math.sin(a)).toFixed(1)} r="17" className="burc" />
          ))}
        </g>
        <g onClick={() => setSecili(2)} className={secili === 2 ? "duvar acik" : "duvar"}>
          <polygon points={ic} className="alan" />
          <polygon points={ic} className="tas" strokeWidth="12" />
        </g>
        {/* kapılar */}
        <rect x="-15" y="60" width="30" height="185" className="yol" />
        <rect x="-15" y="225" width="30" height="140" className="yol" />
        <rect x="-26" y="-26" width="52" height="52" className="avlu" />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} r="6" className="izinli" style={{ animationDelay: `${-i * 1.5}s` }} />
        ))}
        {TEHDIT.map(([aci, kat, gec], i) => (
          <g key={i} transform={`rotate(${aci})`} className={kat === secili ? "" : "sonuk"}>
            <circle r="7" className={`tehdit t${kat}`} style={{ animationDelay: `${-gec}s` }} />
          </g>
        ))}
      </svg>

      <div className="plan-anlat">
        <div className="sekmeler" role="group" aria-label="Koruma katmanı seçin">
          {KATMANLAR.map((x, i) => (
            <button key={x.ad} type="button" aria-pressed={i === secili} onClick={() => setSecili(i)}>
              {x.ad}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="katman">
          <h2>{k.is}</h2>
          <p>{k.metin}</p>
          <ul>{k.maddeler.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
        <p className="lejant">
          <span className="im kirmizi" /> Durdurulan <span className="im cini" /> İzin verilen
        </p>
      </div>
    </div>
  );
}
