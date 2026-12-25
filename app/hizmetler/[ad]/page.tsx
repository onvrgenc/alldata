import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Alt from "@/components/Alt";
import HizmetMenu, { Tablo } from "@/components/HizmetMenu";
import Ust from "@/components/Ust";
import { gorusme, HIZMETLER, RAPOR } from "@/lib/hizmetler";

type P = { params: Promise<{ ad: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => HIZMETLER.map((h) => ({ ad: h.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { ad } = await params;
  const h = HIZMETLER.find((x) => x.slug === ad);
  return { title: h?.ad, description: h?.tanim };
}

export default async function HizmetSayfasi({ params }: P) {
  const { ad } = await params;
  const h = HIZMETLER.find((x) => x.slug === ad);
  if (!h) notFound();
  const [tb, ta, tk, ts] = h.tablo;
  return (
    <>
      <Ust />
      <main id="icerik" className="hz">
        <section className="hz-bas dar"><div className="kap"><div>
          <p className="hz-iz"><Link href="/hizmetler">Güvenlik değerlendirme hizmetleri</Link><span>{h.ad}</span></p>
          <h1>{h.ad}</h1><p>{h.tanim}</p>
        </div></div></section>
        <div className="kap hz-ic">
          <HizmetMenu secili={h.slug} />
          <article>
            <section><h2>Hizmetin amacı</h2>{h.amac.map((a) => <p key={a}>{a}</p>)}</section>
            <section><h2>Kapsam</h2><Tablo ad="Kapsam" bas={["Alan", "İncelenen başlıklar"]} satir={h.kapsam} /></section>
            <section><h2>{tb}</h2><p>{ta}</p><Tablo ad={tb} bas={tk} satir={ts} /></section>
            <section><h2>Uygulama aşamaları</h2><Tablo ad="Uygulama aşamaları" bas={["Aşama", "Yapılan çalışma", "Çıktı"]} satir={h.asama.map(([a, b, c], i) => [`${i + 1}. ${a}`, b, c])} /></section>
            <section><h2>Teslim edilen belgeler</h2><Tablo ad="Teslim edilen belgeler" bas={["Belge", "İçerik"]} satir={h.teslim} />{h.slug === "sizma-testi" && <p className="hz-belge"><a href={RAPOR}>Örnek sızma testi raporu (PDF, 6 sayfa)</a></p>}</section>
            <section className="hz-ikili"><div><h2>Kurumdan beklenenler</h2><ul>{h.onkosul.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h2>Kapsam dışı</h2><ul>{h.disi.map((x) => <li key={x}>{x}</li>)}</ul></div></section>
            <section><h2>Esas alınan kaynaklar</h2><p>{h.referans.join(", ")}</p></section>
            <section className="hz-talep"><div><h2>Kapsam görüşmesi</h2><p>Hizmet ön görüşme aşamasındadır. Saha çalışmaları, ekip ve yeterlilik süreçlerinin tamamlanmasının ardından başlayacaktır.</p></div><a className="dugme" href={gorusme(h.ad)}>Görüşme talep edin</a></section>
          </article>
        </div>
      </main>
      <Alt />
    </>
  );
}
