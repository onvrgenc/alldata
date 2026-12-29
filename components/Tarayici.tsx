"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import Logo from "@/components/Logo";
import { notla } from "@/lib/tarama/kural";
import { DERIN_MODULLER, MODULLER, OTURUM_MODUL, SURUM, type Giris, type Kontrol, type ModulKod, type Olay, type OnayDurumu, type Rapor, type Varlik } from "@/lib/tarama/tur";

type Sinif = "yuksek" | "orta" | "dusuk" | "gecti" | "bilgi" | "olculemedi";
const SINIF: Record<Sinif, string> = { yuksek: "Yüksek", orta: "Orta", dusuk: "Düşük", gecti: "Geçti", bilgi: "Bilgi", olculemedi: "Ölçülemedi" };
const SIRA: Sinif[] = ["yuksek", "orta", "dusuk", "olculemedi", "bilgi", "gecti"];
const sinif = (k: Kontrol): Sinif => (k.sonuc === "kaldi" || k.sonuc === "uyari" ? (k.onem === "bilgi" ? "dusuk" : k.onem) : k.sonuc);
const TUM = [...MODULLER, ...DERIN_MODULLER];
const modulAdi = (m: ModulKod) => [...TUM, OTURUM_MODUL].find((x) => x.kod === m)?.ad ?? m;
const VARLIK: Record<Varlik["durum"], string> = { acik: "Yayında", yok: "Yanıt yok", kopuk: "Kopuk kayıt", ozel: "İç ağ adresi" };
const sn = (ms: number) => `${(ms / 1000).toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} sn`;

type ModulDurum = { durum: "bekliyor" | "basladi" | "bitti"; bas: number; son: number; kontrol: number; sorun: number };
type Satir = { m: ModulKod | "sistem"; ms: number; metin: string };
const BOS = Object.fromEntries([...TUM, OTURUM_MODUL].map((m) => [m.kod, { durum: "bekliyor", bas: 0, son: 0, kontrol: 0, sorun: 0 }])) as Record<ModulKod, ModulDurum>;

type GirisGonder = { adres: string; ad?: string; parola?: string; cerez?: string };

