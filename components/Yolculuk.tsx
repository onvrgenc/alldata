"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FAZ, URUNLER } from "@/lib/urunler";
import { useGorunce } from "./Gorunce";
import { C, iz, kare, Kutu } from "./Mimari";

/* Kaydırdıkça taslaktan gerçeğe dönen kurum ağı. Aşama metinleri burada. */
const ASAMA: { ad: string; metin: string; is: string[] }[] = [
  { ad: "Tasarım", metin: "Sistemin tamamı önce çizilir. Hangi ürün nerede duracak, panelde ne görünecek, hepsi bu aşamada netleşir.",
    is: ["Site ve ürün sayfaları", "Panel ekranlarının tasarımı", "Cihazların prototip çizimleri"] },
  { ad: "Zafiyet taraması", metin: "Korumaya nereden başlanacağını bilmek için önce açıkları görmek gerekir. Bu yüzden ilk ürün tarayıcı.",
    is: ["Alan adı, sunucu ve servis envanteri", "Sahiplik doğrulaması yapılmadan tarama yok", "Önem sırasına konmuş, Türkçe bulgular"] },
  { ad: "Web güvenliği ve merkezi yönetim", metin: "İnternetten gelen istekler süzülür. Kayıtlar tek merkezde birleşir ve sonraki ürünler de bu merkeze bağlanır.",
    is: ["Saldırı isteği uygulamaya ulaşmadan durur", "Ani istek yığılması ayıklanır", "Dağınık uyarılar tek olayda toplanır"] },
  { ad: "Ağ güvenliği", metin: "Koruma web sitesinden kurumun kapısına taşınır. Şubeler ve uzaktan çalışanlar aynı kurallarla bağlanır.",
    is: ["Kullanıcıya ve uygulamaya göre erişim kuralı", "İki adımlı uzaktan erişim", "Hat kesilince yedek hatta geçen şubeler"] },
  { ad: "Ağ altyapısı", metin: "Son halka binanın içi. Kablolu ve kablosuz ağ da sisteme katılır, tanınmayan cihaz ayrı tutulur.",
    is: ["Port port izlenen kablolu ağ", "Personelden ayrılmış misafir ağı", "Tanınmayan cihaz için ayrı bölüm"] },
];

/* Her parça iki kez çizilir: altta kesik çizgili taslak, üstte aşaması gelince yerine oturan gerçek hâli. */
function Parca({ faz, simdi, gec = 0, taslak = true, children }: { faz: number; simdi: number; gec?: number; taslak?: boolean; children: React.ReactNode }) {
  return (
    <>
      {taslak && <g className="y-taslak">{children}</g>}
      <g className={`y-dolu${simdi >= faz ? " var" : ""}${simdi === faz ? " yeni" : ""}`} style={{ transitionDelay: simdi >= faz ? `${gec}ms` : "0ms" }}>{children}</g>
    </>
  );
}
const n = (x: number, y: number, z = 0) => ({ cx: (x - y) * C, cy: (x + y) / 2 - z });
const Hat = ({ yol, c = "", g = 0 }: { yol: number[][]; c?: string; g?: number }) => {
  const p = yol.map(([x, y, z = 0]) => iz(x, y, z)).join(" ");
  return <g className={`y-hat ${c}`}><polyline points={p} className="y-kablo" /><polyline points={p} className="y-akis" style={{ animationDelay: `${g}s` }} /></g>;
};
const Etiket = ({ x, y, z, faz, simdi, ad }: { x: number; y: number; z: number; faz: number; simdi: number; ad: string }) => {
  const { cx, cy } = n(x, y, z), w = ad.length * 10.4 + 26;
  return <g className={`y-etiket${simdi === faz ? " var" : ""}`}><line x1={cx} y1={cy} x2={cx} y2={cy - 26} /><rect x={cx - w / 2} y={cy - 56} width={w} height="31" rx="6" /><text x={cx} y={cy - 34.5} textAnchor="middle">{ad}</text></g>;
};

const RAF = [-175, -118, -61], MASA = [-150, -90, -30, 30, 90];

