"use client";

import { useGorunce } from "./Gorunce";

const IZ: [string, string, string, number, number][] = [
  ["21:41", "AD WAF", "Bir hesap için 340 başarısız giriş", 12, 0],
  ["21:58", "AD VPN", "Aynı hesap yeni bir konumdan bağlandı", 48, 1],
  ["22:03", "AD Switch", "Bağlantı, dosya sunucusunu taramaya başladı", 70, 2],
];

/* Üç ayrı kaydın tek olaya bağlanması. */
export default function OlayIzi() {
  const [ref, oyna] = useGorunce<HTMLDivElement>(0.4);
  return (
    <div className="iz" ref={ref} data-oyna={oyna || undefined}>
      <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M120 50V150H480V250H700H965V150H1000" vectorEffect="non-scaling-stroke" /></svg>
      {IZ.map(([t, k, m, x, y]) => <div key={k} className={`iz-n iz-${y}`} style={{ left: `${x}%`, top: `${(y * 2 + 1) * 16.66}%` }}><i /><p><time>{t}</time> <b>{k}</b></p><p>{m}</p></div>)}
      <div className="iz-son"><span>Tek olay</span><strong>Çalınmış parola kullanılıyor</strong><p>Hesap kilitlendi, bağlantı kesildi. Parolayı yenileyin.</p></div>
    </div>
  );
}
