import type { Metadata } from "next";
import Alt from "@/components/Alt";
import { Cagri, SayfaBasi } from "@/components/Parca";
import Ust from "@/components/Ust";

export const metadata: Metadata = { title: "Kurulum" };
const ADIM = [
  ["Kurulur", "Mevcut sistemlerinizi değiştirmeden yanlarında çalışmaya başlar."],
  ["Tanır", "Sitelerinizi, sunucularınızı ve ağ cihazlarınızı listeler."],
  ["İzler ve durdurur", "Zararlı olanı engeller, şüpheli olanı işaretler."],
  ["Anlatır", "Ne olduğunu ve ne yapmanız gerektiğini Türkçe yazar."],
];
const SECENEK = [
  ["Kurum içi", "Kapalı ağı olan kurumlar için", "Kendi sunucunuzda çalışır", "Kayıtlar kurumdan çıkmaz", "Güncellemeyi siz onaylarsınız"],
  ["Barındırılan", "Küçük ekipler ve şirketler için", "Türkiye'deki veri merkezinde çalışır", "Kayıtlar Türkiye'de durur", "Güncellemeyi biz yaparız"],
  ["Karma", "Çok şubeli kurumlar için", "Şubeler barındırılan, merkez kurum içi", "Kayıtlar kurum içinde toplanır", "Güncellemeyi birlikte planlarız"],
];

export default function Kurulum() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <SayfaBasi baslik="Nereye kurulacağına siz karar verin" metin="Üç kurulum biçimi planlıyoruz. Hepsinde aynı ürünler ve aynı panel var." />
        <section className="secenek"><div className="kap">{SECENEK.map(([a, k, ...m]) => <div key={a}><h2>{a}</h2><p>{k}</p><ul>{m.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div></section>
        <section className="nasil"><div className="kap"><h2>Kurulduktan sonra</h2><ol>{ADIM.map(([b, m]) => <li key={b}><h3>{b}</h3><p>{m}</p></li>)}</ol></div></section>
        <Cagri />
      </main>
      <Alt />
    </>
  );
}
