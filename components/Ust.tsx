"use client";

import Link from "next/link";
import { URUNLER } from "@/lib/urunler";
import Logo from "./Logo";

const Urunler = () => (
  <>{URUNLER.map((u) => (
    <Link key={u.slug} href={`/urunler/${u.slug}`}><strong>{u.ad}</strong><span>{u.kisa}</span></Link>
  ))}</>
);

export default function Ust() {
  return (
    <>
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <p className="bildiri">AllData geliştirme aşamasında. <Link href="/#yol">Yol haritasını görün</Link></p>
      <header
        className="ust"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) {
            e.currentTarget.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
          }
        }}
      >
        <Link href="/" aria-label="AllData ana sayfa" className="ust-logo"><Logo /></Link>
        <nav aria-label="Ana menü" className="genis">
          <details className="acilir" name="menu"><summary>Ürünler</summary><div><Urunler /></div></details>
          <Link href="/#ne-yapar">Ne yapar?</Link>
          <Link href="/#kurumlar">Kurumlar</Link>
          <Link href="/#kurulum">Kurulum</Link>
          <Link href="/#sorular">Sorular</Link>
          <Link href="/panel">Panel</Link>
        </nav>
        <Link className="dugme kucuk" href="/iletisim">Görüşme isteyin</Link>
        <details className="acilir dar">
          <summary>Menü</summary>
          <nav aria-label="Mobil menü">
            <Urunler />
            <Link href="/#ne-yapar"><strong>Ne yapar?</strong></Link>
            <Link href="/#kurumlar"><strong>Kurumlar</strong></Link>
            <Link href="/#kurulum"><strong>Kurulum</strong></Link>
            <Link href="/#sorular"><strong>Sorular</strong></Link>
            <Link href="/panel"><strong>Panel tanıtımı</strong></Link>
          </nav>
        </details>
      </header>
    </>
  );
}
