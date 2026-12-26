import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import { COZUMLER } from "@/lib/cozumler";
import { urunBul } from "@/lib/urunler";

export const metadata: Metadata = { title: "Çözümler", description: "AllData ürünlerinin kurumsal ihtiyaçlara göre bir araya geldiği çözümler: hangi sorunu, hangi ürünlerle ele aldığımız." };

export default function Cozumler() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Kurumsal çözümler" metin="Hedefinizi seçin. Hangi ürünlerin birlikte çalıştığını ve nereden başlanacağını görün." />
        <section className="cozum-liste"><div className="kap">{COZUMLER.map((c) => <Link key={c.slug} href={`/cozumler/${c.slug}`}><h2>{c.ad}</h2><div><p>{c.giris}</p><ul>{[...new Set(c.dert.map((x) => x[2]))].map((u) => <li key={u}>{urunBul(u).ad}</li>)}</ul></div></Link>)}</div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
