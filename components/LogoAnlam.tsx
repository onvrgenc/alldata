"use client";

import { useState } from "react";

const PARCA = [
  ["Dış duvar", "Dışarıdan gelen her şey önce burada karşılanır. Web güvenliği ve güvenlik duvarı bu görevi üstlenir."],
  ["Kapı", "Duvarda tek bir açıklık var. İçeri giren tanınır, izni kontrol edilir ve geçişi kaydedilir."],
  ["Çekirdek", "Ortadaki kare kurumun verisidir. Bütün sistem onu korumak için kurulur."],
];

/* Logonun üç parçası: sur, kapı, çekirdek. */
export default function LogoAnlam() {
  const [s, setS] = useState(0);
  return (
    <div className="logo-anlam">
      <svg viewBox="0 0 40 40" data-s={s} role="img" aria-label="AllData logosu: dış duvar, altta kapı ve ortada çekirdek">
        <path className="la-duvar" pathLength="1" d="M16 34H6V24H3V16h3V6h10V3h8v3h10v10h3v8h-3v10H24" />
        <path className="la-kapi" d="M20 39.5V27" /><path className="la-kapi" d="m17.4 29.6 2.6-2.6 2.6 2.6" />
        <rect className="la-cekirdek" x="14.5" y="14.5" width="11" height="11" />
      </svg>
      <div>{PARCA.map(([a, m], i) => <button key={a} type="button" aria-pressed={s === i} onClick={() => setS(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setS(i)}><strong>{a}</strong><span>{m}</span></button>)}</div>
    </div>
  );
}
