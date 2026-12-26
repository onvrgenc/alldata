import type { MetadataRoute } from "next";
import { COZUMLER } from "@/lib/cozumler";
import { PROGRAMLAR } from "@/lib/egitim";
import { HAKKIMIZDA } from "@/lib/hakkimizda";
import { HIZMETLER } from "@/lib/hizmetler";
import { URUNLER } from "@/lib/urunler";

/* Panel tanıtımı arama motorlarına kapalı olduğu için burada yok. */
export default function sitemap(): MetadataRoute.Sitemap {
  const yollar = [
    "", "/urunler", "/cozumler", "/hizmetler", "/egitim", "/yol-haritasi", "/sorular", "/iletisim",
    ...HAKKIMIZDA.map((h) => h.yol),
    ...URUNLER.map((u) => `/urunler/${u.slug}`),
    ...COZUMLER.map((c) => `/cozumler/${c.slug}`),
    ...HIZMETLER.map((h) => `/hizmetler/${h.slug}`),
    ...PROGRAMLAR.map((p) => `/egitim/${p.slug}`),
  ];
  return [...new Set(yollar)].map((y) => ({ url: `https://alldata.com.tr${y}` }));
}
