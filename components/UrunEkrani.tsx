import type { Urun } from "@/lib/urunler";

function Tablo({ bas, satir }: { bas: string[]; satir: [string, string, string, string, string][] }) {
  return (
    <table>
      <thead><tr>{bas.map((b) => <th key={b} scope="col">{b}</th>)}</tr></thead>
      <tbody>
        {satir.map(([a, b, c, d, s]) => (
          <tr key={a + b}><td>{a}</td><td>{b}</td><td>{c}</td><td><span className={`etiket ${s}`}>{d}</span></td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Tarama() {
  return (
    <>
      <div className="ekran-bas"><h3>4 açık kapatılmayı bekliyor</h3><span>128 varlık</span></div>
      <Tablo bas={["Varlık", "Bulgu", "Sorumlu", "Önem"]} satir={[
        ["basvuru.kurum.example", "Web sunucusu güncel değil", "Yazılım birimi", "Yüksek", "y"],
        ["10.20.1.14", "Dosya paylaşımı herkese açık", "Sistem birimi", "Yüksek", "y"],
        ["eposta.kurum.example", "Eski TLS sürümü açık", "Sistem birimi", "Orta", "o"],
        ["yazici-kat2", "Varsayılan parola kullanılıyor", "Destek birimi", "Orta", "o"],
        ["duyuru.kurum.example", "Güvenlik başlıkları eksik", "Yazılım birimi", "Kapandı", "i"],
      ]} />
    </>
  );
}

function Sur() {
  return (
    <>
      <div className="ekran-bas"><h3>Tek adresten 340 başarısız giriş durduruldu</h3><span>Sur açık</span></div>
      <Tablo bas={["Adres", "İstek", "Neden", "Karar"]} satir={[
        ["203.0.113.24", "/giris", "Çok sayıda parola denemesi", "Durduruldu", "y"],
        ["198.51.100.7", "/arama?q=", "Veritabanı komutu içeriyor", "Durduruldu", "y"],
        ["192.0.2.61", "/belge/yukle", "Dosya türü beklenmiyor", "İzleniyor", "o"],
        ["198.51.100.90", "/basvuru", "Kurallara uygun", "Geçti", "i"],
        ["192.0.2.18", "/duyurular", "Kurallara uygun", "Geçti", "i"],
      ]} />
    </>
  );
}

function Gecit() {
  return (
    <>
      <div className="ekran-bas"><h3>2 kural onayınızı bekliyor</h3><span>46 kural</span></div>
      <Tablo bas={["Kural", "Sahibi", "Biter", "Durum"]} satir={[
        ["Bakım firması, yedek sunucusuna bağlanabilir", "Sistem birimi", "30 Aralık", "Onay bekliyor", "o"],
        ["Misafir ağı, yazıcılara bağlanabilir", "Destek birimi", "Süresiz", "Onay bekliyor", "o"],
        ["Muhasebe, bordro sunucusuna bağlanabilir", "Mali işler", "Süresiz", "Açık", "i"],
        ["Şubeler, belge sistemine bağlanabilir", "Yazılım birimi", "1 Haziran", "Açık", "i"],
        ["Misafir ağı, iç ağa bağlanamaz", "Güvenlik", "Süresiz", "Açık", "i"],
      ]} />
    </>
  );
}

const D: [number, number, string, string?][] = [
  [300, 40, "Geçit"], [300, 125, "Ana anahtar"],
  [90, 215, "Kat 1"], [230, 215, "Kat 2"], [370, 215, "Kat 3", "k"], [510, 215, "Sunucu odası"],
];
function Omurga() {
  return (
    <>
      <div className="ekran-bas"><h3>Kat 3 anahtarı 12 dakikadır yanıt vermiyor</h3><span>61 cihaz</span></div>
      <svg viewBox="0 0 600 300" className="harita" role="img" aria-label="Ağ haritası. Kat 3 anahtarının bağlantısı kopuk, 23 kullanıcı etkileniyor.">
        <path d="M300 40V125M300 125V170H90V215M230 170V215M300 170H510V215" className="hat" />
        <path d="M370 170V215" className="hat kopuk" />
        {D.map(([x, y, ad, k]) => (
          <g key={ad} transform={`translate(${x} ${y})`} className={k ? "dugum kopuk" : "dugum"}>
            <rect x="-62" y="-19" width="124" height="38" />
            <text textAnchor="middle" y="5.5">{ad}</text>
          </g>
        ))}
        <text x="370" y="262" textAnchor="middle" className="etki">23 kullanıcı etkileniyor</text>
      </svg>
    </>
  );
}

const EKRAN = { tarama: Tarama, sur: Sur, gecit: Gecit, omurga: Omurga };

export default function UrunEkrani({ slug }: { slug: Urun["slug"] }) {
  const E = EKRAN[slug];
  return <div className="ekran"><E /></div>;
}
