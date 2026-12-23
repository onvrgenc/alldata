import Link from "next/link";

const DUVAR = [
  { slug: "sur", ad: "Sur", ne: "Web ve internet kenarı", mod: ["DNS", "Hızlandırma", "DDoS sınırlama", "Web güvenlik duvarı"] },
  { slug: "gecit", ad: "Geçit", ne: "Güvenlik duvarı", mod: ["Trafik kuralları", "Saldırı engelleme", "VPN", "Şube bağlantısı"] },
  { slug: "omurga", ad: "Omurga", ne: "Ağ altyapısı", mod: ["Anahtarlar", "Wi-Fi", "Cihaz kimliği", "Ağ izleme"] },
];

/* [şerit, durduğu yer: 0 Sur, 1 Geçit, 2 Omurga, 3 kuruma ulaşır, gecikme] */
const AKIS: [number, number, number][] = [
  [0, 3, 0], [1, 0, 0.6], [2, 3, 1.8], [3, 1, 0.2], [4, 0, 2.4],
  [0, 0, 3.1], [1, 3, 3.6], [2, 2, 0.9], [3, 0, 4], [4, 3, 4.6], [3, 3, 2.9],
];

export default function Hat() {
  return (
    <div className="hatlar">
      <div className="uc">
        <h2>İnternet</h2>
        <ul><li>Vatandaş ve müşteri</li><li>Şubeler</li><li>Uzaktan çalışan</li><li className="kotu">Saldırgan</li></ul>
      </div>
      <div className="duvarlar">
        <div className="akis" aria-hidden="true">
          {AKIS.map(([s, d, g], i) => <i key={i} className={`k${d}`} style={{ "--s": s, animationDelay: `${-g}s` } as React.CSSProperties} />)}
        </div>
        {DUVAR.map((d) => (
          <Link key={d.slug} href={`/urunler/${d.slug}`} className="kule">
            <strong>{d.ad}</strong><span>{d.ne}</span>
            <ul>{d.mod.map((m) => <li key={m}>{m}</li>)}</ul>
          </Link>
        ))}
      </div>
      <div className="uc">
        <h2>Kurumunuz</h2>
        <ul><li>Web siteleri</li><li>Sunucular</li><li>Personel</li><li>Kamera ve yazıcılar</li></ul>
      </div>
      <div className="merkez">
        <strong>Tek merkez</strong>
        <span>Tek panel</span><span>Ortak kural</span><span>Birleşik olay kaydı</span><span>Zafiyet taraması</span>
      </div>
      <p className="hat-not"><i className="kirmizi" /> Durdurulan trafik <i className="cini" /> Geçen trafik</p>
    </div>
  );
}
