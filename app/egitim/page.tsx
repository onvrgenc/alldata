import type { Metadata } from "next";
import Link from "next/link";
import Alt from "@/components/Alt";
import Ikon from "@/components/Ikon";
import Katalog from "@/components/Katalog";
import Laboratuvar from "@/components/Laboratuvar";
import Ust from "@/components/Ust";
import { ALANLAR, onKayit, PROGRAMLAR, saat, SEVIYE } from "@/lib/egitim";

export const metadata: Metadata = { title: "AllData Akademi", description: "Ağ güvenliği, web güvenliği, güvenlik operasyonu ve yönetim alanlarında uygulamalı siber güvenlik eğitim programları." };

const BELGE = [
  ["Operatör", "Temel seviye", "Günlük izleme ve temel yönetim işlerini yapabildiğini gösterir.", "Çevrim içi test"],
  ["Uzman", "Uygulama seviyesi", "Kurulum, kural yazma ve olay müdahalesini tek başına yürütebildiğini gösterir.", "Test ve laboratuvar sınavı"],
  ["Mimar", "Uzmanlık seviyesi", "Bir kurumun güvenlik yapısını baştan tasarlayabildiğini gösterir.", "Laboratuvar sınavı ve proje savunması"],
];
const BICIM = [
  ["Kurumda sınıf eğitimi", "Eğitmen kurumunuza gelir, örnekler kendi yapınıza göre seçilir."],
  ["Canlı çevrim içi", "Küçük gruplarla, eğitmen eşliğinde ve laboratuvar erişimiyle."],
  ["Kendi hızında", "Kayıtlı dersler ve otomatik değerlendirilen uygulamalar."],
];

export default function Akademi() {
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="sayfa-basi akademi"><div className="kap">
          <div>
            <h1>AllData Akademi</h1>
            <p>Kurumların siber güvenlik ekiplerini yetiştirmek için hazırlanan uygulamalı eğitim programları.</p>
            <div className="ak-dugme"><a className="dugme" href={onKayit()}>Kurumsal eğitim isteyin</a></div>
            <p className="ak-durum">Programlar hazırlanıyor. İlk gruplar için ön kayıt alıyoruz.</p>
          </div>
          <ul>{ALANLAR.map((a) => <li key={a.kod}><Ikon ad={a.ikon} /><div><strong>{a.ad}</strong><span>{a.kim}</span></div></li>)}</ul>
        </div></section>

        <section className="ak-yol"><div className="kap">
          <div className="bas"><h2>Öğrenme yolları</h2><p>Her alan üç seviyeden oluşur. Deneyiminize uygun yerden başlayabilirsiniz.</p></div>
          <div className="yol-tablo">
            <div className="yol-bas" aria-hidden="true"><span />{SEVIYE.map((s) => <span key={s}>{s}</span>)}</div>
            {ALANLAR.map((a) => (
              <div key={a.kod} className="yol-sira"><h3><Ikon ad={a.ikon} />{a.ad}</h3>{PROGRAMLAR.filter((p) => p.alan === a.kod).map((p) => <Link key={p.kod} href={`/egitim/${p.slug}`}><code>{p.kod}</code><strong>{p.ad}</strong><span>{saat(p)} saat</span></Link>)}</div>
            ))}
          </div>
        </div></section>

        <section className="ak-lab"><div className="kap">
          <div className="bas"><h2>Anlatılan her konu laboratuvarda denenir</h2><p>Teknik programlarda her katılımcıya kendi sanal ağı açılacak. Saldırı gerçek sistemlere dokunmadan yaşanacak, müdahale adım adım değerlendirilecek.</p></div>
          <Laboratuvar />
        </div></section>

        <section className="ak-katalog"><div className="kap"><div className="bas"><h2>Program kataloğu</h2></div><Katalog /></div></section>

        <section className="ak-belge"><div className="kap">
          <div className="bas"><h2>Sertifika yolu</h2><p>Sınavı geçen katılımcı AllData sertifikası alacak. Bu, AllData&apos;nın kendi yeterlilik belgesidir. Resmî bir diploma veya meslek belgesi yerine geçmez.</p></div>
          <ol>{BELGE.map(([a, s, m, t], i) => <li key={a}><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M25 55H9V38H5V26h4V9h17V5h12v4h17v17h4v12h-4v17H39" />{Array.from({ length: i + 1 }, (_, k) => <rect key={k} x={27 - i * 6 + k * 12} y="27" width="10" height="10" />)}</svg><h3>{a}</h3><p className="ak-sev">{s}</p><p>{m}</p><p className="ak-sinav">{t}</p></li>)}</ol>
        </div></section>

        <section className="secenek ak-bicim"><div className="kap"><h2>Eğitim biçimleri</h2><dl>{BICIM.map(([a, m]) => <div key={a}><dt>{a}</dt><dd>{m}</dd></div>)}</dl></div></section>

        <section className="cagri"><div className="kap"><h2>Ekibiniz için program oluşturalım</h2><p>Katılımcı sayısını ve ekibin görevlerini yazın, uygun programları ve sırayı birlikte belirleyelim.</p><a className="dugme beyaz" href={onKayit()}>Kurumsal eğitim isteyin</a></div></section>
      </main>
      <Alt />
    </>
  );
}
