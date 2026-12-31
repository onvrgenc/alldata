import { A } from "./a.ts";
import { B } from "./b.ts";
import { EK1, type Ek } from "./ek1.ts";
import { DERIN } from "./derin.ts";
import { EK2 } from "./ek2.ts";
import type { KonuKod, Madde } from "./tur.ts";
export type { KonuKod, Madde } from "./tur.ts";

export const KONULAR: { kod: KonuKod; ad: string; ikon: string; metin: string }[] = [
  { kod: "temel", ad: "Temel kavramlar", ikon: "egitim", metin: "Konuşulan dili anlamak için ilk okunacak maddeler." },
  { kod: "saldiri", ad: "Saldırı türleri", ikon: "hedef", metin: "Saldırganların kullandığı yöntemler ve belirtileri." },
  { kod: "zararli", ad: "Zararlı yazılımlar", ikon: "tuzak", metin: "Türleri, bulaşma yolları ve korunma." },
  { kod: "web", ad: "Web ve uygulama", ikon: "waf", metin: "Sitelerde ve API'lerde görülen açıklar." },
  { kod: "ag", ad: "Ağ güvenliği", ikon: "switch", metin: "Kurum ağını kuran ve koruyan yapılar." },
  { kod: "kimlik", ad: "Kimlik ve erişim", ikon: "kullanici", metin: "Kimin neye ulaşacağını belirleyen yöntemler." },
  { kod: "sifreleme", ad: "Şifreleme", ikon: "vpn", metin: "Verinin gizliliğini ve doğruluğunu sağlayan yöntemler." },
  { kod: "izleme", ad: "İzleme ve müdahale", ikon: "siem", metin: "Olayı görmek, durdurmak ve toparlanmak." },
  { kod: "test", ad: "Test ve Red Team", ikon: "test", metin: "Savunmayı saldırgandan önce sınamak." },
  { kod: "mevzuat", ad: "Mevzuat ve standartlar", ikon: "rapor", metin: "Türkiye'deki düzenlemeler ve uluslararası standartlar." },
  { kod: "olay", ad: "Tarihten olaylar", ikon: "olay", metin: "Dünyayı etkileyen saldırılar ve bıraktıkları dersler." },
];
export const MADDELER: Madde[] = [...A, ...B].sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
const HARITA = new Map(MADDELER.map((x) => [x.slug, x]));
export const madde = (slug: string) => HARITA.get(slug);
export { DERIN };
export const ek = (slug: string): Ek => EK1[slug] ?? EK2[slug];
export const konu = (kod: string) => KONULAR.find((k) => k.kod === kod);
export const konuMaddeleri = (kod: string) => MADDELER.filter((x) => x.konu === kod);

export const YOLLAR: { ad: string; metin: string; l: string[] }[] = [
  { ad: "Yeni başlayanlar için", metin: "Teknik bilgi gerektirmez.", l: ["siber-guvenlik", "oltalama", "cok-adimli-dogrulama", "parola-yoneticisi", "fidye-yazilimi", "yedekleme"] },
  { ad: "Kurum yöneticileri için", metin: "Karar verirken gereken kavramlar.", l: ["risk", "siber-guvenlik-kanunu", "kvkk", "veri-ihlali", "is-surekliligi", "olay-mudahale"] },
  { ad: "Teknik ekipler için", metin: "Savunmayı kurarken izlenecek sıra.", l: ["saldiri-yuzeyi", "sifir-guven", "ag-bolumleme", "yama-yonetimi", "siem", "mitre-attack"] },
];

export type Dugum = { slug: string; ad: string; konu: KonuKod; x: number; y: number; r: number };
/* Maddelerin bağlantı ağı. Yerleşim derleme sırasında bir kez hesaplanır, her seferinde aynıdır. 0-1000 x 0-760 alanına oturur. */
export function ag(): { dugum: Dugum[]; bag: [number, number][] } {
  const sira = new Map(MADDELER.map((x, i) => [x.slug, i])), bag: [number, number][] = [], gor = new Set<string>();
  MADDELER.forEach((x, i) => x.ilgili.forEach((s) => { const j = sira.get(s)!, a = Math.min(i, j), b = Math.max(i, j), k = `${a}-${b}`; if (!gor.has(k)) { gor.add(k); bag.push([a, b]); } }));
  const der = MADDELER.map(() => 0); bag.forEach(([a, b]) => { der[a]++; der[b]++; });
  const p = MADDELER.map((x, i) => { const k = (KONULAR.findIndex((z) => z.kod === x.konu) / KONULAR.length) * Math.PI * 2, s = Math.sin(i * 12.9898) * 43758.5453, r = s - Math.floor(s); return { x: Math.cos(k) * 300 + r * 90, y: Math.sin(k) * 230 + (1 - r) * 90 }; });
  for (let t = 0; t < 320; t++) {
    const h = 1 - t / 320, f = p.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, d2 = dx * dx + dy * dy + 40, k = 5200 / d2; f[i].x += dx * k * 0.05; f[i].y += dy * k * 0.05; f[j].x -= dx * k * 0.05; f[j].y -= dy * k * 0.05; }
    for (const [a, b] of bag) { const dx = p[b].x - p[a].x, dy = p[b].y - p[a].y, d = Math.hypot(dx, dy) || 1, k = ((d - 62) / d) * 0.06; f[a].x += dx * k; f[a].y += dy * k; f[b].x -= dx * k; f[b].y -= dy * k; }
    p.forEach((q, i) => { q.x += Math.max(-14, Math.min(14, f[i].x - q.x * 0.006)) * (0.25 + h); q.y += Math.max(-14, Math.min(14, f[i].y - q.y * 0.012)) * (0.25 + h); });
  }
  const xs = p.map((q) => q.x), ys = p.map((q) => q.y), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { bag, dugum: MADDELER.map((x, i) => ({ slug: x.slug, ad: x.ad, konu: x.konu, x: Math.round(30 + ((p[i].x - x0) / (x1 - x0)) * 940), y: Math.round(40 + ((p[i].y - y0) / (y1 - y0)) * 680), r: Math.round((4 + Math.sqrt(der[i]) * 2.6) * 10) / 10 })) };
}
