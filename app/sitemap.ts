import type { MetadataRoute } from "next";
import { KONULAR, MADDELER } from "@/lib/bilgi";
import { COZUMLER } from "@/lib/cozumler";
import { PROGRAMLAR } from "@/lib/egitim";
import { HAKKIMIZDA } from "@/lib/hakkimizda";
import { HIZMETLER } from "@/lib/hizmetler";
import { METINLER } from "@/lib/yasal";
import { URUNLER } from "@/lib/urunler";

/* Panel tanıtımı arama motorlarına kapalı olduğu için burada yok. */
export default function sitemap(): MetadataRoute.Sitemap {
  const yollar = [
    "", "/urunler", "/cozumler", "/hizmetler", "/egitim", "/bilgi-bankasi", "/bilgi-bankasi/sozluk", "/yol-haritasi", "/sorular", "/iletisim", "/yasal",
    ...METINLER.map((m) => `/yasal/${m.slug}`),
    ...HAKKIMIZDA.map((h) => h.yol),
    ...URUNLER.map((u) => `/urunler/${u.slug}`),
    ...COZUMLER.map((c) => `/cozumler/${c.slug}`),
    ...HIZMETLER.map((h) => `/hizmetler/${h.slug}`),
    ...KONULAR.map((k) => `/bilgi-bankasi/konu/${k.kod}`),
    ...MADDELER.map((m) => `/bilgi-bankasi/${m.slug}`),
    ...PROGRAMLAR.map((p) => `/egitim/${p.slug}`),
  ];
  return [...new Set(yollar)].map((y) => ({ url: `https://alldata.com.tr${y}` }));
}
