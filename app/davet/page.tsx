import type { Metadata } from "next";
import Link from "next/link";
import DavetFormu from "@/components/DavetFormu";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Hesabınızı açın", robots: { index: false, follow: false }, referrer: "no-referrer", alternates: { canonical: null } };

export default function Davet() {
  return <main className="yn-giris"><Link href="/" aria-label="AllData ana sayfa"><Logo /></Link><div className="yn-kutu"><DavetFormu /></div></main>;
}
