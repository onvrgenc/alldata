"use client";

import { useEffect, useRef } from "react";
import { KARA, N } from "@/lib/dunya-verisi";
import { TR, TR_SATIR, TR_SUTUN } from "@/lib/turkiye-verisi";

/* Açılır menülerin arka planı. Ana sayfadaki dünyayla aynı noktalardan çizilir; her menünün kendi sahnesi vardır:
   ürünler dönen dünya ufku, çözümler dünya haritası, hizmetler tarama ışını, kaynaklar aşamalı yol, kurumsal Türkiye. */
export type Sahne = "dunya" | "harita" | "radar" | "yol" | "turkiye";
const RAD = Math.PI / 180, ALTIN = 137.50776405;
const enBoy = (i: number, n: number): [number, number] => { let lon = (i * ALTIN) % 360; if (lon > 180) lon -= 360; return [Math.asin(1 - (2 * (i + 0.5)) / n) / RAD, lon]; };
const rast = (n: number) => { const s = Math.sin(n * 91.7 + 11.3) * 43758.5453; return s - Math.floor(s); };
const SEHIR: [number, number][] = [[51.5, 0], [40.7, -74], [1.3, 103.8], [35.7, 139.7], [-23.5, -46.6], [25.2, 55.3], [-26.2, 28]];
const IL: [number, number][] = [[41, 29], [38.4, 27.1], [36.9, 30.7], [37, 35.3], [41, 39.7], [39.9, 41.3], [37.9, 40.2]];
type Ciz = (x: CanvasRenderingContext2D, W: number, H: number, t: number) => void;

let kara: [number, number][] | null = null;
const karalar = () => { if (!kara) { const b = Uint8Array.from(atob(KARA), (c) => c.charCodeAt(0)); kara = []; for (let i = 0; i < N; i++) if (b[i >> 3] & (1 << (i & 7))) kara.push(enBoy(i, N)); } return kara; };

/* Ankara'dan çıkan yay ve üstünde ilerleyen ışık */
function yay(x: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, t: number, i: number) {
  const kx = (ax + bx) / 2, ky = Math.min(ay, by) - Math.abs(ax - bx) * 0.2 - 8;
  x.strokeStyle = "rgb(111 155 255 / .38)"; x.lineWidth = 1.1; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(kx, ky, bx, by); x.stroke();
  const p = (t / 3.4 + i * 0.31) % 1, q = 1 - p;
  x.fillStyle = "#dfe9ff"; x.beginPath(); x.arc(q * q * ax + 2 * q * p * kx + p * p * bx, q * q * ay + 2 * q * p * ky + p * p * by, 2, 0, 7); x.fill();
  x.fillStyle = "#6f9bff"; x.beginPath(); x.arc(bx, by, 2.6, 0, 7); x.fill();
}
function merkez(x: CanvasRenderingContext2D, a: number, b: number, t: number) {
  const h = (t / 2.6) % 1; x.strokeStyle = `rgb(143 177 255 / ${0.7 * (1 - h)})`; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, 4 + 20 * h, 0, 7); x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.arc(a, b, 3.6, 0, 7); x.fill();
}

