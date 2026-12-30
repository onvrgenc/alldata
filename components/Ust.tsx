"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { COZUMLER } from "@/lib/cozumler";
import { HIZMETLER } from "@/lib/hizmetler";
import { HAKKIMIZDA } from "@/lib/hakkimizda";
import { GRUPLAR, URUNLER } from "@/lib/urunler";
import Logo from "./Logo";
import Minik from "./Minik";

/* Noktalar yalnızca menü açılınca yüklenir. */
const MenuZemin = dynamic(() => import("./MenuZemin"), { ssr: false });

const DUZ: [string, string][] = [["/egitim", "Eğitim"], ["/yol-haritasi", "Yol haritası"]];

export default function Ust() {
  const yol = usePathname();
  const [acik, setAcik] = useState<"" | "urunler" | "cozumler" | "hakkimizda" | "hizmetler" | "mobil">("");
  const ref = useRef<HTMLElement>(null);
  useEffect(() => setAcik(""), [yol]);
  useEffect(() => {
    if (!acik) return;
    const tus = (e: KeyboardEvent) => e.key === "Escape" && setAcik("");
    const tik = (e: PointerEvent) => !ref.current!.contains(e.target as Node) && setAcik("");
    addEventListener("keydown", tus); addEventListener("pointerdown", tik);
    document.documentElement.classList.toggle("menu-acik", acik === "mobil");
    return () => { removeEventListener("keydown", tus); removeEventListener("pointerdown", tik); document.documentElement.classList.remove("menu-acik"); };
  }, [acik]);

  const degis = (a: typeof acik) => () => setAcik(acik === a ? "" : a);
  const simdi = (h: string) => (yol === h ? { "aria-current": "page" as const } : {});
  const kapat = () => setAcik("");

  const urunler = GRUPLAR.map((g) => (
    <div key={g.kod} className="mega-grup">
      <p>{g.ad}</p>
      {URUNLER.filter((u) => u.grup === g.kod).map((u) => (
        <Link key={u.slug} href={`/urunler/${u.slug}`} onClick={kapat} {...simdi(`/urunler/${u.slug}`)}><Minik slug={u.slug} /><span><strong>{u.ad}</strong>{u.tur}</span></Link>
      ))}
    </div>
  ));
  const cozumler = COZUMLER.map((c) => <Link key={c.slug} href={`/cozumler/${c.slug}`} onClick={kapat} {...simdi(`/cozumler/${c.slug}`)}><strong>{c.ad}</strong><span>{c.kisa}</span></Link>);
  const hizmetler = HIZMETLER.map((h) => <Link key={h.slug} href={`/hizmetler/${h.slug}`} onClick={kapat} {...simdi(`/hizmetler/${h.slug}`)}><strong>{h.ad}</strong><span>{h.kisa}</span></Link>);
  const hakkimizda = HAKKIMIZDA.map((h) => <Link key={h.yol} href={h.yol} onClick={kapat} {...simdi(h.yol)}><strong>{h.ad}</strong><span>{h.kisa}</span></Link>);

  return (
    <>
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <p className="bildiri">AllData geliştirme aşamasında. <Link href="/yol-haritasi">Yol haritası</Link></p>
      <header className="ust" ref={ref}>
        <div className="kap ust-ic">
        <Link href="/" aria-label="AllData ana sayfa" className="ust-logo" onClick={kapat}><Logo /></Link>
        <nav aria-label="Ana menü" className="genis">
          <button type="button" aria-expanded={acik === "urunler"} data-burada={yol.startsWith("/urunler") || undefined} onClick={degis("urunler")}>Ürünler</button>
          <button type="button" aria-expanded={acik === "cozumler"} data-burada={yol.startsWith("/cozumler") || undefined} onClick={degis("cozumler")}>Çözümler</button>
          <button type="button" aria-expanded={acik === "hizmetler"} data-burada={yol.startsWith("/hizmetler") || undefined} onClick={degis("hizmetler")}>Hizmetler</button>
          {DUZ.map(([h, a]) => <Link key={h} href={h} {...simdi(h)}>{a}</Link>)}
          <button type="button" aria-expanded={acik === "hakkimizda"} data-burada={yol.startsWith("/hakkimizda") || undefined} onClick={degis("hakkimizda")}>Hakkımızda</button>
        </nav>
        <div className="ust-sag">
          <Link href="/panel" className="ust-panel">Panel tanıtımı</Link>
          <Link className="dugme kucuk" href="/iletisim">Görüşme isteyin</Link>
        </div>
        <button type="button" className="mobil-ac" aria-expanded={acik === "mobil"} aria-label={acik === "mobil" ? "Menüyü kapat" : "Menüyü aç"} onClick={degis("mobil")}><i /><i /></button>
        </div>

        {acik === "urunler" && <div className="mega mega-urunler"><MenuZemin sahne="dunya" /><div className="kap"><div className="mega-gruplar">{urunler}</div><Link href="/urunler" onClick={kapat} className="mega-alt"><strong>Bütün ürünleri birlikte görün</strong><span>AD, AllData&apos;nın kısaltmasıdır</span></Link></div></div>}
        {acik === "cozumler" && <div className="mega"><MenuZemin sahne="harita" /><div className="kap"><div className="mega-duz">{cozumler}</div><Link href="/cozumler" onClick={kapat} className="mega-hepsi"><strong>Bütün çözümler</strong><span>Hedefinize göre başlangıç noktası</span></Link></div></div>}
        {acik === "hizmetler" && <div className="mega"><MenuZemin sahne="radar" /><div className="kap"><div className="mega-duz">{hizmetler}</div><Link href="/hizmetler" onClick={kapat} className="mega-hepsi"><strong>Güvenlik değerlendirme hizmetleri</strong><span>Kapsam, süreç ve örnek rapor</span></Link></div></div>}
        {acik === "hakkimizda" && <div className="mega"><MenuZemin sahne="turkiye" /><div className="kap"><div className="mega-duz">{hakkimizda}<Link href="/sorular" onClick={kapat} {...simdi("/sorular")}><strong>Sık sorulanlar</strong><span>Kısa yanıtlar</span></Link></div><Link href="/iletisim" onClick={kapat} className="mega-hepsi"><strong>İletişim</strong><span>info@alldata.com.tr</span></Link></div></div>}
        {acik === "mobil" && (
          <nav aria-label="Mobil menü" className="mobil">
            <div className="mobil-zemin"><MenuZemin sahne="dunya" /></div>
            <details open><summary>Ürünler</summary><div>{urunler}<Link href="/urunler" onClick={kapat} className="hepsi">Bütün ürünler</Link></div></details>
            <details><summary>Çözümler</summary><div className="mobil-duz">{cozumler}<Link href="/cozumler" onClick={kapat} className="hepsi">Bütün çözümler</Link></div></details>
            <details><summary>Hizmetler</summary><div className="mobil-duz"><Link href="/hizmetler" onClick={kapat} className="hepsi">Genel bakış</Link>{hizmetler}</div></details>
            {DUZ.map(([h, a]) => <Link key={h} href={h} onClick={kapat} {...simdi(h)} className="mobil-ana">{a}</Link>)}
            <details><summary>Hakkımızda</summary><div className="mobil-duz">{hakkimizda}</div></details>
            <Link href="/sorular" onClick={kapat} {...simdi("/sorular")} className="mobil-ana">Sorular</Link>
            <Link href="/panel" onClick={kapat} className="mobil-ana">Panel tanıtımı</Link>
            <Link className="dugme" href="/iletisim" onClick={kapat}>Görüşme isteyin</Link>
          </nav>
        )}
      </header>
    </>
  );
}
