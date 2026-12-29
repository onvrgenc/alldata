"use client";

import { useEffect, useRef, useState } from "react";
import { HATLAR, KAYNAK } from "@/lib/center";
import { KARA, N } from "@/lib/dunya-verisi";
import { Durumu } from "./Tablo";

const sayi = (n: number) => n.toLocaleString("tr-TR");
const rast = (n: number) => { const s = Math.sin(n * 91.7 + 11.3) * 43758.5453; return s - Math.floor(s); };

/* ---- Saldırı haritası ---- */
const BATI = -128, DOGU = 152, KUZEY = 74, GUNEY = -46, HEDEF = [39.9, 32.9] as const;
export function Harita({ ad }: { ad: string }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = r.current!, x = cv.getContext("2d")!, sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bit = Uint8Array.from(atob(KARA), (c) => c.charCodeAt(0)), nok: [number, number][] = [];
    for (let i = 0; i < N; i++) if (bit[i >> 3] & (1 << (i & 7))) {
      const lat = Math.asin(1 - (2 * (i + 0.5)) / N) * 180 / Math.PI; let lon = (i * 137.50776405) % 360; if (lon > 180) lon -= 360;
      if (lat < KUZEY && lat > GUNEY && lon > BATI && lon < DOGU) nok.push([(lon - BATI) / (DOGU - BATI), (KUZEY - lat) / (KUZEY - GUNEY)]);
    }
    const yer = (lat: number, lon: number) => [(lon - BATI) / (DOGU - BATI), (KUZEY - lat) / (KUZEY - GUNEY)] as const;
    const zemin = document.createElement("canvas"), hedef = yer(...HEDEF), enCok = KAYNAK[0][3];
    let W = 0, H = 0, kare = 0, gor = false;
    const ciz = (ms: number) => {
      x.clearRect(0, 0, W, H); x.drawImage(zemin, 0, 0, W, H);
      const [hx, hy] = [hedef[0] * W, hedef[1] * H];
      KAYNAK.forEach(([, la, lo, n], i) => {
        const [a, b] = yer(la, lo), sx = a * W, sy = b * H, kx = (sx + hx) / 2, ky = Math.max(6, Math.min(sy, hy) - Math.abs(sx - hx) * 0.22);
        x.strokeStyle = "rgb(111 155 255 / .42)"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(kx, ky, hx, hy); x.stroke();
        const yc = 3 + 8 * Math.sqrt(n / enCok);
        x.fillStyle = "rgb(255 107 84 / .28)"; x.beginPath(); x.arc(sx, sy, yc, 0, 7); x.fill();
        x.fillStyle = "#ff6b54"; x.beginPath(); x.arc(sx, sy, 2.6, 0, 7); x.fill();
        if (!sakin) { const t = (ms / 2600 + i * 0.37) % 1, u = 1 - t; x.fillStyle = "#fff"; x.beginPath(); x.arc(u * u * sx + 2 * u * t * kx + t * t * hx, u * u * sy + 2 * u * t * ky + t * t * hy, 1.9, 0, 7); x.fill(); }
      });
      x.fillStyle = "#fff"; x.fillRect(hx - 4, hy - 4, 8, 8); x.fillStyle = "#1f5cff"; x.fillRect(hx - 2.5, hy - 2.5, 5, 5);
      kare = !sakin && gor ? requestAnimationFrame(ciz) : 0;
    };
    const boy = () => {
      const D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      if (!W) return;
      for (const c of [cv, zemin]) { c.width = W * D; c.height = H * D; c.getContext("2d")!.setTransform(D, 0, 0, D, 0, 0); }
      const z = zemin.getContext("2d")!, p = W < 560 ? 1.1 : W < 900 ? 1.7 : 2.2; z.fillStyle = "#3b4f82";
      for (const [a, b] of nok) z.fillRect(a * W, b * H, p, p);
      if (!kare) ciz(performance.now());
    };
    const ro = new ResizeObserver(boy), io = new IntersectionObserver(([e]) => { gor = e.isIntersecting; if (gor && !kare && W) ciz(performance.now()); });
    ro.observe(cv); io.observe(cv);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(kare); };
  }, []);
  return (
    <section className="ac-harita">
      <div className="ac-harita-c"><canvas ref={r} role="img" aria-label="Engellenen denemelerin geldiği ülkeler, yandaki listede sayılarıyla yer alır" /></div>
      <div className="ac-harita-l"><h2>{ad}</h2><ol>{KAYNAK.map(([u, , , n]) => <li key={u}><span>{u}</span><b>{sayi(n)}</b><i style={{ width: `${(n / KAYNAK[0][3]) * 100}%` }} /></li>)}</ol></div>
    </section>
  );
}

