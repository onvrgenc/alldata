"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { gorusme } from "@/lib/hizmetler";
import { useGorunce } from "./Gorunce";

type N = "saldirgan" | "web" | "pc" | "kimlik" | "dosya" | "hedef" | "yazici" | "sube";
const AD: Record<N, string> = { saldirgan: "Saldırgan", web: "Web sitesi", pc: "Personel PC", kimlik: "Kimlik sunucusu", dosya: "Dosya sunucusu", hedef: "Kurum verisi", yazici: "Yazıcı", sube: "Şube" };
/* Geniş ve dar ekran için iki yerleşim. */
const GENIS: Record<N, [number, number]> = { saldirgan: [80, 190], web: [300, 80], pc: [300, 300], kimlik: [540, 190], dosya: [770, 80], hedef: [920, 250], yazici: [540, 340], sube: [745, 335] };
const DAR: Record<N, [number, number]> = { saldirgan: [210, 34], web: [92, 150], pc: [322, 150], kimlik: [210, 278], dosya: [100, 400], hedef: [300, 510], yazici: [345, 370], sube: [92, 530] };
const BAG: [N, N][] = [["web", "kimlik"], ["pc", "kimlik"], ["kimlik", "dosya"], ["dosya", "hedef"], ["kimlik", "yazici"], ["kimlik", "sube"]];

const ADIM: { ad: string; yol: [N, N][]; ele: N[]; saldiri: string; savunma: string; urun: [string, string] }[] = [
  { ad: "Keşif", yol: [["saldirgan", "web"], ["saldirgan", "pc"]], ele: [], saldiri: "Dışarıya açık servisler, çalışan adları ve kullanılan yazılımlar sessizce toplanır.", savunma: "Açık servisler önceden bulunup kapatıldığı için saldırganın elinde işe yarar bilgi kalmaz.", urun: ["AD Scanner", "ad-scanner"] },
  { ad: "İlk giriş", yol: [["saldirgan", "pc"]], ele: ["pc"], saldiri: "Çalınmış bir parola ile bir personelin hesabına girilir. Artık içerideyiz.", savunma: "Doğru parola tek başına yetmez. İkinci adım istenir ve bağlantı reddedilir.", urun: ["AD VPN", "ad-vpn"] },
  { ad: "Yetki yükseltme", yol: [["pc", "kimlik"]], ele: ["pc", "kimlik"], saldiri: "Sıradan bir hesaptan yönetici yetkisine çıkan yol aranır.", savunma: "Personel bilgisayarının kimlik sunucusunun yönetim servislerine erişimi kuralla kapalıdır.", urun: ["AD Firewall", "ad-firewall"] },
  { ad: "Yayılma", yol: [["kimlik", "dosya"]], ele: ["pc", "kimlik", "dosya"], saldiri: "Alınan yetkiyle diğer sunuculara geçilir. Çoğu kurumda bu adım fark edilmez.", savunma: "Olağan dışı bağlantı yapan cihaz tanınır ve ayrı ağa alınır.", urun: ["AD NAC", "ad-nac"] },
  { ad: "Hedef", yol: [["dosya", "hedef"]], ele: ["pc", "kimlik", "dosya", "hedef"], saldiri: "Kurum verisine ulaşıldığı kanıtlanır. Veri alınmaz, yalnızca erişimin mümkün olduğu gösterilir.", savunma: "Toplu dosya erişimi tek olayda birleşir, ekip veri çıkmadan haberdar olur.", urun: ["AD SIEM", "ad-siem"] },
];

