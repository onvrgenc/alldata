import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Panel tanıtımı", robots: { index: false } };

const MENU = ["Durum", "Olaylar", "Varlıklar", "Kurallar", "Raporlar", "Kullanıcılar"];

const KATMAN = [
  ["Sur", "14 uygulama korunuyor", "Çalışıyor", "iyi"],
  ["Geçit", "2 kural değişikliği sırada", "Onay bekliyor", "dikkat"],
  ["Omurga", "1 anahtar 12 dakikadır yanıt vermiyor", "Arıza", "kotu"],
];

const OLAY = [
  ["22:47", "Kat 3 anahtarı yanıt vermiyor", "sw-kat3.kurum.example", "Omurga", "Yüksek", "Cihazın elektriğini kontrol edin"],
  ["22:31", "Tek adresten 340 başarısız giriş", "203.0.113.24", "Sur", "Yüksek", "Engellendi, işlem gerekmiyor"],
  ["21:58", "Mesai dışında yönetici girişi", "o.yilmaz", "Geçit", "Orta", "Kullanıcıya doğrulatın"],
  ["20:15", "Sertifika 9 gün sonra bitiyor", "basvuru.kurum.example", "Sur", "Orta", "Yenilemeyi başlatın"],
  ["18:02", "Ağda yeni cihaz görüldü", "10.20.4.118", "Omurga", "Düşük", "Envantere ekleyin"],
];

/* 24 saatlik engellenen istek sayısı (örnek) */
const SAAT = [12, 9, 7, 6, 5, 8, 14, 22, 41, 48, 44, 39, 36, 42, 47, 45, 38, 31, 27, 24, 33, 86, 118, 52];

export default function Panel() {
  const enCok = Math.max(...SAAT);
  return (
    <div className="panel">
      <p className="ornek">Tanıtım ekranı. Buradaki bütün veriler örnektir. <Link href="/">Siteye dönün</Link></p>
      <aside>
        <Logo />
        <nav aria-label="Panel menüsü">
          {MENU.map((m, i) => <span key={m} className={i === 0 ? "secili" : ""} aria-current={i === 0 ? "page" : undefined}>{m}</span>)}
        </nav>
      </aside>
      <main>
        <h1>İki konu sizi bekliyor</h1>
        <p className="ozet">Kat 3 anahtarı yanıt vermiyor ve iki kural değişikliği onayınızda.</p>

        <section className="katmanlar" aria-label="Katman durumu">
          {KATMAN.map(([ad, m, d, s]) => (
            <div key={ad} className={s}>
              <h2>{ad}</h2>
              <strong>{d}</strong>
              <p>{m}</p>
            </div>
          ))}
        </section>

        <section className="grafik">
          <h2>Son 24 saatte engellenen istekler</h2>
          <p>En yoğun saat 22:00, 118 istek.</p>
          <div className="cubuklar" role="img" aria-label="Saatlik engellenen istekler. En yüksek değer saat 22:00'de 118.">
            {SAAT.map((v, i) => <i key={i} className={v === enCok ? "tepe" : ""} style={{ height: `${(v / enCok) * 100}%` }} />)}
          </div>
          <div className="eksen" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
        </section>

        <section className="olaylar">
          <h2>Son olaylar</h2>
          <ul>
            {OLAY.map(([s, b, k, kat, o, y]) => (
              <li key={s}>
                <time>{s}</time>
                <div><h3>{b}</h3><p>{k}, {kat}</p></div>
                <span className={`onem ${o === "Yüksek" ? "y" : o === "Orta" ? "o" : ""}`}>{o}</span>
                <p className="yap">{y}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
