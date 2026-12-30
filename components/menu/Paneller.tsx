"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type PointerEvent } from "react";
import { MENU, type Baslik, type Oge } from "@/lib/menu";
import { GRUPLAR, URUNLER } from "@/lib/urunler";
import Foto from "../Foto";
import Ikon from "../Ikon";
import Minik from "../Minik";

/* Noktalar yalnızca menü açılınca yüklenir. */
export const MenuZemin = dynamic(() => import("../MenuZemin"), { ssr: false });
type P = { kapat: () => void };
const fare = (f: () => void) => (e: PointerEvent) => { if (e.pointerType === "mouse") f(); };

export function Baglanti({ o, kapat, className }: P & { o: Oge; className?: string }) {
  const yol = usePathname(), ic = <><strong>{o.ad}</strong><span>{o.kisa}</span></>;
  return o.dosya ? <a href={o.yol} target="_blank" rel="noopener" className={className} onClick={kapat}>{ic}</a> : <Link href={o.yol} className={className} onClick={kapat} aria-current={yol === o.yol ? "page" : undefined}>{ic}</Link>;
}

/* Solda gruplar, ortada ürünler, sağda seçilen ürünün büyük görseli */
export function UrunPaneli({ kapat }: P) {
  const yol = usePathname(), simdiki = URUNLER.find((u) => yol === `/urunler/${u.slug}`);
  const [g, setG] = useState(simdiki?.grup ?? "web"), l = URUNLER.filter((u) => u.grup === g), [s, setS] = useState(simdiki?.slug ?? "");
  const sec = l.find((u) => u.slug === s) ?? l[0];
  return (
    <div className="mn-panel mn-urun"><MenuZemin sahne="dunya" />
      <div className="kap">
        <div className="mn-grup">
          {GRUPLAR.map((x) => <button key={x.kod} type="button" aria-pressed={x.kod === g} onPointerEnter={fare(() => setG(x.kod))} onFocus={() => setG(x.kod)} onClick={() => setG(x.kod)}><Ikon ad={x.ikon} />{x.ad}</button>)}
          <p><Link href="/urunler" onClick={kapat}>Bütün ürünler</Link><Link href="/panel" onClick={kapat}>Panel tanıtımı</Link></p>
        </div>
        <ul className="mn-liste">{l.map((u) => <li key={u.slug}><Link href={`/urunler/${u.slug}`} onClick={kapat} data-sec={u === sec || undefined} aria-current={u === simdiki ? "page" : undefined} onPointerEnter={fare(() => setS(u.slug))} onFocus={() => setS(u.slug)}><Minik slug={u.slug} /><span><strong>{u.ad}</strong>{u.tur}</span></Link></li>)}</ul>
        <Link href={`/urunler/${sec.slug}`} onClick={kapat} className="mn-vitrin" tabIndex={-1} aria-hidden="true">
          <span className="mn-foto">{l.map((u) => <span key={u.slug} data-sec={u === sec || undefined}><Foto ad={u.foto} alt="" sizes="560px" /></span>)}</span>
          <strong>{sec.baslik}</strong><span>{sec.kisa}</span>
        </Link>
      </div>
    </div>
  );
}

/* Solda konu, ortada bağlantılar, sağda menünün sahnesi */
export function DuzPanel({ b, kapat }: P & { b: Baslik }) {
  return (
    <div className="mn-panel mn-duz"><MenuZemin sahne={b.sahne} />
      <div className="kap">
        <div className="mn-giris"><p>{b.giris}</p><span>{b.metin}</span><Link href={b.hepsi[0]} onClick={kapat}>{b.hepsi[1]}</Link></div>
        <ul>{b.oge.map((o) => <li key={o.yol}><Baglanti o={o} kapat={kapat} /></li>)}</ul>
      </div>
    </div>
  );
}

/* Telefonda kademeli menü: önce başlıklar, dokununca içerik yandan gelir. */
export function MobilMenu({ kapat }: P) {
  const yol = usePathname(), [k, setK] = useState(""), [son, setSon] = useState("urunler"), b = MENU.find((x) => x.kod === son)!;
  const git = (kod: string) => { setSon(kod); setK(kod); requestAnimationFrame(() => document.getElementById("mn-geri")?.focus({ preventScroll: true })); };
  const geri = () => { setK(""); requestAnimationFrame(() => document.getElementById(`mn-${son}`)?.focus({ preventScroll: true })); };
  return (
    <nav className="mn-mobil" aria-label="Mobil menü"><MenuZemin sahne="dunya" />
      <div className="mn-ray" data-ic={k ? "" : undefined}>
        <div className="mn-kat" inert={!!k}>
          <ul className="mn-ana">{MENU.map((x) => <li key={x.kod}><button type="button" id={`mn-${x.kod}`} data-burada={x.yollar.some((y) => yol.startsWith(y)) || undefined} onClick={() => git(x.kod)}><span><strong>{x.ad}</strong>{x.ozet}</span></button></li>)}</ul>
          <Link className="dugme" href="/iletisim" onClick={kapat}>Görüşme isteyin</Link>
        </div>
        <div className="mn-kat" inert={!k} key={son}>
          <button type="button" id="mn-geri" onClick={geri}>Bütün menü</button>
          <h2>{b.ad}</h2>
          {son === "urunler" ? GRUPLAR.map((g) => <section key={g.kod}><h3>{g.ad}</h3><ul className="mn-liste">{URUNLER.filter((u) => u.grup === g.kod).map((u) => <li key={u.slug}><Link href={`/urunler/${u.slug}`} onClick={kapat} aria-current={yol === `/urunler/${u.slug}` ? "page" : undefined}><Minik slug={u.slug} /><span><strong>{u.ad}</strong>{u.tur}</span></Link></li>)}</ul></section>)
            : <ul className="mn-duz-liste">{b.oge.map((o) => <li key={o.yol}><Baglanti o={o} kapat={kapat} /></li>)}</ul>}
          <p className="mn-hepsi"><Link href={b.hepsi[0]} onClick={kapat}>{b.hepsi[1]}</Link>{son === "urunler" && <Link href="/panel" onClick={kapat}>Panel tanıtımı</Link>}</p>
        </div>
      </div>
    </nav>
  );
}
