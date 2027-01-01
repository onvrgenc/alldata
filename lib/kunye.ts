/* Sitenin yasal kimliği. Bütün yasal metinler ve iletişim sayfası buradan okur.
   Boş bırakılan alan sitede "henüz yok" diye görünmez, yalnızca satırı gizlenir; şirket kurulunca unvan, adres ve numaralar buraya yazılır. */
export const KUNYE = {
  ad: "Onur Genç", // gerçek kişinin adı soyadı ya da şirket unvanı
  sirket: false,
  adres: "",
  telefon: "",
  mersis: "",
  kep: "",
  eposta: "info@alldata.com.tr",
};
export const sorumlu = KUNYE.ad ? (KUNYE.sirket ? KUNYE.ad : `AllData girişimini yürüten ${KUNYE.ad}`) : "AllData girişimi";
export const kunyeSatir = (): [string, string][] => ([
  [KUNYE.sirket ? "Unvan" : "Siteyi yürüten", KUNYE.ad], ["Hukuki durum", KUNYE.sirket ? "" : "Girişim aşamasında, şirket henüz kurulmadı"], ["Adres", KUNYE.adres], ["Telefon", KUNYE.telefon], ["MERSİS", KUNYE.mersis], ["KEP", KUNYE.kep], ["E-posta", KUNYE.eposta], ["Barındırma", "Vercel Inc., ABD (vercel.com)"],
] as [string, string][]).filter(([, d]) => d);
