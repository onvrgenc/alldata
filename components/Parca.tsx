import Link from "next/link";

export function Cagri() {
  return (
    <section className="cagri"><div className="kap"><h2>Kurumunuzun ihtiyacını birlikte belirleyelim</h2><p>Erken kullanıcı kurumlarla görüşüyoruz. Mevcut altyapınızı anlatın, nereden başlayacağımızı konuşalım.</p><Link className="dugme beyaz" href="/iletisim">Görüşme isteyin</Link></div></section>
  );
}
export function SayfaBasi({ baslik, metin, children }: { baslik: string; metin: string; children?: React.ReactNode }) {
  return <section className="sayfa-basi"><div className="kap"><h1>{baslik}</h1><p>{metin}</p>{children}</div></section>;
}
