"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { HAKKIMIZDA } from "@/lib/hakkimizda";

/* Hakkımızda sayfaları arasında geçiş. */
export default function AltMenu() {
  const yol = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  /* Telefonda seçili başlık görünür kalsın. */
  useEffect(() => { const k = ref.current!, a = k.querySelector<HTMLElement>("[aria-current]"); if (a) k.scrollLeft = a.offsetLeft - k.offsetLeft - 20; }, [yol]);
  return <nav className="alt-menu" aria-label="Hakkımızda"><div className="kap" ref={ref}>{HAKKIMIZDA.map((h) => <Link key={h.yol} href={h.yol} aria-current={yol === h.yol ? "page" : undefined}>{h.ad}</Link>)}</div></nav>;
}
