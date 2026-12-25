import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    const urun = [["sur", "ad-waf"], ["gecit", "ad-firewall"], ["omurga", "ad-switch"], ["tarama", "ad-scanner"]].map(([a, b]) => ({ source: `/urunler/${a}`, destination: `/urunler/${b}`, permanent: true }));
    const cozum = ["belediyeler", "universiteler", "hastaneler", "tasra-teskilatlari", "sirketler"].map((a) => ({ source: `/cozumler/${a}`, destination: "/cozumler", permanent: true }));
    return [...urun, ...cozum, { source: "/kurulum", destination: "/sorular", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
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
