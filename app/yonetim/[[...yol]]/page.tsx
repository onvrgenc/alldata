import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Center from "@/components/center/Center";
import GirisFormu from "@/components/GirisFormu";
import Logo from "@/components/Logo";
import { BOLUMLER, gruplar } from "@/lib/center";
import { kimlik, type Kimlik } from "@/lib/kurum/kimlik";
import { veriVar } from "@/lib/kurum/veri";
import { izinli, type Is } from "@/lib/kurum/yetki";

export const metadata: Metadata = { title: "AD Center", robots: { index: false, follow: false }, alternates: { canonical: null } };
export const dynamic = "force-dynamic";

const TUM: Is[] = ["izle", "uyari", "tara", "kural", "kullanici", "denetim", "sil"];

export default async function Yonetim({ params }: { params: Promise<{ yol?: string[] }> }) {
  const yol = ((await params).yol ?? []).join("/");
  let k: Kimlik | null = null, ulasilmadi = !veriVar();
  try { k = await kimlik(); } catch (e) { console.error("oturum okunamadı:", (e as { code?: string })?.code ?? "bilinmeyen"); ulasilmadi = true; }
  if (!k) {
    return (
      <main className="yn-giris">
        <Link href="/" aria-label="AllData ana sayfa"><Logo /></Link>
        <div className="yn-kutu">
          <h1>AD Center</h1>
          {ulasilmadi ? <p role="alert">Veritabanına şu an ulaşılamıyor. Oturumunuz kapanmadı, birkaç dakika sonra sayfayı yenileyin.</p> : <GirisFormu />}
        </div>
        <p className="yn-yasal"><Link href="/yasal/aydinlatma-metni">KVKK aydınlatma metni</Link><Link href="/yasal/ad-center-kosullari">Kullanım koşulları</Link></p>
      </main>
    );
  }
  if (!BOLUMLER.some((b) => b.yol === yol)) notFound();
  const ben = { ad: k.ad, kurum: k.kurumAd, sube: k.subeAd, rol: k.rol, yapar: TUM.filter((i) => izinli(k, i)), platform: k.platform, kurucu: k.kurucu, destekte: k.destekte === true, mfaGerek: k.mfaGerek, destekBekliyor: k.destekBekliyor, silinecek: k.silinecek };
  const acik = gruplar(ben).flatMap((g) => g.bolum);
  if (!acik.some((b) => b.yol === yol)) redirect(k.mfaGerek ? "/yonetim/hesap" : k.platform ? "/yonetim" : "/yonetim/siem");
  return <Center yol={yol} ben={ben} />;
}
