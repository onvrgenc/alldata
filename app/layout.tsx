import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/standard.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AllData: Kurumlar için siber güvenlik platformu", template: "%s | AllData" },
  description:
    "Açıkları bulan, saldırıları durduran ve ağınızı izleyen siber güvenlik platformu. Kamu kurumları ve şirketler için Türkiye'de geliştiriliyor.",
};

export const viewport: Viewport = { themeColor: "#0d3b45" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
