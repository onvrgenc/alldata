"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import Logo from "@/components/Logo";
import { MODULLER, type Kontrol, type ModulKod, type Olay, type Rapor, type Varlik } from "@/lib/tarama/tur";

type Sinif = "yuksek" | "orta" | "dusuk" | "gecti" | "bilgi" | "olculemedi";
const SINIF: Record<Sinif, string> = { yuksek: "Yüksek", orta: "Orta", dusuk: "Düşük", gecti: "Geçti", bilgi: "Bilgi", olculemedi: "Ölçülemedi" };
const SIRA: Sinif[] = ["yuksek", "orta", "dusuk", "olculemedi", "bilgi", "gecti"];
const sinif = (k: Kontrol): Sinif => (k.sonuc === "kaldi" || k.sonuc === "uyari" ? (k.onem === "bilgi" ? "dusuk" : k.onem) : k.sonuc);
const modulAdi = (m: ModulKod) => MODULLER.find((x) => x.kod === m)!.ad;
const VARLIK: Record<Varlik["durum"], string> = { acik: "Yayında", yok: "Yanıt yok", kopuk: "Kopuk kayıt", ozel: "İç ağ adresi" };
const sn = (ms: number) => `${(ms / 1000).toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} sn`;

type ModulDurum = { durum: "bekliyor" | "basladi" | "bitti"; bas: number; son: number; kontrol: number; sorun: number };
type Satir = { m: ModulKod | "sistem"; ms: number; metin: string };
const BOS = Object.fromEntries(MODULLER.map((m) => [m.kod, { durum: "bekliyor", bas: 0, son: 0, kontrol: 0, sorun: 0 }])) as Record<ModulKod, ModulDurum>;

export default function Tarayici() {
  const [hedef, setHedef] = useState(""), [suruyor, setSuruyor] = useState(false), [hata, setHata] = useState("");
  const [modul, setModul] = useState(BOS), [gunluk, setGunluk] = useState<Satir[]>([]), [rapor, setRapor] = useState<Rapor | null>(null), [gecen, setGecen] = useState(0);
  const log = useRef<HTMLOListElement>(null);
  useEffect(() => { log.current?.scrollTo(0, log.current.scrollHeight); }, [gunluk]);
  useEffect(() => { if (!suruyor) return; const b = Date.now(), z = setInterval(() => setGecen(Date.now() - b), 100); return () => clearInterval(z); }, [suruyor]);

  function isle(o: Olay) {
    if (o.t === "gunluk") setGunluk((g) => [...g, o]);
    else if (o.t === "modul") setModul((m) => ({ ...m, [o.m]: o.durum === "basladi" ? { ...m[o.m], durum: "basladi", bas: o.ms } : { ...m[o.m], durum: "bitti", son: o.ms, kontrol: o.kontrol ?? 0, sorun: o.sorun ?? 0 } }));
    else if (o.t === "rapor") setRapor(o.rapor);
    else setHata(o.metin);
  }
  async function basla(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const alan = String(new FormData(e.currentTarget).get("alan") ?? "").trim();
    if (!alan || suruyor) return;
    setHedef(alan); setHata(""); setRapor(null); setGunluk([]); setModul(BOS); setGecen(0); setSuruyor(true);
    let bitti = false;
    try {
      const y = await fetch("/yonetim/tara", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ alan }) });
      if (y.status === 401) { location.reload(); return; }
      if (!y.ok || !y.body) { setHata(((await y.json().catch(() => null)) as { hata?: string } | null)?.hata ?? "Tarama başlatılamadı."); return; }
      const oku = y.body.pipeThrough(new TextDecoderStream()).getReader(); let ara = "";
      for (;;) {
        const { value, done } = await oku.read();
        if (done) break;
        const p = (ara + value).split("\n"); ara = p.pop()!;
        for (const s of p) if (s) { const o = JSON.parse(s) as Olay; if (o.t === "rapor" || o.t === "hata") bitti = true; isle(o); }
      }
      if (!bitti) setHata("Bağlantı tarama bitmeden kesildi. Yeniden deneyin.");
    } catch { setHata("Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin."); }
    finally { setSuruyor(false); }
  }

  const biten = MODULLER.filter((m) => modul[m.kod].durum === "bitti").length, basladi = gunluk.length > 0;
  return (
    <>
      <section className="sc-sor">
        <h1>Dış güvenlik taraması</h1>
        <p>Bir alan adının internetten görünen güvenlik durumunu ölçer. Herkese açık kayıtlara ve ana sayfaya bakar, açık denemesi yapmaz.</p>
        <form className="sc-form" onSubmit={basla}>
          <input name="alan" required aria-label="Alan adı" placeholder="kurum.com.tr" inputMode="url" autoCapitalize="none" autoComplete="off" spellCheck={false} />
          <button className="dugme" type="submit" disabled={suruyor}>{suruyor ? "Taranıyor" : "Taramayı başlatın"}</button>
        </form>
        <p className="yn-hata" role="alert">{hata}</p>
      </section>

      {!basladi && !suruyor && (
        <section className="sc-kapsam">
          <h2>Taramanın kapsamı</h2>
          <dl>{MODULLER.map((m) => <div key={m.kod}><dt>{m.ad}</dt><dd>{m.aciklama}</dd></div>)}</dl>
          <div className="sc-kilit"><h3>Derin tarama, alan adı doğrulaması ister</h3><p>Açık bırakılmış dosyalar, açık kapılar ve bilinen zafiyetler yalnızca sahibi DNS kaydıyla onaylanan alan adlarında taranacak. Bu bölüm hazırlanıyor.</p></div>
        </section>
      )}

      {(suruyor || (basladi && !rapor)) && (
        <section className="sc-calis" aria-label="Tarama ilerlemesi">
          <div className="sc-cubuk"><strong>{hedef}</strong><span>{biten}/{MODULLER.length} modül, {sn(gecen)}</span><i style={{ width: `${(biten / MODULLER.length) * 100}%` }} /></div>
          <ul className="sc-moduller">{MODULLER.map((m) => { const d = modul[m.kod]; return (
            <li key={m.kod} data-d={d.durum} data-sorun={d.sorun ? 1 : undefined}><i className="sc-im" /><span>{m.ad}</span><span>{d.durum === "bitti" ? `${d.sorun ? `${d.sorun} bulgu` : "Temiz"}, ${sn(d.son - d.bas)}` : d.durum === "basladi" ? "Taranıyor" : "Bekliyor"}</span></li>
          ); })}</ul>
          <ol className="sc-gunluk" ref={log} tabIndex={0} aria-label="Tarama kaydı">{gunluk.map((g, i) => <li key={i}><span>{(g.ms / 1000).toFixed(2)}</span><span>{g.m}</span><span>{g.metin}</span></li>)}</ol>
        </section>
      )}
      {rapor && !suruyor && <Sonuc key={rapor.zaman} r={rapor} gunluk={gunluk} />}
    </>
  );
}

