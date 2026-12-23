import Link from "next/link";
import { GRUPLAR, URUNLER } from "@/lib/urunler";
import Logo from "./Logo";

export default function Alt() {
  return (
    <footer className="alt">
      <div className="kap alt-ust">
        <div><Logo /><p>Kurumlar için siber güvenlik platformu. Türkiye&apos;de geliştiriliyor.</p></div>
        {GRUPLAR.map((g) => <nav key={g.kod} aria-label={g.ad}><h2>{g.ad}</h2>{URUNLER.filter((u) => u.grup === g.kod).map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`}>{u.ad}</Link>)}</nav>)}
        <nav aria-label="AllData"><h2>AllData</h2><Link href="/cozumler">Çözümler</Link><Link href="/kurulum">Kurulum</Link><Link href="/yol-haritasi">Yol haritası</Link><Link href="/sorular">Sorular</Link><Link href="/panel">Panel tanıtımı</Link><Link href="/iletisim">Görüşme isteyin</Link></nav>
      </div>
      <p className="kap alt-not">AD, AllData&apos;nın kısaltmasıdır. AllData özel bir girişimdir, resmî bir kamu kurumu sitesi değildir.</p>
    </footer>
  );
}
