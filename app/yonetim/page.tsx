import type { Metadata } from "next";
import Link from "next/link";
import GirisFormu from "@/components/GirisFormu";
import KarnePaneli from "@/components/KarnePaneli";
import Logo from "@/components/Logo";
import { girisli, panelHazir } from "@/lib/oturum";
import { cikis } from "./islem";

export const metadata: Metadata = { title: "Yönetim", robots: { index: false, follow: false }, alternates: { canonical: null } };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Yonetim() {
  if (!(await girisli())) {
    return (
      <main className="yn-giris">
        <Link href="/" aria-label="AllData ana sayfa"><Logo /></Link>
        <div className="yn-kutu">
          <h1>Yönetim paneli</h1>
          {panelHazir() ? <GirisFormu /> : <p>Panel henüz açılmadı. Giriş bilgileri sunucuda tanımlanınca kullanılabilir.</p>}
        </div>
      </main>
    );
  }
  return (
    <div className="yn">
      <header className="yn-ust"><div className="kap"><Link href="/" aria-label="AllData ana sayfa"><Logo /></Link><span>Yönetim</span><form action={cikis}><button type="submit">Çıkış yapın</button></form></div></header>
      <main className="kap yn-ana"><KarnePaneli /></main>
    </div>
  );
}
