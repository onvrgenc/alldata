import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Ikon from "@/components/Ikon";
import KomutaMerkezi from "@/components/KomutaMerkezi";
import Mimari from "@/components/Mimari";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { URUNLER } from "@/lib/urunler";

export const metadata: Metadata = { title: "Platform" };

export default function Urunler() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="AllData platformu" metin="Dört ürün aynı kuralları, aynı kayıtları ve aynı paneli paylaşır. Tek ürünle başlayıp diğerlerini sonra ekleyebilirsiniz." />
        <section className="mimari-bolum"><div className="kap"><Mimari /></div></section>
        <section className="yetenek"><div className="kap"><h2>Yetenekler</h2><div className="yetenek-izgara">{URUNLER.map((u) => (
          <div key={u.slug}><Ikon ad={u.slug} /><h3><Link href={`/urunler/${u.slug}`}>{u.ad}</Link></h3><p>{u.tur}</p><ul>{u.ozellik.map(([b]) => <li key={b}>{b}</li>)}</ul></div>
        ))}</div></div></section>
        <section className="komuta-bolum duz"><div className="kap"><div className="bas orta"><h2>Ortak panel</h2></div><KomutaMerkezi /></div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
