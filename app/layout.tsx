import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/standard.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AllData: Kurum ağları için koruma platformu", template: "%s | AllData" },
  description:
    "Web uygulamalarınızı, ağ geçidinizi ve iç ağınızı tek Türkçe panelden korumanız için Türkiye'de geliştiriliyor.",
};

export const viewport: Viewport = { themeColor: "#0d3b45" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
