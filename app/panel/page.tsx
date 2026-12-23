import type { Metadata } from "next";
import Link from "next/link";
import KomutaMerkezi from "@/components/KomutaMerkezi";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Panel tanıtımı", robots: { index: false } };

export default function Panel() {
  return (
    <main className="panel-sayfa">
      <h1 className="gizli">Panel tanıtımı</h1>
      <div className="panel-ust"><Link href="/" aria-label="AllData ana sayfa"><Logo /></Link><p>Tanıtım ekranı, bütün veriler örnektir.</p><Link href="/urunler" className="dugme cam">Platforma dön</Link></div>
      <KomutaMerkezi tam />
    </main>
  );
}
