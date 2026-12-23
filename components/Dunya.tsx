"use client";

import { useEffect, useRef } from "react";
import { KARA, N, TN, TURKIYE } from "@/lib/dunya-verisi";

type V = [number, number, number];
const RAD = Math.PI / 180;
const ALTIN = 137.50776405 * RAD;
const nokta = (i: number, n: number): V => {
  const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * ALTIN;
  return [r * Math.sin(a), y, r * Math.cos(a)];
};
const yer = (lon: number, lat: number): V => {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
};
const rast = (n: number) => { const s = Math.sin(n * 91.7 + 11.3) * 43758.5453; return s - Math.floor(s); };

const ANKARA = yer(32.9, 39.9);
const SURE = 4.2;
const T2 = Math.PI * 2;

function yay(a: V, b: V, t: number): V {
  const d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const s = Math.sin(d), p = Math.sin((1 - t) * d) / s, q = Math.sin(t * d) / s;
  const h = 1 + Math.sin(Math.PI * t) * Math.min(0.3, d * 0.2);
  return [(a[0] * p + b[0] * q) * h, (a[1] * p + b[1] * q) * h, (a[2] * p + b[2] * q) * h];
}

/* Küre ilk ekranı doldurur; Türkiye yazıların dışında kalan boşluğa denk gelir. */
function yerlesim(w: number, h: number) {
  const dar = w < 860;
  const R = dar ? Math.max(w * 0.72, h * 0.34) : Math.max(h * 0.62, w * 0.3);
  return { R, cx: dar ? w * 0.52 : w * 0.7, cy: (dar ? h * 0.6 : h * 0.46) + R * 0.22, salinim: dar ? 16 : 26 };
}
const yumusak = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const sinir = (u: number) => Math.min(1, Math.max(0, u));

/* Açılış süreleri (sn): dünya büyük halde oluşur, sonra küçülüp yerine oturur. Yazılar en son gelir. */
const OLUS = 2, GECIS = 1.7, YAZI = 1.4;

