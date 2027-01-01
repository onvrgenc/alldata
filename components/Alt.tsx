import Link from "next/link";
import { HAKKIMIZDA } from "@/lib/hakkimizda";
import { GRUPLAR, URUNLER } from "@/lib/urunler";
import Logo from "./Logo";

export default function Alt() {
  return (
    <footer className="alt">
      <div className="kap alt-ust">
        <div><Logo /><p>Kurumlar için siber güvenlik platformu. Türkiye&apos;de geliştiriliyor.</p></div>
        {GRUPLAR.map((g) => <nav key={g.kod} aria-label={g.ad}><h2>{g.ad}</h2>{URUNLER.filter((u) => u.grup === g.kod).map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`}>{u.ad}</Link>)}</nav>)}
        <nav aria-label="AllData"><h2>AllData</h2><Link href="/cozumler">Çözümler</Link><Link href="/hizmetler">Hizmetler</Link><Link href="/egitim">Eğitim</Link><Link href="/bilgi-bankasi">Bilgi bankası</Link><Link href="/yol-haritasi">Yol haritası</Link><Link href="/panel">Panel tanıtımı</Link><Link href="/iletisim">Görüşme isteyin</Link></nav>
      </div>
      <nav aria-label="Kurumsal" className="kap alt-kurumsal">{HAKKIMIZDA.map((h) => <Link key={h.yol} href={h.yol}>{h.ad}</Link>)}<Link href="/sorular">Sorular</Link></nav>
      <nav aria-label="Yasal" className="kap alt-kurumsal alt-yasal"><Link href="/yasal/aydinlatma-metni">KVKK aydınlatma metni</Link><Link href="/yasal/cerez-politikasi">Çerez politikası</Link><Link href="/yasal/kvkk-basvuru">KVKK başvurusu</Link><Link href="/yasal/kullanim-kosullari">Kullanım koşulları</Link><Link href="/yasal">Bütün yasal metinler</Link><Link href="/iletisim#kunye">Tanıtıcı bilgiler</Link></nav>
      <p className="kap alt-not">AD, AllData&apos;nın kısaltmasıdır. AllData özel bir girişimdir, resmî bir kamu kurumu sitesi değildir.</p>
    </footer>
  );
}
