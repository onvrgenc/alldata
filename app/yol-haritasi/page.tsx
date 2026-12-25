import type { Metadata } from "next";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";
import Yolculuk from "@/components/Yolculuk";

export const metadata: Metadata = { title: "Yol haritası", description: "AllData'nın taslaktan tam sisteme beş aşamalı geliştirme planı." };

const SUREC = [
  ["Geliştirme", "Ürünün ilk çalışan sürümü hazırlanır."],
  ["Güvenlik testi", "Ürün önce kendisi sınanır, bulunan açıklar kapatılır."],
  ["Pilot kurum", "Gerçek bir ağda, engellemeden izleyerek denenir."],
  ["Yayın", "Sürüm notları ve kurulum belgesiyle kullanıma açılır."],
];

export default function YolHaritasi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Taslaktan çalışan sisteme" metin="AllData geliştirme aşamasında. Kaydırdıkça kurum ağının parça parça nasıl tamamlanacağını görün." />
        <Yolculuk />
        <section className="surec"><div className="kap">
          <div className="bas"><h2>Her ürün aynı yoldan geçer</h2><p>Bir ürün bu dört adımı tamamlamadan hazır sayılmaz. Tarihler henüz belli değil, kesinleşince burada yayımlanacak.</p></div>
          <ol>{SUREC.map(([a, m], i) => <li key={a}><i style={{ animationDelay: `${i * 1.5}s` }} /><h3>{a}</h3><p>{m}</p></li>)}</ol>
        </div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
