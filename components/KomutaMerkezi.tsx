"use client";

import { useEffect, useRef, useState } from "react";
import { useGorunce } from "./Gorunce";
import Ikon from "./Ikon";

const OLAY: [string, string, string, "y" | "o" | "d", string][] = [
  ["AD WAF", "Parola denemesi engellendi", "203.0.113.24", "y", "Engellendi"],
  ["AD VPN", "Yeni konumdan VPN bağlantısı", "o.yilmaz", "o", "Doğrulama bekliyor"],
  ["AD Switch", "Anahtar yanıt vermiyor", "sw-kat3", "y", "Ekibe atandı"],
  ["AD WAF", "Veritabanı komutu içeren istek", "198.51.100.7", "y", "Engellendi"],
  ["AD Scanner", "Web sunucusunda güncelleme eksik", "basvuru.kurum.example", "o", "Sorumlusuna gönderildi"],
  ["AD NAC", "Ağda yeni cihaz görüldü", "10.20.4.118", "d", "Ayrı ağa alındı"],
  ["AD Firewall", "Süresi dolan kural", "Bakım firması erişimi", "d", "Onay bekliyor"],
  ["AD WAF", "Sertifika 9 gün sonra bitiyor", "eposta.kurum.example", "o", "Yenileme planlandı"],
];
const saat = (n: number) => { const d = 22 * 60 + 47 - n * 3 + 24 * 60; return `${String(Math.floor(d / 60) % 24).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`; };

const NK = 48;
const dal = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const gecen = (i: number) => 0.56 + 0.15 * Math.sin(i / 6) + 0.08 * Math.sin(i / 2.3) + 0.06 * dal(i, 1);
const engel = (i: number) => 0.1 + 0.05 * dal(i, 2) + (i % 37 > 25 && i % 37 < 32 ? 0.26 * Math.sin(((i % 37) - 25) / 7 * Math.PI) : 0);
function yol(f: (i: number) => number, bas: number, kay: number, kapali: boolean) {
  const g = 800 / (NK - 3);
  let d = "";
  for (let i = 0; i < NK; i++) {
    const x = (i - 1 - kay) * g, y = 200 - f(bas + i) * 190;
    if (!i) { d = `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
    const px = x - g, py = 200 - f(bas + i - 1) * 190;
    d += `C${(px + g / 2).toFixed(1)} ${py.toFixed(1)} ${(px + g / 2).toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return kapali ? `${d}V200H-20Z` : d;
}

function Grafik({ oyna }: { oyna: boolean }) {
  const r = useRef<(SVGPathElement | null)[]>([]);
  useEffect(() => {
    if (!oyna) return;
    let k = 0, son = 0;
    const ciz = (ms: number) => {
      k = requestAnimationFrame(ciz);
      if (ms - son < 33) return;
      son = ms;
      const t = ms / 900, b = Math.floor(t), f = t - b;
      [yol(gecen, b, f, true), yol(gecen, b, f, false), yol(engel, b, f, true), yol(engel, b, f, false)].forEach((d, i) => r.current[i]?.setAttribute("d", d));
    };
    k = requestAnimationFrame(ciz);
    return () => cancelAnimationFrame(k);
  }, [oyna]);
  const al = (i: number) => (e: SVGPathElement | null) => { r.current[i] = e; };
  return (
    <svg viewBox="0 0 800 200" preserveAspectRatio="none" className="km-grafik" role="img" aria-label="Geçen ve engellenen trafik, örnek veri">
      <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3d7bff" stopOpacity=".42" /><stop offset="1" stopColor="#3d7bff" stopOpacity="0" /></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ff5c46" stopOpacity=".5" /><stop offset="1" stopColor="#ff5c46" stopOpacity="0" /></linearGradient></defs>
      {[50, 100, 150].map((y) => <path key={y} d={`M0 ${y}H800`} stroke="#fff" strokeOpacity=".08" vectorEffect="non-scaling-stroke" />)}
      <path ref={al(0)} d={yol(gecen, 0, 0, true)} fill="url(#ga)" />
      <path ref={al(1)} d={yol(gecen, 0, 0, false)} fill="none" stroke="#5b90ff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <path ref={al(2)} d={yol(engel, 0, 0, true)} fill="url(#gb)" />
      <path ref={al(3)} d={yol(engel, 0, 0, false)} fill="none" stroke="#ff5c46" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function KomutaMerkezi({ tam = false }: { tam?: boolean }) {
  const [ref, oyna] = useGorunce<HTMLDivElement>(0.15);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!oyna) return;
    const z = setInterval(() => setN((x) => x + 1), 2800);
    return () => clearInterval(z);
  }, [oyna]);
  const satir = Array.from({ length: tam ? 7 : 5 }, (_, i) => ({ s: n - i, o: OLAY[(((n - i) % OLAY.length) + OLAY.length) % OLAY.length], i }));
  return (
    <div ref={ref} className={tam ? "km km-tam" : "km"}>
      <div className="km-yan" aria-hidden="true">{["durum", "olay", "varlik", "waf", "firewall", "switch", "rapor", "kullanici"].map((i, k) => <span key={i} className={k ? "" : "secili"}><Ikon ad={i} /></span>)}</div>
      <div className="km-ana">
        <div className="km-ust"><strong>Genel durum</strong><span className="km-canli">Örnek veri</span><span className="km-aralik">Son 24 saat</span></div>
        <dl className="km-sayi">
          <div><dt>Engellenen istek</dt><dd>{(12480 + n * 7).toLocaleString("tr-TR")}</dd></div>
          <div><dt>Açık olay</dt><dd>3 <em className="y">1 kritik</em></dd></div>
          <div><dt>Çevrimiçi cihaz</dt><dd>412 <em>/ 415</em></dd></div>
          <div><dt>Kapanmamış açık</dt><dd>17 <em className="o">2 öncelikli</em></dd></div>
        </dl>
        <div className="km-orta">
          <div className="km-kutu"><h3>Trafik <span><i className="mavi" />Geçen<i className="kir" />Engellenen</span></h3><Grafik oyna={oyna} /></div>
          <div className="km-kutu km-saglik">
            <h3>Ürünler</h3>
            {[["waf", "AD WAF", "14 uygulama", "İyi", "i"], ["firewall", "AD Firewall", "46 kural", "2 onay", "o"], ["switch", "AD Switch", "38 cihaz", "1 arıza", "y"], ["scanner", "AD Scanner", "128 varlık", "İyi", "i"]].map(([k, a, m, d, r]) => (
              <p key={k}><Ikon ad={k} /><b>{a}</b><span>{m}</span><em className={r}>{d}</em></p>
            ))}
          </div>
        </div>
        <div className="km-kutu km-olay">
          <h3>Olay akışı</h3>
          <ul>
            {satir.map(({ s, o: [kat, ne, kim, on, d] }) => (
              <li key={s}><time>{saat(((n - s) % 40))}</time><i className={on} /><b>{ne}</b><code>{kim}</code><span>{kat}</span><em>{d}</em></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
