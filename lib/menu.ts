import { COZUMLER } from "./cozumler";
import { HAKKIMIZDA } from "./hakkimizda";
import { HIZMETLER, RAPOR } from "./hizmetler";

/* Üst menünün yapısı. "yollar" hangi sayfalarda başlığın işaretli duracağını belirler. */
export type Oge = { yol: string; ad: string; kisa: string; dosya?: boolean };
export type Baslik = { kod: string; ad: string; ozet: string; giris: string; metin: string; hepsi: [yol: string, ad: string]; sahne: "dunya" | "harita" | "radar" | "yol" | "turkiye"; yollar: string[]; oge: Oge[] };

export const MENU: Baslik[] = [
  { kod: "urunler", ad: "Ürünler", ozet: "12 ürün, 4 grup", giris: "Ürünler", metin: "", hepsi: ["/urunler", "Bütün ürünler"], sahne: "dunya", yollar: ["/urunler", "/panel"], oge: [] },
  { kod: "cozumler", ad: "Çözümler", ozet: "İhtiyacınıza göre", giris: "İhtiyacınızdan başlayın", metin: "Hangi sorunu çözmek istediğinizi seçin, ona uygun ürünleri ve kurulum sırasını görün.", hepsi: ["/cozumler", "Bütün çözümler"], sahne: "harita", yollar: ["/cozumler"], oge: COZUMLER.map((c) => ({ yol: `/cozumler/${c.slug}`, ad: c.ad, kisa: c.kisa })) },
  { kod: "hizmetler", ad: "Hizmetler", ozet: "Güvenlik testleri ve eğitim", giris: "Savunmanızı sınayın", metin: "Açıkları saldırgandan önce bulan testler ve ekibinizi hazırlayan eğitimler.", hepsi: ["/hizmetler", "Bütün hizmetler"], sahne: "radar", yollar: ["/hizmetler", "/egitim"], oge: [...HIZMETLER.map((h) => ({ yol: `/hizmetler/${h.slug}`, ad: h.ad, kisa: h.kisa })), { yol: "/egitim", ad: "Eğitim", kisa: "Teknik ekip ve personel eğitimleri" }] },
  { kod: "kaynaklar", ad: "Kaynaklar", ozet: "Bilgi bankası, yol haritası, sorular", giris: "Okuyun, öğrenin, karşılaştırın", metin: "Siber güvenlik kavramlarını öğrenin, ürünlerin durumunu ve raporlarımızı inceleyin.", hepsi: ["/iletisim", "Sorunuzu iletin"], sahne: "yol", yollar: ["/bilgi-bankasi", "/yol-haritasi", "/sorular"], oge: [{ yol: "/bilgi-bankasi", ad: "Bilgi bankası", kisa: "Siber güvenliğin Türkçe ansiklopedisi" }, { yol: "/bilgi-bankasi/sozluk", ad: "Terimler sözlüğü", kisa: "Kısaltmalar ve kısa tanımlar" }, { yol: "/yol-haritasi", ad: "Yol haritası", kisa: "Hangi ürün, hangi aşamada" }, { yol: RAPOR, ad: "Örnek sızma testi raporu", kisa: "PDF, örnek verilerle hazırlandı", dosya: true }, { yol: "/sorular", ad: "Sık sorulanlar", kisa: "Kurulum, veri ve fiyat" }] },
  { kod: "kurumsal", ad: "Kurumsal", ozet: "Biz kimiz, kariyer, iletişim", giris: "Türkiye'de geliştiriliyor", metin: "AllData'yı kuran düşünceyi, çalışma ilkelerimizi ve bize ulaşma yollarını bulun.", hepsi: ["/iletisim", "İletişime geçin"], sahne: "turkiye", yollar: ["/hakkimizda", "/iletisim"], oge: [...HAKKIMIZDA.map((h) => ({ yol: h.yol, ad: h.ad, kisa: h.kisa })), { yol: "/iletisim", ad: "İletişim", kisa: "info@alldata.com.tr" }] },
];
