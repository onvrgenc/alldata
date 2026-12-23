"use client";

import { useState } from "react";
import { URUNLER, type Urun } from "@/lib/urunler";
import Logo from "./Logo";
import UrunEkrani from "./UrunEkrani";

export default function Demo() {
  const [s, setS] = useState<Urun["slug"]>("sur");
  return (
    <div className="demo">
      <div className="demo-yan">
        <Logo />
        <div role="group" aria-label="Ürün ekranı seçin">
          {URUNLER.map((u) => (
            <button key={u.slug} type="button" aria-pressed={u.slug === s} onClick={() => setS(u.slug)}>{u.ad}</button>
          ))}
        </div>
      </div>
      <div className="demo-ic" aria-live="polite">
        <UrunEkrani slug={s} />
        <p className="demo-not">Tasarım ekranı, veriler örnektir.</p>
      </div>
    </div>
  );
}