function hazirla(s: Sahne): Ciz {
  if (s === "dunya") {
    const l = karalar().map(([la, lo]) => { const c = Math.cos(la * RAD); return [c * Math.sin(lo * RAD), Math.sin(la * RAD), c * Math.cos(lo * RAD), rast(la * 7 + lo)]; });
    const cf = Math.cos(24 * RAD), sf = Math.sin(24 * RAD);
    return (x, W, H, t) => {
      const dar = W < 700, R = dar ? W * 0.95 : Math.max(W * 0.4, H * 1.1), cx = W * (dar ? 0.5 : 0.76), cy = dar ? H - R * 0.12 + R * 0.5 : H * 0.42 + R, a = (20 + t * 3.2) * RAD, ca = Math.cos(a), sa = Math.sin(a);
      const g = x.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.12); g.addColorStop(0, "rgb(31 92 255 / 0)"); g.addColorStop(0.52, "rgb(48 108 255 / .3)"); g.addColorStop(1, "rgb(31 92 255 / 0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = "#091531"; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.strokeStyle = "rgb(120 165 255 / .5)"; x.lineWidth = 1.3; x.stroke();
      const b = dar ? 1.6 : 2;
      for (const v of l) {
        const vx = v[0] * ca - v[2] * sa, vz = v[0] * sa + v[2] * ca, z = v[1] * sf + vz * cf; if (z < 0.02) continue;
        const px = cx + vx * R, py = cy - (v[1] * cf - vz * sf) * R; if (py > H || px < 0 || px > W) continue;
        const isik = v[3] > 0.975 ? 0.5 + 0.5 * Math.sin(t * 1.6 + v[3] * 900) : 0;
        x.globalAlpha = isik ? 0.35 + 0.65 * isik : 0.3 + 0.35 * (1 - z); x.fillStyle = isik ? "#dfe9ff" : "#5b84dc"; x.fillRect(px, py, isik ? b + 0.8 : b, isik ? b + 0.8 : b);
      }
      x.globalAlpha = 1;
    };
  }
  if (s === "harita") {
    const l = karalar().filter(([la, lo]) => la < 74 && la > -50 && lo > -128 && lo < 155);
    return (x, W, H, t) => {
      const g = Math.max(W * 0.62, H * 2.1), h = g * 0.44, x0 = W - g + g * 0.03, y0 = (H - h) / 2, yer = (la: number, lo: number): [number, number] => [x0 + ((lo + 128) / 283) * g, y0 + ((74 - la) / 124) * h];
      x.fillStyle = "#3a5597"; for (const [la, lo] of l) { const [a, b] = yer(la, lo); if (a > 0) x.fillRect(a, b, 1.9, 1.9); }
      const [ax, ay] = yer(39.9, 32.9); SEHIR.forEach(([la, lo], i) => { const [a, b] = yer(la, lo); yay(x, ax, ay, a, b, t, i); }); merkez(x, ax, ay, t);
    };
  }
  if (s === "radar") return (x, W, H, t) => {
    const cx = W * 0.8, cy = H * 0.56, R = Math.max(H * 0.95, W * 0.34), a0 = (t * 0.55) % (Math.PI * 2);
    x.strokeStyle = "rgb(120 165 255 / .17)"; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.arc(cx, cy, (R * i) / 4, 0, 7); x.stroke(); }
    const n = 2600;
    for (let i = 1; i < n; i++) {
      const r = R * Math.sqrt(i / n), a = (i * ALTIN * RAD) % (Math.PI * 2), px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); if (py < 0 || py > H || px < 0 || px > W) continue;
      const fark = (a0 - a + Math.PI * 4) % (Math.PI * 2), iz = Math.max(0, 1 - fark / 1.5), bulgu = i % 97 === 11;
      x.globalAlpha = bulgu ? 0.35 + 0.65 * Math.max(0, 1 - fark / 4) : 0.34 + 0.66 * iz; x.fillStyle = bulgu ? "#ff6b54" : iz > 0.3 ? "#9dbdff" : "#4a68b3";
      if (bulgu) { x.beginPath(); x.arc(px, py, 3 + 2 * iz, 0, 7); x.fill(); } else x.fillRect(px - 1, py - 1, 2, 2);
    }
    x.globalAlpha = 1; const g = x.createLinearGradient(cx, cy, cx + R * Math.cos(a0), cy + R * Math.sin(a0)); g.addColorStop(0, "rgb(143 177 255 / .9)"); g.addColorStop(1, "rgb(143 177 255 / 0)");
    x.strokeStyle = g; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + R * Math.cos(a0), cy + R * Math.sin(a0)); x.stroke();
  };
  if (s === "yol") return (x, W, H, t) => {
    /* Sağa doğru yükselen aşamalar: geçilenler dolu, sıradaki yanıp söner */
    const yer = (u: number): [number, number] => [W * (0.6 + 0.4 * u), H * (0.82 - 0.62 * u + 0.13 * Math.sin(u * 9))], n = 240, on = (t / 7) % 1.15;
    for (let i = 0; i < n * 5; i++) { const u = (i % n) / n, [a, b] = yer(u), k = Math.floor(i / n) - 2, sac = rast(i) - 0.5, y = b + k * 15 + sac * 10, iz = Math.max(0, 1 - Math.abs(on - u) * 7); x.globalAlpha = (k ? 0.22 : 0.6) + 0.5 * iz; x.fillStyle = iz > 0.25 ? "#a9c3ff" : "#4467b8"; x.fillRect(a, k ? y : b, k ? 1.8 : 2.4, k ? 1.8 : 2.4); }
    x.globalAlpha = 1;
    [0.14, 0.38, 0.62, 0.86].forEach((u, i) => { const [a, b] = yer(u); if (i === 1) return merkez(x, a, b, t); x.fillStyle = i ? "#0c1730" : "#6f9bff"; x.strokeStyle = "#6f9bff"; x.lineWidth = 2; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); x.stroke(); });
  };
  const bit = Uint8Array.from(atob(TR), (c) => c.charCodeAt(0)), l: [number, number][] = []; for (let i = 0; i < TR_SUTUN * TR_SATIR; i++) if (bit[i >> 3] & (1 << (i & 7))) l.push([42.3 - ((Math.floor(i / TR_SUTUN) + 0.5) * 6.6) / TR_SATIR, 25.8 + (((i % TR_SUTUN) + 0.5) * 19.2) / TR_SUTUN]);
  return (x, W, H, t) => {
    const oran = (19.2 * Math.cos(39 * RAD)) / 6.6, h = Math.min(H * 0.84, (W * 0.32) / oran), g = h * oran, x0 = W * 0.99 - g, y0 = (H - h) / 2, yer = (la: number, lo: number): [number, number] => [x0 + ((lo - 25.8) / 19.2) * g, y0 + ((42.3 - la) / 6.6) * h], [ax, ay] = yer(39.9, 32.9);
    const b = Math.max(1.6, (g / TR_SUTUN) * 0.5);
    for (const [la, lo] of l) { const [a, c] = yer(la, lo), d = Math.hypot(a - ax, c - ay) / g, dalga = Math.max(0, 1 - Math.abs(((t / 4.5) % 1) * 0.75 - d) * 14); x.globalAlpha = 0.5 + 0.5 * dalga; x.fillStyle = dalga > 0.15 ? "#a9c3ff" : "#4467b8"; x.fillRect(a, c, b, b); }
    x.globalAlpha = 1; IL.forEach(([la, lo], i) => { const [a, c] = yer(la, lo); yay(x, ax, ay, a, c, t, i); }); merkez(x, ax, ay, t);
  };
}

export default function MenuZemin({ sahne }: { sahne: Sahne }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = r.current!, x = cv.getContext("2d")!, sakin = matchMedia("(prefers-reduced-motion: reduce)").matches, ciz = hazirla(sahne);
    let W = 0, H = 0, kare = 0, son = 0;
    const cal = (ms: number) => { if (W && ms - son > 30) { son = ms; x.clearRect(0, 0, W, H); ciz(x, W, H, ms / 1000); } kare = sakin ? 0 : requestAnimationFrame(cal); };
    const ro = new ResizeObserver(() => { const D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); son = 0; if (sakin) cal(4000); });
    ro.observe(cv); if (!sakin) kare = requestAnimationFrame(cal);
    return () => { ro.disconnect(); cancelAnimationFrame(kare); };
  }, [sahne]);
  return <canvas ref={r} className="menu-zemin" data-sahne={sahne} aria-hidden="true" />;
}
