"use client";

import { useEffect, useState } from "react";
import { useGorunce } from "./Gorunce";

/* Olay müdahale laboratuvarının örnek ekranı; görev görev ilerler. */
const ADIM: { gorev: string; komut: string; yanit: string }[] = [
  { gorev: "Şüpheli cihazı bulun", komut: "olay listele --onem kritik", yanit: "PC-MUH-014  toplu dosya erişimi  22:41" },
  { gorev: "Cihazı ağdan ayırın", komut: "cihaz ayir PC-MUH-014", yanit: "PC-MUH-014 karantina ağına alındı" },
  { gorev: "Hesabın oturumlarını kapatın", komut: "oturum kapat --kullanici m.kaya", yanit: "3 oturum kapatıldı" },
  { gorev: "Yedekten dönüşü doğrulayın", komut: "yedek dogrula dosya-sunucusu", yanit: "Bütün dosyalar sağlam, son yedek 21:00" },
];

export default function Laboratuvar() {
  const [ref, oyna] = useGorunce<HTMLDivElement>(0.3);
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!oyna) return;
    const z = setInterval(() => setS((x) => (x + 1) % 5), 2800);
    return () => clearInterval(z);
  }, [oyna]);
  const n = Math.min(s, 3);
  return (
    <div className="lab" ref={ref} role="img" aria-label="Laboratuvar örnek ekranı: solda dört görev, ortada ağ şeması, altta komut satırı. Virüslü bilgisayar ağdan ayrılıyor ve dosya sunucusu yedekten doğrulanıyor.">
      <p className="lab-ust"><strong>Laboratuvar: Fidye yazılımına müdahale</strong><em>Örnek ekran</em></p>
      <div className="lab-gorev"><h3>Görevler</h3><ol>{ADIM.map((a, i) => <li key={a.gorev} className={i < s ? "tamam" : i === s ? "simdi" : ""}><i>{i < s ? "✓" : i + 1}</i>{a.gorev}</li>)}</ol></div>
      <svg viewBox="0 0 640 300" className={`lab-ag a${s}`}>
        <g className="lab-hat"><path d="M320 62V130" /><path d="M320 158 92 232" className="lab-kes" /><path d="M320 158 250 232" /><path d="M320 158 390 232" /><path d="M320 158 530 232" /></g>
        {[[320, 44, "AD Firewall", ""], [320, 146, "AD Switch", ""], [92, 250, "PC-MUH-014", "hasta"], [250, 250, "PC-MUH-015", ""], [390, 250, "PC-IK-003", ""], [530, 250, "Sunucu", "sunucu"]].map(([x, y, a, c]) => (
          <g key={a} className={`lab-d ${c}`}><rect x={Number(x) - 62} y={Number(y) - 18} width="124" height="36" rx="6" /><text x={x} y={Number(y) + 5} textAnchor="middle">{a}</text></g>
        ))}
        <rect x="18" y="216" width="148" height="68" rx="10" className="lab-karantina" />
      </svg>
      <div className="lab-uc">{ADIM.slice(0, n + 1).slice(-2).map((a, i, d) => <div key={a.komut}><p><b>$</b> <span className={i === d.length - 1 ? "yaz" : ""}>{a.komut}</span></p><p className={i === d.length - 1 ? "yanit" : "yanit eski"}>{a.yanit}</p></div>)}</div>
    </div>
  );
}