export default function Tarayici() {
  const [derin, setDerin] = useState(false), [onay, setOnay] = useState<OnayDurumu | null>(null), [bakiyor, setBakiyor] = useState(false), [yetki, setYetki] = useState(false), [suren, setSuren] = useState(MODULLER);
  const [hedef, setHedef] = useState(""), [suruyor, setSuruyor] = useState(false), [hata, setHata] = useState("");
  const [modul, setModul] = useState(BOS), [gunluk, setGunluk] = useState<Satir[]>([]), [rapor, setRapor] = useState<Rapor | null>(null), [gecen, setGecen] = useState(0);
  const log = useRef<HTMLOListElement>(null);
  useEffect(() => { log.current?.scrollTo(0, log.current.scrollHeight); }, [gunluk]);
  useEffect(() => { if (!suruyor) return; const b = Date.now(), z = setInterval(() => setGecen(Date.now() - b), 100); return () => clearInterval(z); }, [suruyor]);

  function isle(o: Olay, kay = 0) {
    if (o.t === "gunluk") setGunluk((g) => [...g, { ...o, ms: o.ms + kay }]);
    /* Oturumla taramanın sonucu ana rapora eklenir, not yeniden hesaplanır. */
    else if (o.t === "oturum") setRapor((r) => { if (!r) return r; const kontroller = [...r.kontroller.filter((k) => k.modul !== "oturum"), ...o.sonuc.kontroller]; return { ...r, kisit: undefined, kontroller, ...notla(kontroller), icTarandi: true, sayfalar: [...r.sayfalar.filter((s) => !s.ic), ...o.sonuc.sayfalar], bilgiler: [...r.bilgiler.filter((b) => b.baslik !== "Oturumla tarama"), ...o.sonuc.bilgiler] }; });
    else if (o.t === "modul") setModul((m) => ({ ...m, [o.m]: o.durum === "basladi" ? { ...m[o.m], durum: "basladi", bas: o.ms } : { ...m[o.m], durum: "bitti", son: o.ms, kontrol: o.kontrol ?? 0, sorun: o.sorun ?? 0 } }));
    else if (o.t === "rapor") setRapor(o.rapor);
    else if (o.t === "hata") setHata(o.metin);
  }
  async function basla(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const alan = String(new FormData(e.currentTarget).get("alan") ?? "").trim();
    if (!alan || suruyor || bakiyor) return;
    if (!derin) return void tara(alan, false);
    await onayla(alan);
  }
  async function onayla(alan: string) {
    setBakiyor(true); setHata(""); setRapor(null); setGunluk([]); if (onay && onay.kok !== alan) setYetki(false);
    try {
      const y = await fetch("/yonetim/onay", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ alan }) });
      if (y.status === 401) { location.reload(); return; }
      const j = (await y.json()) as OnayDurumu & { hata?: string };
      if (y.ok) setOnay(j); else { setOnay(null); setHata(j.hata ?? "Onay durumu alınamadı."); }
    } catch { setHata("Onay durumu alınamadı. Yeniden deneyin."); }
    finally { setBakiyor(false); }
  }
  async function tara(alan: string, derinMi: boolean, giris?: GirisGonder) {
    const kay = giris ? (gunluk.at(-1)?.ms ?? 0) : 0;
    setSuren(giris ? [OTURUM_MODUL] : derinMi ? TUM : MODULLER);
    if (!giris) { setRapor(null); setGunluk([]); }
    setHedef(alan); setHata(""); setModul(BOS); setGecen(0); setSuruyor(true);
    let bitti = false;
    try {
      const y = await fetch("/yonetim/tara", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ alan, derin: derinMi, surum: SURUM, ...(giris ? { giris } : {}) }) });
      if (y.status === 401) { location.reload(); return; }
      if (!y.ok || !y.body) { setHata(((await y.json().catch(() => null)) as { hata?: string } | null)?.hata ?? "Tarama başlatılamadı."); return; }
      const oku = y.body.pipeThrough(new TextDecoderStream()).getReader(); let ara = "";
      for (;;) {
        const { value, done } = await oku.read();
        if (done) break;
        const p = (ara + value).split("\n"); ara = p.pop()!;
        for (const s of p) if (s) { const o = JSON.parse(s) as Olay; if (o.t === "rapor" || o.t === "oturum" || o.t === "hata") bitti = true; isle(o, kay); }
      }
      if (!bitti) setHata("Bağlantı tarama bitmeden kesildi. Ekranı açık tutup yeniden deneyin.");
    } catch { setHata("Bağlantı kesildi. İnternetinizi kontrol edin, tarama sürerken ekranı açık tutun ve yeniden deneyin."); }
    finally { setSuruyor(false); }
  }

  const biten = suren.filter((m) => modul[m.kod].durum === "bitti").length, basladi = gunluk.length > 0;
  return (
    <>
      <section className="sc-sor">
        <h1>Güvenlik taraması</h1>
        <p>Bir alan adının internetten görünen güvenlik durumunu ölçer. Bulduğu açığı kullanmaz, yalnızca bildirir.</p>
        <form className="sc-form" onSubmit={basla}>
          <input name="alan" required aria-label="Alan adı" placeholder="kurum.com.tr" inputMode="url" autoCapitalize="none" autoComplete="off" spellCheck={false} />
          <button className="dugme" type="submit" disabled={suruyor || bakiyor}>{suruyor ? "Taranıyor" : bakiyor ? "Bakılıyor" : derin ? "Onay durumuna bakın" : "Taramayı başlatın"}</button>
        </form>
        <fieldset className="sc-tur" disabled={suruyor || bakiyor}><legend>Tarama türü</legend>
          <label><input type="radio" name="tur" checked={!derin} onChange={() => { setDerin(false); setOnay(null); }} /><span><strong>Dış tarama</strong>Herkese açık bilgiler, her alan adı için</span></label>
          <label><input type="radio" name="tur" checked={derin} onChange={() => setDerin(true)} /><span><strong>Derin tarama</strong>Siteyi gezer, parametreleri dener, hesabınızla içeriye girip taramayı sürdürür, yalnızca onaylı alan adı için</span></label>
        </fieldset>
        <p className="yn-hata" role="alert">{hata}</p>
      </section>

      {derin && onay && !suruyor && !rapor && (
        <section className="sc-onay" aria-live="polite">
          <h2>{onay.kok}: {onay.onayli ? "onaylı" : "onay bekliyor"}</h2>
          {!onay.onayli && <><p>Alan adının size ait olduğunu göstermek için DNS ayarlarına şu TXT kaydını ekleyin. Kayıt genellikle birkaç dakikada görünür.</p>
            <dl><Kopya ad="Tür" deger="TXT" /><Kopya ad="Ad" deger={onay.ad} not={`Panel alan adını kendisi ekliyorsa yalnızca _alldata-dogrulama yazın.`} /><Kopya ad="Değer" deger={onay.deger} /></dl></>}
          {onay.onayli && <><p>DNS kaydı bulundu. Tarama siteyi gezer, adres parametrelerine zararsız test değerleri gönderir. Yüzlerce istek oluşur, güvenlik sisteminiz uyarı verebilir. Parola tahmini yapmaz, bulduğu açığı kullanmaz. Giriş ekranı bulunursa sonunda hesabınızı sorar. En çok 5 dakika sürer, bu sırada sayfayı kapatmayın.</p>
            <label className="sc-yetki"><input type="checkbox" checked={yetki} onChange={(e) => setYetki(e.target.checked)} /><span>Bu alan adını ve üzerinde çalıştığı sistemi taratmaya yetkiliyim.</span></label></>}
          <div className="sc-eylem">{onay.onayli ? <button type="button" className="ana" disabled={!yetki} onClick={() => tara(onay.kok, true)}>Derin taramayı başlatın</button> : <button type="button" className="ana" disabled={bakiyor} onClick={() => onayla(onay.kok)}>{bakiyor ? "Bakılıyor" : "Kaydı kontrol edin"}</button>}</div>
        </section>
      )}

      {!basladi && !suruyor && !onay && (
        <section className="sc-kapsam">
          <h2>Taramanın kapsamı</h2>
          <dl>{MODULLER.map((m) => <div key={m.kod}><dt>{m.ad}</dt><dd>{m.aciklama}</dd></div>)}</dl>
          <div className="sc-kilit"><h3>Derin tarama, alan adı doğrulaması ister</h3><p>Aşağıdaki modüller yalnızca sahibi DNS kaydıyla onaylanan alan adında çalışır. Kapı taraması bu sürümde yok.</p><dl>{DERIN_MODULLER.map((m) => <div key={m.kod}><dt>{m.ad}</dt><dd>{m.aciklama}</dd></div>)}</dl></div>
        </section>
      )}

      {(suruyor || (basladi && !rapor)) && (
        <section className="sc-calis" aria-label="Tarama ilerlemesi">
          <div className="sc-cubuk"><strong>{hedef}</strong><span>{biten}/{suren.length} modül, {sn(gecen)}</span><i style={{ width: `${(biten / suren.length) * 100}%` }} /></div>
          <ul className="sc-moduller">{suren.map((m) => { const d = modul[m.kod]; return (
            <li key={m.kod} data-d={d.durum} data-sorun={d.sorun ? 1 : undefined}><i className="sc-im" /><span>{m.ad}</span><span>{d.durum === "bitti" ? `${d.sorun ? `${d.sorun} bulgu` : "Temiz"}, ${sn(d.son - d.bas)}` : d.durum === "basladi" ? "Taranıyor" : "Bekliyor"}</span></li>
          ); })}</ul>
          <ol className="sc-gunluk" ref={log} tabIndex={0} aria-label="Tarama kaydı">{gunluk.map((g, i) => <li key={i}><span>{(g.ms / 1000).toFixed(2)}</span><span>{g.m}</span><span>{g.metin}</span></li>)}</ol>
        </section>
      )}
      {rapor?.derin && !suruyor && <GirisKarti r={rapor} hata={hata} tara={(g) => tara(rapor.alan, true, g)} />}
      {rapor && !suruyor && <Sonuc key={rapor.zaman} r={rapor} gunluk={gunluk} />}
    </>
  );
}