/* Noktalardan 3 boyutlu dünya. Çizgiler temsilîdir, gerçek trafik göstermez. */
export default function Dunya() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!, x = cv.getContext("2d")!;
    const bit = Uint8Array.from(atob(KARA), (c) => c.charCodeAt(0));
    const kara: V[] = [];
    for (let i = 0; i < N; i++) if (bit[i >> 3] & (1 << (i & 7))) kara.push(nokta(i, N));
    const uzaklik = kara.map((v) => Math.acos(Math.max(-1, Math.min(1, v[0] * ANKARA[0] + v[1] * ANKARA[1] + v[2] * ANKARA[2]))) / Math.PI);
    const kok = document.documentElement;
    let acilis = kok.dataset.acilis === "1", ilk = -1;
    const tr = TURKIYE.map((i) => nokta(i, TN));
    let W = 0, H = 0, D = 1, kare = 0, gorunur = true, son = 0;

    const boyut = () => {
      const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (d === D && w === W && h === H) return false;
      D = d; W = w; H = h; cv.width = W * D; cv.height = H * D;
      return true;
    };

    const ciz = (ms: number) => {
      son = ms;
      if (ilk < 0) ilk = ms;
      const gecen = (ms - ilk) / 1000;
      if (acilis && (!kok.dataset.acilis || gecen >= OLUS + GECIS + YAZI)) {
        acilis = false; delete kok.dataset.acilis; boyut();
        try { sessionStorage.setItem("acilis", "1"); } catch {}
      }
      /* 3: dünya yerinde, yazılar gelirken tuval sabit kalır; yer değişimi her şey görünür olduktan sonra yapılır. */
      const asama = gecen >= OLUS + GECIS ? "3" : gecen >= OLUS ? "2" : "1";
      if (acilis && kok.dataset.acilis !== asama) kok.dataset.acilis = asama;
      const e = acilis ? yumusak(sinir((gecen - OLUS) / GECIS)) : 1;
      const acil = acilis ? 0.04 + 0.96 * sinir(gecen / (OLUS * 0.9)) ** 0.9 : 1;
      const t = ms / 1000;
      const kutu = acilis ? cv.parentElement!.getBoundingClientRect() : { left: 0, top: 0, width: W, height: H };
      const y = yerlesim(kutu.width, kutu.height), R0 = y.R * 1.9;
      /* Büyük başlar, küçülerek yerine oturur. Oran üstel ki hız gözle eşit algılansın. */
      const R = R0 * (y.R / R0) ** e, o = (R0 - R) / (R0 - y.R || 1);
      const cx = W / 2 + (kutu.left + y.cx - W / 2) * o, by = H * 0.44 + R0 * 0.22, cy = by + (kutu.top + y.cy - by) * o;
      const lon = (33 + Math.sin(t * 0.16) * y.salinim - (acilis ? 48 * (1 - sinir(gecen / (OLUS + GECIS))) ** 2 : 0)) * RAD, lat = 27 * RAD;
      const cl = Math.cos(lon), sl = Math.sin(lon), cf = Math.cos(lat), sf = Math.sin(lat);
      const don = (v: V): V => {
        const a = v[0] * cl - v[2] * sl, c = v[0] * sl + v[2] * cl;
        return [cx + a * R, cy - (v[1] * cf - c * sf) * R, v[1] * sf + c * cf];
      };
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      if (acilis) { x.fillStyle = "#060d1f"; x.fillRect(0, 0, W, H); }

      const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "#14347a"); g.addColorStop(1, "#081330");
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
      x.strokeStyle = "rgba(110,160,255,.55)"; x.lineWidth = 1.5; x.stroke();
      const h = x.createRadialGradient(cx, cy, R, cx, cy, R * 1.22);
      h.addColorStop(0, "rgba(64,112,255,.26)"); h.addColorStop(1, "rgba(64,112,255,0)");
      x.fillStyle = h; x.beginPath(); x.arc(cx, cy, R * 1.22, 0, T2); x.moveTo(cx + R, cy); x.arc(cx, cy, R, 0, T2); x.fill("evenodd");

      const b = Math.max(1.5, Math.min(R / 205, 4.2));
      x.fillStyle = "#a9c3ff";
      for (let k = 0; k < 4; k++) {
        x.globalAlpha = 0.25 + k * 0.25; x.beginPath();
        for (let i = 0; i < kara.length; i++) {
          if (uzaklik[i] > acil) continue;
          const p = don(kara[i]);
          if (p[2] <= 0.02 || Math.min(3, (p[2] * 4) | 0) !== k) continue;
          const s = b * (0.5 + p[2] * 0.6); x.rect(p[0] - s / 2, p[1] - s / 2, s, s);
        }
        x.fill();
      }
      x.globalAlpha = 1; x.fillStyle = "#fff"; x.beginPath();
      for (const v of tr) { const p = don(v); if (p[2] > 0) x.rect(p[0] - b * 0.42, p[1] - b * 0.42, b * 0.84, b * 0.84); }
      x.fill();

      const A = don(ANKARA);
      x.globalAlpha = e;
      for (let i = 0; i < 11; i++) {
        const f = t / SURE + i / 11 + rast(i) * 0.4, tur = Math.floor(f), u = f - tur;
        const kaynak = kara[Math.floor(rast(i * 7 + tur * 13) * kara.length)];
        const uzak = Math.acos(kaynak[0] * ANKARA[0] + kaynak[1] * ANKARA[1] + kaynak[2] * ANKARA[2]);
        if (uzak < 0.42 || uzak > 2.3) continue;
        const kotu = i % 3 === 0, son = kotu ? 1 - 0.22 / uzak : 1, uc = Math.min(son, u * 1.45);
        const sol = Math.min(1, Math.max(0, (1 - u) / 0.25)), renk = kotu ? "255,92,70" : "72,200,255";
        x.lineWidth = Math.max(1.3, R / 200); x.lineCap = "round";
        for (let j = 0; j < 26; j++) {
          const q0 = (uc * j) / 26, p0 = don(yay(kaynak, ANKARA, q0)), p1 = don(yay(kaynak, ANKARA, (uc * (j + 1)) / 26));
          const arka = p1[2] < 0 && Math.hypot(p1[0] - cx, p1[1] - cy) < R;
          if (arka) continue;
          x.strokeStyle = `rgba(${renk},${(0.12 + 0.85 * (j / 26) ** 1.5) * sol})`;
          x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke();
        }
        const p = don(yay(kaynak, ANKARA, uc));
        if (p[2] > 0 || Math.hypot(p[0] - cx, p[1] - cy) > R) {
          x.fillStyle = `rgba(${renk},${sol})`; x.beginPath(); x.arc(p[0], p[1], R / 95, 0, 7); x.fill();
          if (uc === son) {
            const e = Math.min(1, (u - son / 1.45) / 0.22);
            x.strokeStyle = `rgba(${renk},${(1 - e) * 0.9})`; x.beginPath(); x.arc(p[0], p[1], R / 95 + e * R * 0.07, 0, 7); x.stroke();
          }
        }
      }
      /* Türkiye çevresindeki koruma halkası */
      const n = 0.5 + 0.5 * Math.sin(t * 2.2);
      x.strokeStyle = `rgba(255,255,255,${0.5 + n * 0.4})`; x.lineWidth = Math.max(1.5, R / 170);
      if (A[2] > 0) { x.beginPath(); x.ellipse(A[0], A[1], R * 0.215, R * 0.2, 0, 0, 7); x.stroke(); }
      x.globalAlpha = 1;
    };

    const dongu = (ms: number) => { if (gorunur) { ciz(ms); kare = requestAnimationFrame(dongu); } };
    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ro = new ResizeObserver(() => { if (boyut()) ciz(sakin ? 2600 : son); });
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(kare); gorunur = e.isIntersecting;
      if (gorunur && !sakin) kare = requestAnimationFrame(dongu);
    });
    boyut(); ro.observe(cv); io.observe(cv); if (sakin) ciz(2600);
    return () => { cancelAnimationFrame(kare); ro.disconnect(); io.disconnect(); };
  }, []);

  return <canvas ref={ref} className="dunya" aria-hidden="true" />;
}
