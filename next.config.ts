import type { NextConfig } from "next";
import { TUZAKLAR } from "./lib/siem/tur";

/* Sayfalar durağan üretildiği için Next.js'in satır içi betikleri nonce alamaz; bu yüzden 'unsafe-inline' gerekir. Dış kaynak ve çerçeve kapalıdır. */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    const urun = [["sur", "ad-waf"], ["gecit", "ad-firewall"], ["omurga", "ad-switch"], ["tarama", "ad-scanner"]].map(([a, b]) => ({ source: `/urunler/${a}`, destination: `/urunler/${b}`, permanent: true }));
    const cozum = ["belediyeler", "universiteler", "hastaneler", "tasra-teskilatlari", "sirketler"].map((a) => ({ source: `/cozumler/${a}`, destination: "/cozumler", permanent: true }));
    return [...urun, ...cozum, { source: "/kurulum", destination: "/sorular", permanent: true }];
  },
  async rewrites() {
    return { beforeFiles: TUZAKLAR.flatMap(([k, , yol]) => yol.map((source) => ({ source, destination: `/tuzak/${k}` }))), afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