function Kopya({ ad, deger, not }: { ad: string; deger: string; not?: string }) {
  const [tamam, setTamam] = useState(false);
  return <div><dt>{ad}</dt><dd><code>{deger}</code>{not && <small>{not}</small>}</dd><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(deger); setTamam(true); setTimeout(() => setTamam(false), 1800); } catch { /* izin yoksa metin elle seçilebilir */ } }}>{tamam ? "Kopyalandı" : "Kopyalayın"}</button></div>;
}

/* Tarama giriş ekranı bulunca burada bekler. Alanlar React durumunda tutulmaz, gönderilince form sıfırlanır. */
function GirisKarti({ r, hata, tara }: { r: Rapor; hata: string; tara: (g: GirisGonder) => void }) {
  const l: Giris[] = r.girisler ?? [], [sec, setSec] = useState(l[0]?.adres ?? ""), [cerez, setCerez] = useState(false), [acik, setAcik] = useState(!r.icTarandi && l.length > 0);
  if (!acik) return <p className="sc-ic-ac">{r.icTarandi ? "Oturumla tarama rapora eklendi." : "Giriş ekranı bulunmadı."} <button type="button" onClick={() => setAcik(true)}>{r.icTarandi ? "Başka hesapla tarayın" : "Giriş adresini kendiniz yazın"}</button></p>;
  function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget, d = new FormData(f), v = (a: string) => String(d.get(a) ?? ""), adres = sec || v("adres").trim();
    tara(cerez ? { adres, cerez: v("cerez").trim() } : { adres, ad: v("hesap").trim(), parola: v("gizli") }); f.reset();
  }
  return (
    <section className="sc-onay sc-ic">
      <h2>{l.length ? "Giriş ekranı bulundu, tarama içeriden sürebilir" : "Hesabınızla içeriden tarayın"}</h2>
      <p>Verdiğiniz hesapla bir kez giriş yapılır. İç sayfalar, yetki denetimi ve oturum güvenliği incelenir, kurulu eklentiler listelenir. Test için açılmış bir hesap kullanın.</p>
      <form onSubmit={gonder} autoComplete="off">
        <fieldset><legend>Giriş adresi</legend>
          {l.map((g) => <label key={g.adres}><input type="radio" name="sec" checked={sec === g.adres} onChange={() => setSec(g.adres)} /><span><code>{g.adres.replace("https://", "")}</code>{g.sistem && <strong>{g.sistem}</strong>}</span></label>)}
          {l.length > 0 && <label><input type="radio" name="sec" checked={!sec} onChange={() => setSec("")} /><span>Başka bir adres</span></label>}
          {!sec && <input name="adres" type="url" required aria-label="Giriş adresi" placeholder={`https://${r.konak}/giris`} autoCapitalize="none" spellCheck={false} />}
        </fieldset>
        <fieldset><legend>Giriş yöntemi</legend>
          <label><input type="radio" name="yontem" checked={!cerez} onChange={() => setCerez(false)} /><span>Kullanıcı adı ve parola</span></label>
          <label><input type="radio" name="yontem" checked={cerez} onChange={() => setCerez(true)} /><span>Oturum çerezi<small>İki adımlı doğrulama ya da robot kontrolü varsa</small></span></label>
        </fieldset>
        {cerez ? <label className="sc-alan">Cookie başlığı<textarea name="cerez" required rows={3} autoCapitalize="none" autoComplete="off" spellCheck={false} /><small>Siteye tarayıcınızdan girin, geliştirici araçlarında Ağ bölümündeki isteğin Cookie değerini kopyalayın. Giriş adresi olarak içerideki sayfanın adresini yazın.</small></label>
          : <div className="sc-iki"><label className="sc-alan">Kullanıcı adı veya e-posta<input name="hesap" required autoCapitalize="none" autoComplete="off" spellCheck={false} /></label><label className="sc-alan">Parola<input name="gizli" type="password" required autoComplete="new-password" /></label></div>}
        <p>Bilgiler yalnızca bu tarama sırasında kullanılır, saklanmaz ve rapora yazılmaz. İçeride kaydetme, silme ve ayar değiştirme bağlantılarına gidilmez.</p>
        <p className="yn-hata" role="alert">{hata}</p>
        <div className="sc-eylem"><button type="submit" className="ana">Giriş yapıp taramayı sürdürün</button></div>
      </form>
    </section>
  );
}