function Harita({ k, w, h, s, mavi, c }: { k: Record<N, [number, number]>; w: number; h: number; s: number; mavi: boolean; c: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={c} role="img" aria-label={`Örnek kurum ağında ${ADIM[s].ad.toLocaleLowerCase("tr")} adımı. ${mavi ? `Saldırı ${ADIM[s].urun[0]} tarafından durduruluyor.` : ADIM[s].saldiri}`}>
      {BAG.map(([a, b]) => <line key={a + b} x1={k[a][0]} y1={k[a][1]} x2={k[b][0]} y2={k[b][1]} className="sy-bag" />)}
      {ADIM.map((a, i) => (mavi ? i === s : i <= s) && a.yol.map(([x, y]) => {
        const [x1, y1] = k[x], [bx, by] = k[y], o = mavi ? 0.5 : 1, x2 = x1 + (bx - x1) * o, y2 = y1 + (by - y1) * o;
        return <line key={`${mavi}${i}${x}${y}`} x1={x1} y1={y1} x2={x2} y2={y2} pathLength="1" className={`sy-yol${i === s ? " simdi" : ""}${i === 0 && !mavi ? " ince" : ""}`} />;
      }))}
      {(Object.keys(k) as N[]).map((n) => {
        const [x, y] = k[n], ele = !mavi && ADIM[s].ele.includes(n);
        return <g key={n} className={`sy-n ${n}${ele ? " ele" : ""}`}><rect x={x - 72} y={y - 21} width="144" height="42" rx="7" /><text x={x} y={y + 5.5} textAnchor="middle">{AD[n]}</text></g>;
      })}
      {mavi && ADIM[s].yol.map(([x, y]) => { const cx = (k[x][0] + k[y][0]) / 2, cy = (k[x][1] + k[y][1]) / 2; return <g key={`k${s}${y}`} className="sy-kalkan" style={{ transformOrigin: `${cx}px ${cy}px` }}><path d={`M${cx} ${cy - 21}l17 7v12c0 11-7 18-17 23-10-5-17-12-17-23v-12z`} /><path d={`m${cx - 7} ${cy}l5 5 9-10`} className="tik" /></g>; })}
    </svg>
  );
}

export default function SaldiriYolu() {
  const [ref, oyna] = useGorunce<HTMLDivElement>(0.35);
  const [mavi, setMavi] = useState(false);
  const [s, setS] = useState(0);
  const [elle, setElle] = useState(false);
  useEffect(() => {
    if (!oyna || elle) return;
    const z = setInterval(() => setS((x) => (x + 1) % 5), 3800);
    return () => clearInterval(z);
  }, [oyna, elle, mavi]);
  const sec = (m: boolean) => { setMavi(m); setS(0); setElle(false); };
  const a = ADIM[s];
  return (
    <section className="taraf" data-taraf={mavi ? "mavi" : "kirmizi"}><div className="kap">
      <div className="tr-bas">
        <div>
          <div className="tr-sec" role="group" aria-label="Taraf seçin"><button type="button" aria-pressed={!mavi} onClick={() => sec(false)}>Red Team</button><button type="button" aria-pressed={mavi} onClick={() => sec(true)}>Blue Team</button></div>
          <h1>{mavi ? "Aynı saldırı, bu kez karşısında AllData var" : "Saldırgan denemeden önce biz deneyelim"}</h1>
        </div>
        <div>
          <p>{mavi ? "Red Team'in kullandığı her yol, savunma tarafında bir ürüne karşılık gelir. Saldırının nerede duracağını görün." : "Red Team, kurumunuza izinli olarak saldıran ekiptir. Açığı bulur, nereye varabileceğini kanıtlar, kapatmanıza yardım eder."}</p>
          <div className="tr-dugme">{mavi ? <Link className="dugme" href="/urunler">Ürünleri inceleyin</Link> : <a className="dugme" href={gorusme()}>Ön görüşme isteyin</a>}</div>
          <p className="tr-durum">{mavi ? "Ürünler geliştirme aşamasında." : "Hizmet hazırlanıyor. Ön görüşme alıyoruz."}</p>
        </div>
      </div>
      <div className="sy" ref={ref} data-oyna={oyna || undefined}>
        <p className="sy-ust"><strong>{mavi ? "Savunma görünümü" : "Saldırı görünümü"}</strong><em>Örnek ağ</em></p>
        <Harita k={GENIS} w={1000} h={380} s={s} mavi={mavi} c="genis-h" />
        <Harita k={DAR} w={420} h={565} s={s} mavi={mavi} c="dar-h" />
        <div className="sy-adim" role="group" aria-label="Saldırı adımları">{ADIM.map((x, i) => <button key={x.ad} type="button" aria-current={i === s ? "step" : undefined} data-gecti={i <= s || undefined} onClick={() => { setS(i); setElle(true); }}><i /><span>{x.ad}</span></button>)}</div>
        <div className="sy-metin" key={`${mavi}${s}`}><h2>{a.ad}</h2><p>{mavi ? a.savunma : a.saldiri}</p>{mavi && <Link href={`/urunler/${a.urun[1]}`}>{a.urun[0]}</Link>}</div>
      </div>
    </div></section>
  );
}