function Sahne({ s }: { s: number }) {
  return (
    <svg viewBox="-500 -350 960 680" role="img" aria-label={`Kurum ağının ${ASAMA[s].ad.toLocaleLowerCase("tr")} aşamasındaki hâli. Tamamlanan parçalar dolu, bekleyenler taslak çizgiyle gösteriliyor.`}>
      <polygon className="y-zemin" points={kare(-215, -215, 230, 215)} />
      {[-150, -85, -20, 45, 110, 175].map((k) => <g key={k} className="y-izgara"><polyline points={`${iz(k, -215)} ${iz(k, 215)}`} /><polyline points={`${iz(-215, k)} ${iz(230, k)}`} /></g>)}

      {/* internetten gelen trafik */}
      <Hat yol={[[-430, -60], [-30, -60]]} />
      <Hat yol={[[-430, -20], [-215, -20], [-90, -20], [-30, -95]]} g={-0.9} />
      <g className={s < 2 ? "y-kotu var" : "y-kotu"}><Hat c="kir" yol={[[-430, -140], [-30, -140]]} g={-0.4} /></g>
      <g className={s >= 2 ? "y-kotu var" : "y-kotu"}><Hat c="kir" yol={[[-430, -140], [-208, -140]]} g={-0.4} /><circle {...n(-208, -140, 6)} r="9" className="y-carp" /></g>

      {/* web güvenliği: ön kalkan */}
      <Parca faz={2} simdi={s}><polygon className="y-kalkan" points={[iz(-205, -200), iz(-205, 90), iz(-205, 90, 120), iz(-205, -200, 120)].join(" ")} />{[-128, -55, 18].map((y) => <polyline key={y} className="y-kalkan-c" points={`${iz(-205, y)} ${iz(-205, y, 120)}`} />)}</Parca>

      {/* ağ güvenliği: kapı, şubeler, uzaktan çalışan */}
      <Parca faz={3} simdi={s} gec={380} taslak={false}>
        <Hat yol={[[-110, 310], [-110, 75]]} /><Hat yol={[[-320, 150], [-110, 150], [-110, 75]]} g={-0.6} /><Hat yol={[[315, 185], [-110, 185], [-110, 75]]} g={-1.1} />
      </Parca>
      <Parca faz={3} simdi={s}><Kutu x={-132} y={-80} w={42} d={155} h={40} /></Parca>

      {/* sunucular her zaman var; ilk ürünle birlikte tanınır hâle gelir */}
      {RAF.map((y, i) => <Parca key={y} faz={1} simdi={s} gec={i * 110}><Kutu x={-30} y={y} w={64} d={42} h={96} />{[24, 44, 64, 84].map((z) => <polyline key={z} className="y-raf" points={`${iz(-24, y + 42, z)} ${iz(28, y + 42, z)}`} />)}</Parca>)}
      {[[0, 30], [1, 58], [2, 78]].map(([i, z]) => <circle key={i} {...n(6, RAF[i] + 42, z)} r="6.5" className={`y-bulgu${s >= 1 ? " var" : ""}${s >= 2 ? " tamam" : ""}`} style={{ transitionDelay: s === 1 ? `${700 + i * 450}ms` : "0ms" }} />)}
      <g className={s === 1 ? "y-tarama var" : "y-tarama"}><polygon points={[iz(-60, -190), iz(-60, 0), iz(-60, 0, 125), iz(-60, -190, 125)].join(" ")} /></g>

      {/* merkez */}
      <Parca faz={2} simdi={s} gec={220}><Kutu x={-30} y={58} w={64} d={74} h={66} /><polygon className="y-ekran" points={[iz(-22, 132, 56), iz(26, 132, 56), iz(26, 132, 18), iz(-22, 132, 18)].join(" ")} /></Parca>
      <Parca faz={2} simdi={s} gec={420} taslak={false}><Hat c="ince" yol={[[2, -19], [2, 58]]} /></Parca>

      {/* ağ altyapısı */}
      <Parca faz={4} simdi={s} gec={350} taslak={false}><Hat yol={[[34, -60], [92, -60]]} />{MASA.map((y, i) => <Hat key={y} c={i === 4 ? "sari" : ""} yol={[[122, y > 60 ? 50 : y + 14], [148, y > 60 ? 50 : y + 14], [148, y + 14], [172, y + 14]]} g={i * -0.35} />)}</Parca>
      <Parca faz={4} simdi={s}><Kutu x={90} y={-150} w={32} d={215} h={16} /></Parca>
      {MASA.map((y, i) => <Parca key={y} faz={4} simdi={s} gec={120 + i * 80}><Kutu x={172} y={y} w={36} d={32} h={13} c={i === 4 ? "bekle" : ""} /><Kutu x={186} y={y + 5} w={5} d={22} h={34} c={i === 4 ? "bekle" : ""} /></Parca>)}
      <Parca faz={4} simdi={s} gec={260}><polyline className="y-direk" points={`${iz(105, 145)} ${iz(105, 145, 58)}`} /><ellipse cx={(105 - 145) * C} cy={(105 + 145) / 2 - 60} rx="24" ry="11" className="y-disk" /></Parca>
      <g className={s >= 4 ? "y-dalga var" : "y-dalga"}>{[0, 1, 2].map((i) => <ellipse key={i} cx={(105 - 145) * C} cy={(105 + 145) / 2 - 60} rx="24" ry="11" style={{ animationDelay: `${i * 0.9}s` }} />)}</g>

      {/* uzak noktalar */}
      <Parca faz={3} simdi={s} gec={180}><Kutu x={-145} y={280} w={70} d={60} h={34} /></Parca>
      <Parca faz={3} simdi={s} gec={260}><Kutu x={285} y={155} w={60} d={60} h={34} /></Parca>
      <Parca faz={3} simdi={s} gec={320}><Kutu x={-355} y={134} w={38} d={32} h={12} /></Parca>

      <Etiket faz={1} simdi={s} x={0} y={-154} z={98} ad="AD Scanner" />
      <Etiket faz={2} simdi={s} x={-205} y={-55} z={120} ad="AD WAF" /><Etiket faz={2} simdi={s} x={2} y={95} z={68} ad="AD Center" />
      <Etiket faz={3} simdi={s} x={-111} y={-2} z={42} ad="AD Firewall" /><Etiket faz={3} simdi={s} x={-336} y={150} z={14} ad="AD VPN" /><Etiket faz={3} simdi={s} x={315} y={185} z={36} ad="AD SD-WAN" />
      <Etiket faz={4} simdi={s} x={106} y={-120} z={18} ad="AD Switch" /><Etiket faz={4} simdi={s} x={105} y={145} z={68} ad="AD Wi-Fi" /><Etiket faz={4} simdi={s} x={190} y={106} z={36} ad="AD NAC" />
    </svg>
  );
}