const SEKME = ["Özet", "Bulgular", "Varlıklar", "Sayfalar", "Teknik bilgi", "Tarama kaydı"] as const;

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
      <div className="sc-kagit"><Logo /><span>AD Scanner {r.derin ? "derin tarama" : "dış güvenlik"} raporu</span></div>
      <header className="sc-bas">
        <div className="sc-not" data-n={r.not}><strong>{r.not}</strong>{r.not !== "?" && <span>{r.puan}/100</span>}</div>
        <div><h2>{r.alan}</h2><p>{new Date(r.zaman).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" })}, {r.derin ? "derin tarama, " : ""}{r.kontroller.length} kontrol, {sn(r.sureMs)}</p>{r.kisit && <p className="sc-kisit">{r.kisit}</p>}</div>
        <div className="sc-eylem"><button type="button" onClick={yazdir}>PDF</button><button type="button" onClick={indir}>JSON</button></div>
      </header>
      <dl className="sc-sayim">{(["yuksek", "orta", "dusuk", "gecti", "olculemedi"] as Sinif[]).map((s) => <div key={s}><dt>{SINIF[s]}</dt><dd className={say(s) ? `o-${s}` : "o-bilgi"}>{say(s)}</dd></div>)}</dl>
      <div className="sc-sekme" role="tablist" aria-label="Rapor bölümleri">{SEKME.filter((s) => s !== "Sayfalar" || r.sayfalar.length > 0).map((s) => <button key={s} type="button" role="tab" aria-selected={sekme === s} onClick={() => setSekme(s)}>{s}{s === "Bulgular" ? ` (${r.kontroller.length})` : s === "Varlıklar" ? ` (${r.varliklar.length})` : s === "Sayfalar" ? ` (${r.sayfalar.length})` : ""}</button>)}</div>

      <div className="sc-pano" role="tabpanel" aria-label="Özet" hidden={sekme !== "Özet"}>
        <section><h3>Öncelikli işler</h3>{isler.length ? <ol className="sc-is">{isler.map((k) => <li key={k.kod}><em className={`o-${sinif(k)}`}>{SINIF[sinif(k)]}</em><div><strong>{k.ad}: {k.durum}</strong><p>{k.cozum}</p></div></li>)}</ol> : <p>Düzeltilmesi gereken bir bulgu yok.</p>}</section>
        <section><h3>Modüllere göre durum</h3><div className="sc-tablo"><table><thead><tr><th>Modül</th><th>Kontrol</th><th>Bulgu</th><th className="oran">Puan</th></tr></thead><tbody>{(r.derin ? [...TUM, ...(r.icTarandi ? [OTURUM_MODUL] : [])] : MODULLER).map((m) => { const l = r.kontroller.filter((k) => k.modul === m.kod), p = l.reduce((t, k) => t + k.puan, 0), t = l.reduce((x, k) => x + k.tavan, 0); return <tr key={m.kod}><td>{m.ad}</td><td>{l.length}</td><td>{l.filter((k) => k.sonuc === "kaldi" || k.sonuc === "uyari").length}</td><td className="oran">{t ? <>{p}/{t}<i><b style={{ width: `${(p / t) * 100}%` }} /></i></> : l.some((k) => k.sonuc === "olculemedi") ? "Ölçülemedi" : "Puanlanmaz"}</td></tr>; })}</tbody></table></div></section>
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

      {r.sayfalar.length > 0 && <div className="sc-pano" role="tabpanel" aria-label="Sayfalar" hidden={sekme !== "Sayfalar"}>
        <section><h3>Gezilen sayfalar</h3><p className="o-bilgi">Benzer adreslerden yalnızca birkaç örnek alınır. İçeriği betikle yüklenen bağlantılar görülmeyebilir.</p><div className="sc-tablo sc-varlik"><table><thead><tr><th>Adres</th><th>Yanıt</th><th>Başlık</th><th>Form</th></tr></thead><tbody>{r.sayfalar.map((s) => <tr key={`${s.ic}${s.yol}`}><td className="mono">{s.yol}{s.ic && <small className="sc-ic-et">Oturumla</small>}</td><td className={s.durum >= 500 ? "o-yuksek" : s.durum >= 400 ? "o-orta" : "o-gecti"}>{s.durum}</td><td data-bos={s.baslik ? undefined : ""}>{s.baslik || "Yok"}</td><td data-bos={s.form ? undefined : ""}>{s.form ? `${s.form} form` : "Yok"}</td></tr>)}</tbody></table></div></section>
      </div>}

      <div className="sc-pano" role="tabpanel" aria-label="Teknik bilgi" hidden={sekme !== "Teknik bilgi"}>
        {r.bilgiler.map((b) => <section key={b.baslik}><h3>{b.baslik}</h3><dl className="sc-bilgi">{b.satir.map(([a, d]) => <div key={a}><dt>{a}</dt><dd>{d}</dd></div>)}</dl></section>)}
      </div>

      <div className="sc-pano" role="tabpanel" aria-label="Tarama kaydı" hidden={sekme !== "Tarama kaydı"}>
        <h3 className="sc-kagit">Tarama kaydı</h3>
        <div className="sc-tablo"><table><thead><tr><th>Süre</th><th>Modül</th><th>Kayıt</th></tr></thead><tbody>{gunluk.map((g, i) => <tr key={i}><td className="mono">{sn(g.ms)}</td><td>{g.m === "sistem" ? "Sistem" : modulAdi(g.m)}</td><td className="mono">{g.metin}</td></tr>)}</tbody></table></div>
      </div>
      <footer className="sc-son"><p>Bu rapor sızma testi değildir. {r.derin ? `Kapı taraması ${r.icTarandi ? "ve veri değiştiren formlar" : "ve giriş gerektiren bölümler"} kapsam dışıdır. İyi` : "Yalnızca dışarıdan görülebilen ayarları değerlendirir, iyi"} bir not sistemin tümüyle güvenli olduğunu göstermez.</p></footer>
    </article>
  );
}
