import type { Metadata } from "next";
import Link from "next/link";
import AltMenu from "@/components/AltMenu";
import LogoAnlam from "@/components/LogoAnlam";
import { Cagri, SayfaBasi } from "@/components/Parca";
import { HAKKIMIZDA } from "@/lib/hakkimizda";

export const metadata: Metadata = { title: "Hakkımızda", description: "AllData, kurumların güvenlik ve ağ yönetimini tek sistemde toplamak için Türkiye'de geliştirilen bir girişim." };

export default function Hakkimizda() {
  return (
    <>
      <SayfaBasi baslik="Dağınık güvenliği tek sistemde topluyoruz" metin="AllData, Türkiye'de geliştirilen bağımsız bir siber güvenlik girişimidir." />
      <AltMenu />
      <section className="hk-yazi"><div className="kap">
        <h2>Neden AllData?</h2>
        <div>
          <p>Bir kurumun bilgi işlem ekibi bugün web sitesi için ayrı, güvenlik duvarı için ayrı, ağ cihazları için ayrı bir panel açıyor. Uyarılar birbirini görmüyor, belgelerin çoğu yabancı dilde.</p>
          <p>Biz bu işlerin tek yerden, aynı dille ve aynı kurallarla yapılabileceğini düşünüyoruz. Web güvenliğinden ağ anahtarına kadar 12 ürünü baştan birlikte çalışacak şekilde tasarlıyoruz.</p>
          <p>Henüz yolun başındayız ve bunu saklamıyoruz. Nerede olduğumuzu <Link href="/yol-haritasi">yol haritasında</Link> görebilirsiniz.</p>
        </div>
      </div></section>
      <section className="hk-logo"><div className="kap">
        <div className="bas"><h2>Logomuz bir sur planı</h2><p>Yukarıdan bakılan bir kale. Yaptığımız işi üç parçayla anlatır.</p></div>
        <LogoAnlam />
      </div></section>
      <section className="kurumlar"><div className="kap"><ul>{HAKKIMIZDA.slice(1).map((h) => <li key={h.yol}><Link href={h.yol}><h3>{h.ad}</h3><p>{h.kisa}.</p></Link></li>)}</ul></div></section>
      <Cagri />
    </>
  );
}
