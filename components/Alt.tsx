import Link from "next/link";
import { URUNLER } from "@/lib/urunler";
import Logo from "./Logo";

export default function Alt() {
  return (
    <footer className="alt">
      <div className="alt-ust">
        <div><Logo /><p>Kurumlar için siber güvenlik platformu. Türkiye&apos;de geliştiriliyor.</p></div>
        <nav aria-label="Ürünler"><h2>Ürünler</h2>{URUNLER.map((u) => <Link key={u.slug} href={`/urunler/${u.slug}`}>{u.ad}</Link>)}</nav>
        <nav aria-label="Platform"><h2>Platform</h2><Link href="/panel">Panel tanıtımı</Link><Link href="/#kurulum">Kurulum seçenekleri</Link><Link href="/#yol">Yol haritası</Link></nav>
        <nav aria-label="İletişim"><h2>İletişim</h2><Link href="/iletisim">Görüşme isteyin</Link><a href="mailto:info@alldata.com.tr">info@alldata.com.tr</a></nav>
      </div>
      <p className="alt-not">AllData özel bir girişimdir, resmî bir kamu kurumu sitesi değildir.</p>
    </footer>
  );
}
