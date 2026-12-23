import Link from "next/link";
import { COZUMLER } from "@/lib/cozumler";
import { URUNLER } from "@/lib/urunler";
import Logo from "./Logo";

export default function Alt() {
  return (
    <footer className="alt">
      <div className="kap alt-ust">
        <div><Logo /><p>Kurumlar için siber güvenlik platformu. Türkiye&apos;de geliştiriliyor.</p></div>
        <nav aria-label="Ürünler"><h2><Link href="/urunler">Platform</Link></h2>{URUNLER.map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`}>{u.ad}</Link>)}</nav>
        <nav aria-label="Çözümler"><h2><Link href="/cozumler">Çözümler</Link></h2>{COZUMLER.map((c) => <Link key={c.slug} href={`/cozumler/${c.slug}`}>{c.ad}</Link>)}</nav>
        <nav aria-label="AllData"><h2>AllData</h2><Link href="/kurulum">Kurulum</Link><Link href="/yol-haritasi">Yol haritası</Link><Link href="/sorular">Sorular</Link><Link href="/panel">Panel tanıtımı</Link><Link href="/iletisim">Görüşme isteyin</Link></nav>
      </div>
      <p className="kap alt-not">AllData özel bir girişimdir, resmî bir kamu kurumu sitesi değildir.</p>
    </footer>
  );
}