/* ---- Saatlik çubuk grafik ---- */
export function Saatlik({ ad, birim, veri }: { ad: string; birim: string; veri: number[] }) {
  const tepe = Math.max(...veri), ti = veri.indexOf(tepe), [s, setS] = useState<number | null>(null), g = s ?? ti;
  const aralik = (i: number) => `${String(i).padStart(2, "0")}:00-${String((i + 1) % 24).padStart(2, "0")}:00`;
  return (
    <section className="ac-grafik">
      <header><h2>{ad}</h2><p aria-live="polite">{s === null ? "En yoğun saat" : "Seçili saat"} {aralik(g)}: <b>{sayi(veri[g])} {birim}</b></p></header>
      <div className="ac-cubuk" onPointerLeave={() => setS(null)}>
        {veri.map((v, i) => <button key={i} type="button" data-tepe={i === g || undefined} aria-label={`${aralik(i)}: ${sayi(v)} ${birim}`} onPointerEnter={() => setS(i)} onFocus={() => setS(i)} onBlur={() => setS(null)} onClick={() => setS(i)}><i style={{ height: `${Math.max(1.5, (v / tepe) * 100)}%` }} /></button>)}
      </div>
      <div className="ac-eksen" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
    </section>
  );
}

export function Dagilim({ ad, veri }: { ad: string; veri: [string, number][] }) {
  const t = Math.max(...veri.map((v) => v[1]));
  return <section className="ac-dagilim"><h2>{ad}</h2><dl>{veri.map(([a, n]) => <div key={a}><dt>{a}</dt><dd><i style={{ width: `${(n / t) * 100}%` }} /><b>{sayi(n)}</b></dd></div>)}</dl></section>;
}

/* ---- Anahtar ön yüzü ---- */
const ANAHTAR = [["sw-kat1", 48], ["sw-kat2", 48], ["sw-omurga-1", 24]] as const;
const PORT = { bagli: "Bağlı", bos: "Boş", ariza: "Arızalı", karantina: "Karantinada" } as const;
export function Portlar() {
  const [a, setA] = useState(1), [p, setP] = useState(17), [ad, n] = ANAHTAR[a];
  const durum = (i: number): keyof typeof PORT => (a === 1 && (i === 17 || i === 30) ? "karantina" : a === 0 && i === 35 ? "ariza" : rast(i + a * 60) > 0.24 ? "bagli" : "bos");
  const d = durum(p), hiz = rast(p * 3 + a) > 0.3 ? "1 Gb/sn" : "100 Mb/sn";
  const port = Array.from({ length: n }, (_, i) => i + 1);
  return (
    <section className="ac-port">
      <header><h2>Port durumu</h2><div className="ac-sec" role="group" aria-label="Anahtar seçin">{ANAHTAR.map(([x], i) => <button key={x} type="button" aria-pressed={i === a} onClick={() => { setA(i); setP(1); }}>{x}</button>)}</div></header>
      <div className="ac-kasa"><strong>{ad}</strong><div className="ac-yuva" style={{ "--n": n / 2 } as React.CSSProperties}>{[...port.filter((i) => i % 2), ...port.filter((i) => i % 2 === 0)].map((i) => <button key={i} type="button" data-d={durum(i)} aria-pressed={i === p} aria-label={`Port ${i}: ${PORT[durum(i)]}`} onClick={() => setP(i)}>{i}</button>)}</div></div>
      <div className="ac-port-alt"><ul>{(Object.keys(PORT) as (keyof typeof PORT)[]).map((k) => <li key={k}><i data-d={k} />{PORT[k]}, {port.filter((i) => durum(i) === k).length}</li>)}</ul>
        <p aria-live="polite"><b>Port {p}:</b> {PORT[d]}{d === "bagli" ? `, ${hiz}, son 5 dakikada ${sayi(Math.round(rast(p + 9) * 900) + 12)} MB` : d === "karantina" ? ", cihaz tanınana kadar ayrı ağda" : d === "ariza" ? ", kablo hatası sayısı 1.204" : ""}</p></div>
    </section>
  );
}