const SEKME = ["Özet", "Bulgular", "Varlıklar", "Teknik bilgi", "Tarama kaydı"] as const;

function Sonuc({ r, gunluk }: { r: Rapor; gunluk: Satir[] }) {
  const [sekme, setSekme] = useState<(typeof SEKME)[number]>("Özet"), [suz, setSuz] = useState<Sinif | "hepsi">("hepsi");
  const kok = useRef<HTMLElement>(null);
  const say = (s: Sinif) => r.kontroller.filter((k) => sinif(k) === s).length;
  const sirali = [...r.kontroller].sort((a, b) => SIRA.indexOf(sinif(a)) - SIRA.indexOf(sinif(b)) || b.tavan - b.puan - (a.tavan - a.puan) || a.kod.localeCompare(b.kod));
  const isler = sirali.filter((k) => k.sonuc === "kaldi" || k.sonuc === "uyari").slice(0, 5);

  function indir() {
    const u = URL.createObjectURL(new Blob([JSON.stringify(r, null, 2)], { type: "application/json" })), a = document.createElement("a");
    a.href = u; a.download = `${r.alan}-guvenlik-raporu.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  function yazdir() {
    flushSync(() => setSuz("hepsi"));
    const l = [...kok.current!.querySelectorAll("details")], eski = l.map((d) => d.open);
    l.forEach((d) => { d.open = true; }); print(); l.forEach((d, i) => { d.open = eski[i]; });
  }

  return (
    <article className="sc-rapor" ref={kok}>
      <div className="sc-kagit"><Logo /><span>AD Scanner dış güvenlik raporu</span></div>
      <header className="sc-bas">
        <div className="sc-not" data-n={r.not}><strong>{r.not}</strong>{r.not !== "?" && <span>{r.puan}/100</span>}</div>
        <div><h2>{r.alan}</h2><p>{new Date(r.zaman).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" })}, {r.kontroller.length} kontrol, {sn(r.sureMs)}</p>{r.kisit && <p className="sc-kisit">{r.kisit}</p>}</div>
        <div className="sc-eylem"><button type="button" onClick={yazdir}>PDF</button><button type="button" onClick={indir}>JSON</button></div>
      </header>
      <dl className="sc-sayim">{(["yuksek", "orta", "dusuk", "gecti", "olculemedi"] as Sinif[]).map((s) => <div key={s}><dt>{SINIF[s]}</dt><dd className={say(s) ? `o-${s}` : "o-bilgi"}>{say(s)}</dd></div>)}</dl>
      <div className="sc-sekme" role="tablist" aria-label="Rapor bölümleri">{SEKME.map((s) => <button key={s} type="button" role="tab" aria-selected={sekme === s} onClick={() => setSekme(s)}>{s}{s === "Bulgular" ? ` (${r.kontroller.length})` : s === "Varlıklar" ? ` (${r.varliklar.length})` : ""}</button>)}</div>

      <div className="sc-pano" role="tabpanel" aria-label="Özet" hidden={sekme !== "Özet"}>
        <section><h3>Öncelikli işler</h3>{isler.length ? <ol className="sc-is">{isler.map((k) => <li key={k.kod}><em className={`o-${sinif(k)}`}>{SINIF[sinif(k)]}</em><div><strong>{k.ad}: {k.durum}</strong><p>{k.cozum}</p></div></li>)}</ol> : <p>Düzeltilmesi gereken bir bulgu yok.</p>}</section>
        <section><h3>Modüllere göre durum</h3><div className="sc-tablo"><table><thead><tr><th>Modül</th><th>Kontrol</th><th>Bulgu</th><th className="oran">Puan</th></tr></thead><tbody>{MODULLER.map((m) => { const l = r.kontroller.filter((k) => k.modul === m.kod), p = l.reduce((t, k) => t + k.puan, 0), t = l.reduce((x, k) => x + k.tavan, 0); return <tr key={m.kod}><td>{m.ad}</td><td>{l.length}</td><td>{l.filter((k) => k.sonuc === "kaldi" || k.sonuc === "uyari").length}</td><td className="oran">{t ? <>{p}/{t}<i><b style={{ width: `${(p / t) * 100}%` }} /></i></> : l.some((k) => k.sonuc === "olculemedi") ? "Ölçülemedi" : "Puanlanmaz"}</td></tr>; })}</tbody></table></div></section>
      </div>

      <div className="sc-pano" role="tabpanel" aria-label="Bulgular" hidden={sekme !== "Bulgular"}>
        <h3 className="sc-kagit">Bulgular</h3>
        <div className="sc-suz" role="group" aria-label="Önem derecesine göre süzün"><button type="button" aria-pressed={suz === "hepsi"} onClick={() => setSuz("hepsi")}>Hepsi</button>{SIRA.map((s) => <button key={s} type="button" aria-pressed={suz === s} disabled={!say(s)} onClick={() => setSuz(s)}>{SINIF[s]} {say(s)}</button>)}</div>
        <div className="sc-bulgu">{sirali.filter((k) => suz === "hepsi" || sinif(k) === suz).map((k) => (
          <details key={k.kod}><summary><code>{k.kod}</code><em className={`o-${sinif(k)}`}>{SINIF[sinif(k)]}</em><strong>{k.ad}</strong><span>{k.durum}</span></summary>
            <div className="sc-ayrinti">
              {k.kanit && <div><h4>Kanıt</h4><pre>{k.kanit.join("\n")}</pre></div>}
              {k.etki && <div><h4>Ne anlama gelir?</h4><p>{k.etki}</p></div>}
              {k.cozum && <div><h4>Çözüm</h4><p>{k.cozum}</p></div>}
              <p className="o-bilgi">{modulAdi(k.modul)}{k.kaynak ? `, ${k.kaynak}` : ""}{k.tavan ? `, ${k.puan}/${k.tavan} puan` : ""}</p>
            </div>
          </details>
        ))}</div>
      </div>

      <div className="sc-pano" role="tabpanel" aria-label="Varlıklar" hidden={sekme !== "Varlıklar"}>
        <section><h3>Alt alan adları</h3><p className="o-bilgi">{r.varlikNotu}</p>{r.varliklar.length > 0 && <div className="sc-tablo sc-varlik"><table><thead><tr><th>Ad</th><th>Durum</th><th>IP adresi</th><th>Yönlendiği ad</th></tr></thead><tbody>{r.varliklar.map((v) => <tr key={v.ad}><td className="mono">{v.ad}</td><td className={v.durum === "kopuk" ? "o-yuksek" : v.durum === "ozel" ? "o-orta" : v.durum === "acik" ? "o-gecti" : "o-bilgi"}>{VARLIK[v.durum]}</td><td className="mono" data-bos={v.ip.length ? undefined : ""}>{v.ip.join(", ") || "Yok"}</td><td className="mono" data-bos={v.hedef ? undefined : ""}>{v.hedef ?? "Yok"}</td></tr>)}</tbody></table></div>}</section>
      </div>

      <div className="sc-pano" role="tabpanel" aria-label="Teknik bilgi" hidden={sekme !== "Teknik bilgi"}>
        {r.bilgiler.map((b) => <section key={b.baslik}><h3>{b.baslik}</h3><dl className="sc-bilgi">{b.satir.map(([a, d]) => <div key={a}><dt>{a}</dt><dd>{d}</dd></div>)}</dl></section>)}
      </div>

      <div className="sc-pano" role="tabpanel" aria-label="Tarama kaydı" hidden={sekme !== "Tarama kaydı"}>
        <h3 className="sc-kagit">Tarama kaydı</h3>
        <div className="sc-tablo"><table><thead><tr><th>Süre</th><th>Modül</th><th>Kayıt</th></tr></thead><tbody>{gunluk.map((g, i) => <tr key={i}><td className="mono">{sn(g.ms)}</td><td>{g.m === "sistem" ? "Sistem" : modulAdi(g.m)}</td><td className="mono">{g.metin}</td></tr>)}</tbody></table></div>
      </div>
      <footer className="sc-son"><p>Bu rapor sızma testi değildir. Yalnızca dışarıdan görülebilen ayarları değerlendirir, iyi bir not sistemin tümüyle güvenli olduğunu göstermez.</p></footer>
    </article>
  );
}
