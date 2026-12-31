import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import Minik from "@/components/Minik";
import Ust from "@/components/Ust";
import { DERIN, ek, konu, konuMaddeleri, madde, MADDELER } from "@/lib/bilgi";
import { URUNLER } from "@/lib/urunler";
import "../bilgi.css";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => MADDELER.map((x) => ({ slug: x.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const x = madde((await params).slug); return x ? { title: `${x.ad} nedir?`, description: x.tanim } : {}; }

export default async function MaddeSayfasi({ params }: P) {
  const x = madde((await params).slug); if (!x) notFound();
  const [ornek, yanlis, dogru, s1, y1, s2, y2] = ek(x.slug), k = konu(x.konu)!, dr = DERIN[x.slug], Liste = dr?.sira ? "ol" : "ul", i = MADDELER.indexOf(x), once = MADDELER[i - 1], sonra = MADDELER[i + 1], olay = x.konu === "olay", urun = URUNLER.filter((u) => x.urun.includes(u.slug));
  /* Madde ilgililerin en az birinde geçmese bile, onu gösteren maddeler de bağlı sayılır. */
  const bagli = [...new Set([...x.ilgili, ...MADDELER.filter((y) => y.ilgili.includes(x.slug)).map((y) => y.slug)])].slice(0, 8).map((s) => madde(s)!);
  const ld = { "@context": "https://schema.org", "@type": "DefinedTerm", name: x.ad, alternateName: x.en, description: x.tanim, inLanguage: "tr", url: `https://alldata.com.tr/bilgi-bankasi/${x.slug}`, inDefinedTermSet: "https://alldata.com.tr/bilgi-bankasi" };
  return (
    <>
      <Ust />
      <main id="icerik">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <article>
          <header className="sayfa-basi bb-mbas"><div className="kap">
            <nav aria-label="Konum" className="bb-iz"><Link href="/bilgi-bankasi">Bilgi bankası</Link><Link href={`/bilgi-bankasi/konu/${k.kod}`}>{k.ad}</Link></nav>
            <h1>{x.ad}</h1>{x.en !== x.ad && <p className="bb-en" lang="en">{x.en}</p>}<p>{x.tanim}</p>
          </div></header>
          <div className="kap bb-madde">
            <div className="bb-metin">
              <section><h2>{olay ? "Ne oldu?" : x.konu === "mevzuat" && !["usom", "kritik-altyapi", "veri-ihlali"].includes(x.slug) ? "Ne düzenler?" : "Nasıl işler?"}</h2><p>{x.nasil}</p></section>
              {dr && <section><h2>{dr.baslik}</h2><Liste className="bb-derin">{dr.satir.map(([a, m]) => <li key={a}><h3>{a}</h3><p>{m}</p></li>)}</Liste></section>}
              <section className={olay ? undefined : "bb-ornek"}><h2>{olay ? "Neyi değiştirdi?" : "Bir örnek"}</h2><p>{ornek}</p></section>
              {x.anla.length > 0 && <section><h2>{x.konu === "saldiri" || x.konu === "zararli" ? "Belirtileri" : "Dikkat edilecek işaretler"}</h2><ul className="bb-isaret">{x.anla.map((a) => <li key={a}>{a}</li>)}</ul></section>}
              <section><h2>{olay ? "Çıkarılacak dersler" : "Ne yapılmalı?"}</h2><ul className="bb-yap">{x.korun.map((a) => <li key={a}>{a}</li>)}</ul></section>
              <section><h2>Doğru bilinen yanlış</h2><dl className="bb-yanlis"><div><dt>Sanılan</dt><dd>{yanlis}</dd></div><div><dt>Gerçek</dt><dd>{dogru}</dd></div></dl></section>
              <section><h2>Sık sorulanlar</h2>{[[s1, y1], [s2, y2]].map(([s, y]) => <div key={s} className="bb-soru"><h3>{s}</h3><p>{y}</p></div>)}</section>
              {x.kaynak && <section><h2>Kaynaklar</h2><ul className="bb-kaynak">{x.kaynak.map(([a, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{a}</a></li>)}</ul></section>}
              {x.konu === "mevzuat" && <p className="bb-not">Bu madde genel bilgilendirme içindir, hukuki görüş değildir. Mevzuat değişebilir, karar vermeden önce resmî metni kontrol edin.</p>}
            </div>
            <aside>
              <h2>Bağlantılı maddeler</h2>
              <svg viewBox="0 0 320 170" className="bb-yakin" aria-hidden="true">{bagli.map((y, j) => { const a = (j / bagli.length) * Math.PI * 2 - 1.2, px = 160 + Math.cos(a) * 118, py = 85 + Math.sin(a) * 62; return <g key={y.slug} style={{ animationDelay: `${j * 90}ms` }}><line x1="160" y1="85" x2={px.toFixed(1)} y2={py.toFixed(1)} /><circle cx={px.toFixed(1)} cy={py.toFixed(1)} r={x.konu === y.konu ? 9 : 6} /></g>; })}<circle cx="160" cy="85" r="15" className="orta" /></svg>
              <ul>{bagli.map((y) => <li key={y.slug}><Link href={`/bilgi-bankasi/${y.slug}`}><strong>{y.ad}</strong>{konu(y.konu)!.ad}</Link></li>)}</ul>
              {urun.length > 0 && <><h2>İlgili ürünler</h2><ul className="bb-urun">{urun.map((u) => <li key={u.slug}><Link href={`/urunler/${u.slug}`}><Minik slug={u.slug} /><span><strong>{u.ad}</strong>{u.tur}</span></Link></li>)}</ul></>}
            </aside>
          </div>
        </article>
        <nav className="kap bb-gec" aria-label="Komşu maddeler">{once ? <Link href={`/bilgi-bankasi/${once.slug}`}><span>Önceki madde</span><strong>{once.ad}</strong></Link> : <i />}<Link href={`/bilgi-bankasi/konu/${k.kod}`}><span>{k.ad}</span><strong>{konuMaddeleri(k.kod).length} maddenin tamamı</strong></Link>{sonra ? <Link href={`/bilgi-bankasi/${sonra.slug}`}><span>Sonraki madde</span><strong>{sonra.ad}</strong></Link> : <i />}</nav>
      </main>
      <Alt />
    </>
  );
}