/* ---- Hatların 24 saatlik durumu ---- */
const HAL = ["Kesik", "Çalışıyor", "Yavaş"];
export function Hatlar() {
  return (
    <section className="ac-hat"><header><h2>Hatların son 24 saati</h2><ul>{[1, 2, 0].map((h) => <li key={h}><i data-h={h} />{HAL[h]}</li>)}</ul></header>
      <ol>{HATLAR.map(([n, h, g, s]) => <li key={n + h}><span><b>{n}</b>{h}</span><div role="img" aria-label={`${[...s].filter((c) => c === "0").length} saat kesik, ${[...s].filter((c) => c === "2").length} saat yavaş`}>{[...s].map((c, i) => <i key={i} data-h={c} title={`${String(i).padStart(2, "0")}:00 ${HAL[Number(c)]}`} />)}</div><span><Durumu d={HAL[Number(s.at(-1))]} /><small>Gecikme {g}</small></span></li>)}</ol>
    </section>
  );
}

/* ---- Hatalı girişlerin gün ve saate dağılımı ---- */
const GUN = ["Çar", "Per", "Cum", "Cmt", "Paz", "Pzt", "Sal"];
const ISI = GUN.map((_, g) => Array.from({ length: 24 }, (_, s) => Math.round((s > 7 && s < 19 && g !== 3 && g !== 4 ? 26 : 5) * (0.4 + rast(g * 24 + s)) + (g === 6 && s === 18 ? 214 : 0) + (g === 3 && s > 1 && s < 5 ? 74 : 0))));
const kademe = (n: number) => (n > 100 ? 4 : n > 40 ? 3 : n > 20 ? 2 : n > 8 ? 1 : 0);
export function Isi() {
  const [s, setS] = useState<[number, number]>([6, 18]);
  return (
    <section className="ac-isi"><header><h2>Hatalı girişler, son 7 gün</h2><p aria-live="polite">{GUN[s[0]]} {String(s[1]).padStart(2, "0")}:00: <b>{ISI[s[0]][s[1]]} deneme</b></p></header>
      <div className="ac-izgara" role="img" aria-label="Salı 18:00'de 200'den fazla, cumartesi 02:00-05:00 arasında saatte 70'in üzerinde hatalı giriş var. Diğer saatler olağan.">{ISI.map((g, i) => <div key={i}><span>{GUN[i]}</span>{g.map((n, j) => <i key={j} data-k={kademe(n)} data-sec={(s[0] === i && s[1] === j) || undefined} onPointerEnter={() => setS([i, j])} onClick={() => setS([i, j])} />)}</div>)}</div>
      <footer><span>00:00</span><span>12:00</span><span>23:00</span></footer>
      <ul>{["0-8", "9-20", "21-40", "41-100", "100 üstü"].map((a, i) => <li key={a}><i data-k={i} />{a}</li>)}</ul>
    </section>
  );
}
