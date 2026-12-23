"use client";

import { useEffect, useRef } from "react";

const KART = ["Web koruması", "Güvenlik duvarı", "Ağ yönetimi"];

/* Kaydırdıkça üç dağınık sistem tek ekranda birleşir. */
export default function Birlesim() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const e = ref.current!;
    let k = 0;
    const hesap = () => {
      k = 0;
      const r = e.getBoundingClientRect(), yol = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, (-r.top / yol - 0.12) / 0.6));
      e.style.setProperty("--p", String(p * p * (3 - 2 * p)));
    };
    const iste = () => { if (!k) k = requestAnimationFrame(hesap); };
    hesap();
    addEventListener("scroll", iste, { passive: true }); addEventListener("resize", iste);
    return () => { removeEventListener("scroll", iste); removeEventListener("resize", iste); cancelAnimationFrame(k); };
  }, []);
  return (
    <section ref={ref} className="birlesim">
      <div className="birlesim-sabit">
        <div className="birlesim-baslik">
          <h2 className="once">Bugün üç ayrı sistem, üç ayrı ekran</h2>
          <h2 className="sonra">AllData ile tek ekran</h2>
        </div>
        <div className="birlesim-kutu">
          <div className="cerceve" aria-hidden="true"><b>AllData</b></div>
          {KART.map((ad, i) => (
            <div key={ad} className={`kart kart${i}`}><strong>{ad}</strong><i /><i /><i /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
