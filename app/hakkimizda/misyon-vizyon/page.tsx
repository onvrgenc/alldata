import type { Metadata } from "next";
import AltMenu from "@/components/AltMenu";
import { Cagri, SayfaBasi } from "@/components/Parca";

export const metadata: Metadata = { title: "Misyon ve vizyon", description: "AllData'nın misyonu ve vizyonu: kurumların siber güvenliğini tek ve yerli bir platformda yönetilebilir kılmak." };
const HEDEF = [
  ["Sade", "Tek kişilik bir bilgi işlem ekibi bile sistemi kurup yönetebilmeli."],
  ["Türkçe", "Uyarı, belge ve destek kurumun kendi dilinde olmalı."],
  ["Yerli", "Tasarım, geliştirme ve karar Türkiye'de kalmalı."],
  ["Bütün", "Ürünler sonradan bağlanmamalı, baştan birlikte çalışmalı."],
];

export default function MisyonVizyon() {
  return (
    <>
      <SayfaBasi baslik="Misyon ve vizyon" metin="Bugün ne yaptığımız ve varmak istediğimiz yer." />
      <AltMenu />
      <section className="mv"><div className="kap">
        <div><h2>Misyonumuz</h2><p className="mv-soz">Kurumların siber güvenliğini, küçük bir ekibin bile yönetebileceği kadar sade ve yerli bir sistemle sağlamak.</p><p>Bunun için ayrı ayrı alınan ürünleri tek platformda birleştiriyor, teknik uyarıları anlaşılır Türkçeye çeviriyoruz.</p></div>
        <div><h2>Vizyonumuz</h2><p className="mv-soz">Türkiye&apos;deki kurumların güvenlik altyapısında ilk aklına gelen yerli platform olmak.</p><p>Uzun vadede burada geliştirilen ürünlerin başka ülkelerdeki kurumlarda da kullanılmasını hedefliyoruz.</p></div>
      </div></section>
      <section className="nasil hedef"><div className="kap"><h2>Nasıl bir sistem kuruyoruz?</h2><ul>{HEDEF.map(([a, m]) => <li key={a}><h3>{a}</h3><p>{m}</p></li>)}</ul></div></section>
      <Cagri />
    </>
  );
}
