import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Foto from "@/components/Foto";
import Mimari from "@/components/Mimari";
import { Cagri } from "@/components/Parca";
import Ust from "@/components/Ust";
import { GRUPLAR, URUNLER } from "@/lib/urunler";

export const metadata: Metadata = { title: "Ürünler", description: "AD ürün ailesi: web güvenliği, ağ güvenliği, ağ altyapısı ve yönetim alanlarında tek merkezden yönetilen 12 ürün." };

export default function Urunler() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="sayfa-basi aile"><div className="kap">
          <div><h1>AD ürün ailesi</h1><p>Web güvenliğinden ağ anahtarına kadar 12 ürün. Hepsi aynı merkezden yönetilir, aynı kuralları paylaşır.</p></div>
          <Foto ad="aile" alt="AD Center, AD Firewall, AD Switch, AD SD-WAN ve AD Wi-Fi prototipleri bir arada" sizes="(max-width: 860px) 100vw, 1100px" once />
          <p className="prototip">Görseller prototip tasarımıdır.</p>
        </div></section>
        {GRUPLAR.map((g) => (
          <section key={g.kod} className="aile-grup"><div className="kap">
            <div className="bas"><h2>{g.ad}</h2><p>{g.metin}</p></div>
            <div className="aile-izgara">{URUNLER.filter((u) => u.grup === g.kod).map((u) => (
              <Link key={u.slug} href={`/urunler/${u.slug}`}><Foto ad={u.foto} alt="" sizes="(max-width: 860px) 100vw, 400px" /><h3>{u.ad}</h3><p>{u.tur}</p><span>{u.kisa}.</span></Link>
            ))}</div>
          </div></section>
        ))}
        <section className="mimari-bolum"><div className="kap"><div className="bas"><h2>Birlikte nasıl çalışırlar?</h2></div><Mimari /></div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
