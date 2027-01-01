import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Ust from "@/components/Ust";
import { GUNCEL, METINLER } from "@/lib/yasal";
import "./yasal.css";

export const metadata: Metadata = { title: "Yasal metinler", description: "AllData'nın KVKK aydınlatma metni, çerez politikası, kullanım koşulları ve kurumlar için veri işleme şartları." };

export default function Yasal() {
  return (
    <>
      <Ust />
      <main id="icerik" className="ya ya-dizin"><div className="kap">
        <h1>Yasal metinler</h1><p className="ya-giris">Hangi veriyi neden işlediğimiz, haklarınız ve kullanım kuralları. Son güncelleme {GUNCEL}.</p>
        <ul>{METINLER.map((m) => <li key={m.slug}><Link href={`/yasal/${m.slug}`}><h2>{m.ad}</h2><p>{m.kisa}</p></Link></li>)}</ul>
      </div></main>
      <Alt />
    </>
  );
}
