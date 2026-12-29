import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Center from "@/components/center/Center";
import GirisFormu from "@/components/GirisFormu";
import Logo from "@/components/Logo";
import { BOLUMLER } from "@/lib/center";
import { girisli, panelHazir } from "@/lib/oturum";

export const metadata: Metadata = { title: "AD Center", robots: { index: false, follow: false }, alternates: { canonical: null } };
export const dynamic = "force-dynamic";

export default async function Yonetim({ params }: { params: Promise<{ yol?: string[] }> }) {
  const yol = ((await params).yol ?? []).join("/");
  if (!(await girisli())) {
    return (
      <main className="yn-giris">
        <Link href="/" aria-label="AllData ana sayfa"><Logo /></Link>
        <div className="yn-kutu">
          <h1>AD Center</h1>
          {panelHazir() ? <GirisFormu /> : <p>Panel henüz açılmadı. Giriş bilgileri sunucuda tanımlanınca kullanılabilir.</p>}
        </div>
      </main>
    );
  }
  if (!BOLUMLER.some((b) => b.yol === yol)) notFound();
  return <Center yol={yol} />;
}
