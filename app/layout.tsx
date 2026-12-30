import type { Metadata, Viewport } from "next";
import "@fontsource-variable/ibm-plex-sans/wght.css";
import "@fontsource/ibm-plex-mono/latin-ext-400.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./stil.css";
import "./menu.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://alldata.com.tr"),
  alternates: { canonical: "./" },
  title: { default: "AllData: Kurumlar için siber güvenlik platformu", template: "%s | AllData" },
  description:
    "Web sitesi koruması, güvenlik duvarı ve ağ yönetimini tek platformda birleştirir. Kamu kurumları ve şirketler için Türkiye'de geliştiriliyor.",
};

export const viewport: Viewport = { themeColor: "#060d1f" };

/* Açılış yalnızca ana sayfada, oturumda bir kez ve hareket azaltma kapalıysa oynar. Takılırsa 8,5 sn sonra kalkar. */
const ACILIS = `try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("acilis")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.dataset.acilis="1";setTimeout(function(){delete d.dataset.acilis},8500)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: ACILIS }} /></head>
      <body>{children}</body>
    </html>
  );
}
