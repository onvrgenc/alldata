"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MENU } from "@/lib/menu";
import Logo from "./Logo";
import { DuzPanel, MobilMenu, UrunPaneli } from "./menu/Paneller";

export default function Ust() {
  const yol = usePathname(), [acik, setAcik] = useState(""), ref = useRef<HTMLElement>(null), kapat = () => setAcik("");
  useEffect(() => setAcik(""), [yol]);
  useEffect(() => {
    if (!acik) return;
    const kok = document.documentElement, u = ref.current!;
    const tus = (e: KeyboardEvent) => { if (e.key !== "Escape") return; setAcik(""); u.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus(); };
    const tik = (e: PointerEvent) => !u.contains(e.target as Node) && setAcik("");
    const olc = () => u.style.setProperty("--alt", `${Math.round(u.getBoundingClientRect().bottom)}px`);
    /* Ekran genişleyip telefon menüsü gizlenince açık kalmasın */
    const genis = matchMedia("(min-width: 861px)"), don = () => setAcik("");
    olc(); addEventListener("keydown", tus); addEventListener("pointerdown", tik); addEventListener("scroll", olc, { passive: true }); addEventListener("resize", olc); genis.addEventListener("change", don);
    kok.classList.toggle("menu-acik", acik === "mobil");
    return () => { removeEventListener("keydown", tus); removeEventListener("pointerdown", tik); removeEventListener("scroll", olc); removeEventListener("resize", olc); genis.removeEventListener("change", don); kok.classList.remove("menu-acik"); };
  }, [acik]);
  const b = MENU.find((x) => x.kod === acik);

  return (
    <>
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <p className="bildiri">AllData geliştirme aşamasında. <Link href="/yol-haritasi">Yol haritası</Link></p>
      <header className="ust" ref={ref} data-acik={acik || undefined}>
        <div className="kap ust-ic">
          <Link href="/" aria-label="AllData ana sayfa" className="ust-logo" onClick={kapat}><Logo /></Link>
          <nav aria-label="Ana menü" className="mn-ust">
            {MENU.map((x) => <button key={x.kod} type="button" aria-expanded={acik === x.kod} data-burada={x.yollar.some((y) => yol.startsWith(y)) || undefined} onClick={() => setAcik(acik === x.kod ? "" : x.kod)}
              /* Bir menü açıkken fareyle yandaki başlığa geçmek yeterlidir. */
              onPointerEnter={(e) => { if (e.pointerType === "mouse" && b && acik !== x.kod) setAcik(x.kod); }}>{x.ad}</button>)}
          </nav>
          <Link className="dugme kucuk mn-cta" href="/iletisim" onClick={kapat}>Görüşme isteyin</Link>
          <button type="button" className="mobil-ac" aria-expanded={acik === "mobil"} aria-label={acik === "mobil" ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setAcik(acik === "mobil" ? "" : "mobil")}><i /><i /></button>
        </div>
        {b && (b.kod === "urunler" ? <UrunPaneli kapat={kapat} /> : <DuzPanel key={b.kod} b={b} kapat={kapat} />)}
        {acik === "mobil" && <MobilMenu kapat={kapat} />}
      </header>
      {b && <div className="mn-perde" aria-hidden="true" />}
    </>
  );
}
