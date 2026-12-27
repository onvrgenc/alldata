"use client";

import { useActionState } from "react";
import { sorgula, type KarneDurumu } from "@/app/yonetim/islem";
import type { Karne, Sonuc } from "@/lib/karne/puan";

const SOZ: Record<Sonuc, string> = { iyi: "Tamam", orta: "İyileştirin", kotu: "Eksik", olculemedi: "Ölçülemedi", bilgi: "Bilgi" };

export default function KarnePaneli() {
  const [d, gonder, bekliyor] = useActionState<KarneDurumu, FormData>(sorgula, {});
  return (
    <>
      <section className="kr-sor">
        <h1>Alan Adı Güvenlik Karnesi</h1>
        <p>Yalnızca herkese açık bilgilere bakar. Açık aramaz, saldırı denemez. Sorgular kaydedilmez.</p>
        <form action={gonder}>
          <label htmlFor="alan">Alan adı</label>
          <div><input id="alan" name="alan" required placeholder="kurum.com.tr" defaultValue={d.girdi} key={d.girdi} inputMode="url" autoCapitalize="none" autoComplete="off" spellCheck={false} /><button className="dugme" type="submit" disabled={bekliyor}>{bekliyor ? "Ölçülüyor" : "Karneyi çıkarın"}</button></div>
        </form>
        <p className="yn-hata" role="alert">{bekliyor ? "" : d.hata}</p>
      </section>
      {d.karne && <div aria-busy={bekliyor} className={bekliyor ? "kr-eski" : undefined}><Rapor k={d.karne} /></div>}
    </>
  );
}

function Rapor({ k }: { k: Karne }) {
  const eksik = k.gruplar.flatMap((g) => g.madde).filter((m) => m.sonuc === "kotu" || m.sonuc === "orta").sort((a, b) => b.tavan - b.puan - (a.tavan - a.puan));
  return (
    <article className="kr">
      <header className="kr-ozet">
        <div className="kr-not" data-not={k.not}><strong>{k.not}</strong>{k.not !== "?" && <span>100 üzerinden {k.puan}</span>}</div>
        <div>
          <h2>{k.alan}</h2>
          <p>{new Date(k.zaman).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" })} tarihinde ölçüldü. Site: {k.konak}</p>
          {k.kisit && <p className="kr-kisit">{k.kisit}</p>}
          <dl>{k.gruplar.map((g) => <div key={g.ad}><dt>{g.ad}</dt><dd>{g.tavan ? <><i style={{ width: `${(g.puan / g.tavan) * 100}%` }} /><b>{g.puan}/{g.tavan}</b></> : <b>Ölçülemedi</b>}</dd></div>)}</dl>
        </div>
      </header>
      {eksik.length > 0 && <section className="kr-once"><h3>Önce bunları düzeltin</h3><ol>{eksik.slice(0, 3).map((m) => <li key={m.ad}><strong>{m.ad}</strong> {m.cozum}</li>)}</ol></section>}
      {k.gruplar.map((g) => (
        <section key={g.ad} className="kr-grup"><h3>{g.ad}</h3>
          <ul>{g.madde.map((m) => (
            <li key={m.ad}><em data-s={m.sonuc}>{SOZ[m.sonuc]}</em><div><h4>{m.ad}</h4><p>{m.durum}</p>{m.anlam && <p className="kr-anlam">{m.anlam}</p>}{m.cozum && <p className="kr-cozum"><b>Çözüm:</b> {m.cozum}</p>}</div></li>
          ))}</ul>
        </section>
      ))}
      <footer><p>Bu karne sızma testi değildir. Yalnızca dışarıdan görülebilen ayarları değerlendirir, iyi bir not sistemin tümüyle güvenli olduğunu göstermez.</p><button type="button" className="dugme" onClick={() => print()}>Yazdırın veya PDF kaydedin</button></footer>
    </article>
  );
}
