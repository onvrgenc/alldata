import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import { SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";

export const metadata: Metadata = { title: "Sayfa bulunamadı", alternates: { canonical: null } };

export default function Bulunamadi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Sayfa bulunamadı" metin="Bu adreste bir sayfa yok. Adres yanlış yazılmış ya da sayfa taşınmış olabilir.">
          <div className="yok-dugme"><Link className="dugme" href="/">Ana sayfaya dönün</Link><Link className="dugme cam" href="/urunler">Ürünleri inceleyin</Link></div>
        </SayfaBasi>
      </main>
      <Alt />
    </>
  );
}
