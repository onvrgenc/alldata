import type { Metadata } from "next";
import AltMenu from "@/components/AltMenu";
import { Cagri, SayfaBasi } from "@/components/Parca";

export const metadata: Metadata = { title: "İlkelerimiz", description: "AllData'nın ürün geliştirirken ve güvenlik hizmeti verirken bağlı kaldığı ilkeler." };
const ILKE = [
  ["Hazır olmayanı hazır göstermeyiz", "Prototip görsele prototip, örnek veriye örnek veri yazarız. Almadığımız belgeyi sitemize koymayız."],
  ["Kurumun verisi kurumundur", "Kayıtların nerede duracağına kurum karar verir. Kapalı ağlar için kurum içi çalışmayı baştan planlıyoruz."],
  ["İzinsiz tarama yapmayız", "Bir adres, sahibi olduğu kanıtlanmadan taranmaz. Aracımızın kötüye kullanılmasını tasarımla engelleriz."],
  ["Önce izler, sonra engelleriz", "Yeni bir kural önce zarar vermeden denenir. Güvenlik, işi durduran bir şey olmamalı."],
  ["Açığımızı söyleriz", "Kendi ürünümüzde bir açık bulunursa etkilenen kurumlara haber verir, düzeltmeyi yayımlarız."],
  ["Herkesin anlayacağı dille yazarız", "Bir uyarı ne olduğunu ve ne yapılacağını söylemiyorsa eksiktir."],
];

export default function Ilkelerimiz() {
  return (
    <>
      <SayfaBasi baslik="İlkelerimiz" metin="Ürün tasarlarken ve kurumlarla çalışırken uyduğumuz altı kural." />
      <AltMenu />
      <section className="ilke"><div className="kap"><dl>{ILKE.map(([a, m]) => <div key={a}><dt>{a}</dt><dd>{m}</dd></div>)}</dl></div></section>
      <Cagri />
    </>
  );
}
