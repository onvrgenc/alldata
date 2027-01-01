"use client";

import { useEffect, useState, type FormEvent } from "react";

async function iste(g: object) { try { const r = await fetch("/davet/kabul", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g) }); return await r.json(); } catch { return { hata: "Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin." }; } }

/* Bağlantıdaki kod adresin # bölümünde durur, sunucu kayıtlarına düşmez. */
export default function DavetFormu() {
  const [j, setJ] = useState(""), [d, setD] = useState<{ ad: string; giris: string; kurum: string } | null>(null), [hata, setHata] = useState(""), [bekle, setBekle] = useState(false);
  useEffect(() => { const k = location.hash.slice(1); setJ(k); void iste({ jeton: k }).then((y) => (y.hata ? setHata(y.hata) : setD(y))); }, []);
  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget), s = String(f.get("sifre"));
    if (s !== f.get("tekrar")) return setHata("İki parola aynı değil.");
    setBekle(true); const y = await iste({ jeton: j, sifre: s });
    if (y.hata) { setBekle(false); return setHata(y.hata); }
    location.replace("/yonetim/hesap");
  }
  if (!d) return <><h1>Hesabınızı açın</h1><p role="status">{hata || "Davet kontrol ediliyor"}</p></>;
  return (
    <><h1>{d.kurum}</h1><p className="yn-acik">{d.ad}, AD Center hesabınız için bir parola belirleyin.</p>
      <form className="form" onSubmit={gonder}>
        <label>Kullanıcı adı<input name="ad" value={d.giris} readOnly autoComplete="username" /></label>
        <label>Yeni parola<input name="sifre" type="password" required minLength={12} maxLength={200} autoComplete="new-password" aria-describedby="kural" /></label>
        <label>Yeni parola, tekrar<input name="tekrar" type="password" required autoComplete="new-password" /></label>
        <p id="kural">En az 12 karakter. Birkaç kelimelik bir cümle hem güçlü hem akılda kalıcıdır.</p>
        <p>Hesabınız için işlenen bilgiler <a href="/yasal/aydinlatma-metni" target="_blank">aydınlatma metninde</a>, kurallar <a href="/yasal/ad-center-kosullari" target="_blank">kullanım koşullarında</a> yazar.</p>
        <p className="yn-hata" role="alert">{hata}</p>
        <button className="dugme" type="submit" disabled={bekle}>{bekle ? "Hesap açılıyor" : "Hesabı açın"}</button>
      </form></>
  );
}
