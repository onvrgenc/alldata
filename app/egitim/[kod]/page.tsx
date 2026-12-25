import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import { Seviye } from "@/components/Katalog";
import Oltalama from "@/components/Oltalama";
import Ust from "@/components/Ust";
import { alanBul, onKayit, PROGRAMLAR, saat } from "@/lib/egitim";
import { urunBul } from "@/lib/urunler";

type P = { params: Promise<{ kod: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PROGRAMLAR.map((p) => ({ kod: p.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { kod } = await params;
  const p = PROGRAMLAR.find((x) => x.slug === kod);
  return { title: p?.ad, description: p?.ozet };
}

export default async function ProgramSayfasi({ params }: P) {
  const { kod } = await params;
  const p = PROGRAMLAR.find((x) => x.slug === kod);
  if (!p) notFound();
  const yol = PROGRAMLAR.filter((x) => x.alan === p.alan);
  return (
    <>
      <Ust />
      <main id="icerik">
        <section className="sayfa-basi program"><div className="kap">
          <p className="pr-yol"><Link href="/egitim">AllData Akademi</Link><span>{alanBul(p.alan).ad}</span></p>
          <h1>{p.ad}</h1><p>{p.ozet}</p>
        </div></section>
        <section className="pr-govde"><div className="kap">
          <div>
            <h2>Program sonunda</h2>
            <ul className="pr-kazanim">{p.kazanim.map((k) => <li key={k}>{k}</li>)}</ul>
            <h2>Müfredat</h2>
            <ol className="pr-modul">{p.modul.map(([a, s, m]) => <li key={a}><div><h3>{a}</h3><p>{m}</p></div><span>{s} saat</span></li>)}</ol>
            {p.lab && <div className="pr-lab"><h2>Laboratuvar</h2><p>{p.lab}</p></div>}
          </div>
          <aside>
            <dl>
              <div><dt>Program kodu</dt><dd><code>{p.kod}</code></dd></div>
              <div><dt>Seviye</dt><dd><Seviye s={p.seviye} /></dd></div>
              <div><dt>Süre</dt><dd>{saat(p)} saat</dd></div>
              <div><dt>Kimler için</dt><dd>{alanBul(p.alan).kim}</dd></div>
              <div><dt>Ön koşul</dt><dd>{p.on}</dd></div>
              {p.urun.length > 0 && <div><dt>Kullanılan ürünler</dt><dd>{p.urun.map((u) => <Link key={u} href={`/urunler/${u}`}>{urunBul(u).ad}</Link>)}</dd></div>}
            </dl>
            <a className="dugme" href={onKayit(p)}>Ön kayıt yaptırın</a>
            <p>Program hazırlanıyor. Tarih kesinleşince ön kayıt yaptıranlara yazacağız.</p>
          </aside>
        </div></section>
        {p.slug === "guvenlik-farkindaligi" && <section className="olta-bolum"><div className="kap"><div className="bas"><h2>Programdan bir uygulama</h2><p>Bu sahte e-postada beş uyarı işareti var. Şüphelendiğiniz yere dokunun.</p></div><Oltalama /></div></section>}
        <nav className="pr-diger" aria-label="Bu alandaki programlar"><div className="kap"><h2>Bu alandaki öğrenme yolu</h2><div>{yol.map((x) => <Link key={x.kod} href={`/egitim/${x.slug}`} aria-current={x === p ? "page" : undefined}><Seviye s={x.seviye} /><strong>{x.ad}</strong><span>{x.kod}, {saat(x)} saat</span></Link>)}</div></div></nav>
      </main>
      <Alt />
    </>
  );
}