export default function Yolculuk() {
  const [ref, oyna] = useGorunce<HTMLElement>(0);
  const liste = useRef<HTMLOListElement>(null);
  const [s, setS] = useState(0);

  useEffect(() => {
    const ol = liste.current!, adim = [...ol.children] as HTMLElement[];
    let bekle = 0;
    const olc = () => {
      bekle = 0;
      /* Telefonda çizim üstte durduğu için okuma çizgisi daha aşağıda. */
      const cizgi = innerHeight * (innerWidth < 861 ? 0.72 : 0.55), k = ol.getBoundingClientRect();
      ol.style.setProperty("--dolu", String(Math.min(1, Math.max(0, (cizgi - k.top) / k.height))));
      let i = 0;
      adim.forEach((a, j) => { if (a.getBoundingClientRect().top < cizgi) i = j; });
      setS(i);
    };
    const kay = () => { bekle ||= requestAnimationFrame(olc); };
    olc();
    addEventListener("scroll", kay, { passive: true });
    addEventListener("resize", kay);
    return () => { cancelAnimationFrame(bekle); removeEventListener("scroll", kay); removeEventListener("resize", kay); };
  }, []);

  const git = (i: number) => {
    const a = liste.current!.children[i] as HTMLElement, r = a.getBoundingClientRect(), dar = innerWidth < 861;
    scrollTo({ top: scrollY + r.top - innerHeight * (dar ? 0.5 : 0) + (dar ? 0 : (r.height - innerHeight) / 2), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section className="yolculuk" ref={ref} data-oyna={oyna || undefined}><div className="kap">
      <div className="y-sahne">
        <Sahne s={s} />
        <div className="y-asamalar" role="group" aria-label="Aşamaya git">{ASAMA.map((a, i) => <button key={a.ad} type="button" onClick={() => git(i)} aria-current={s === i ? "step" : undefined} data-gecti={i <= s || undefined}><i /><span>{a.ad}</span></button>)}</div>
      </div>
      <ol ref={liste}>
        {ASAMA.map((a, i) => (
          <li key={a.ad} className={s === i ? "burada" : i < s ? "gecti" : ""}><div>
            <p className={i ? "y-durum" : "y-durum simdi"}>{i ? FAZ[i] : "Şu an buradayız"}</p>
            <h2>{a.ad}</h2>
            <p>{a.metin}</p>
            <ul>{a.is.map((x) => <li key={x}>{x}</li>)}</ul>
            {i > 0 && <p className="y-urun">{URUNLER.filter((u) => u.faz === i).map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`}>{u.ad}</Link>)}</p>}
          </div></li>
        ))}
      </ol>
    </div></section>
  );
}
