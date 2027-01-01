"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ROLLER, type Rol } from "@/lib/kurum/yetki";
import { iste, zaman, type Ben } from "./ortak";
import { Cekmece, Durumu } from "./Tablo";

/* Ortak okuma ve işlem düzeni: her işlemden sonra liste sunucudan yeniden okunur. */
function useVeri<T>(is: string) {
  const [v, setV] = useState<T | null>(null), [hata, setHata] = useState(""), [not_, setNot] = useState(""), [bekle, setBekle] = useState(false);
  const yenile = useCallback(async () => { const y = await iste<T>("yonetim", { is }); if (y.hata) setHata(y.hata); else setV(y); }, [is]);
  useEffect(() => { void yenile(); }, [yenile]);
  const yap = async <Y = object>(g: object, tamam = ""): Promise<(Y & { hata?: string }) | null> => {
    setBekle(true); setHata(""); setNot(""); const y = await iste<Y>("yonetim", g); setBekle(false);
    if (y.hata) { setHata(y.hata); return null; }
    setNot(tamam); await yenile(); return y;
  };
  return { v, hata, not_, bekle, yenile, yap, temizle: () => { setHata(""); setNot(""); } };
}
function Bas({ ad, children }: { ad: string; children: ReactNode }) { return <div className="ac-bas"><h1>{ad}</h1><p>{children}</p></div>; }
function Okunuyor({ hata, yenile }: { hata: string; yenile: () => void }) { return <p className="si-bos" role="status">{hata || "Bilgiler okunuyor"}{hata && <button type="button" className="ac-dugme" onClick={yenile}>Yeniden deneyin</button>}</p>; }
function Haber({ hata, not_ }: { hata: string; not_: string }) { return <>{hata && <p className="yo-hata" role="alert">{hata}</p>}<p className="yo-not" role="status">{not_}</p></>; }
/* Geri dönüşü zor işlerde ikinci bir tık ister. */
function Onayli({ ad, soru, yap, bekle }: { ad: string; soru: string; yap: () => void; bekle?: boolean }) {
  const [s, setS] = useState(false);
  return s ? <span className="yo-onay"><button type="button" className="ac-dugme sil" disabled={bekle} onClick={() => { setS(false); yap(); }}>{soru}</button><button type="button" className="ac-dugme" onClick={() => setS(false)}>Vazgeçin</button></span> : <button type="button" className="ac-dugme sil" disabled={bekle} onClick={() => setS(true)}>{ad}</button>;
}
function Liste({ bas, children }: { bas: string[]; children: ReactNode }) { return <div className="ac-tablo"><div className="ac-kay"><table><thead><tr>{bas.map((a) => <th key={a} scope="col">{a}</th>)}</tr></thead><tbody>{children}</tbody></table></div></div>; }
function Baglanti({ yol, kime }: { yol: string; kime: string }) {
  const [k, setK] = useState(""), a = `${location.origin}${yol}`;
  return (
    <div className="yo-bag"><p>Bu bağlantıyı {kime} kişisine siz iletin. Bir kez kullanılır, 72 saat geçerlidir ve bu pencere kapanınca yeniden gösterilmez.</p>
      <input readOnly value={a} aria-label="Davet bağlantısı" onFocus={(e) => e.target.select()} />
      <button type="button" className="ac-dugme ana" onClick={async () => { try { await navigator.clipboard.writeText(a); setK("Kopyalandı"); } catch { setK("Kopyalanamadı, metni elle seçin"); } }}>Bağlantıyı kopyalayın</button><p role="status">{k}</p></div>
  );
}

/* ---- Kullanıcılar, şubeler, destek erişimi ---- */
type Kisi = { id: number; sube: number | null; ad: string; giris: string; rol: Rol; kurucu: boolean; durum: string; son_giris: number | null };
type Destek = { id: number; isteyen: string; neden: string; saat: number; durum: string; karar_veren: string | null; olustu: number; biter: number | null };
type KV = { ben: number; merkez: boolean; kullanicilar: Kisi[]; subeler: { id: number; ad: string }[]; mfaZorunlu: boolean; destek: Destek[] };
const ROL_ACIK: Record<Rol, string> = { yonetici: "Her şeyi görür ve değiştirir, kullanıcı ekler.", operator: "Uyarılarla ilgilenir, tarama başlatır.", izleyen: "Yalnızca görür." };

export function Kullanicilar({ ben }: { ben: Ben }) {
  const { v, hata, not_, bekle, yenile, yap, temizle } = useVeri<KV>("kullanici-oku"), [sekme, setSekme] = useState(ben.destekBekliyor ? 2 : 0), [sec, setSec] = useState<number | null>(null), [ekle, setEkle] = useState(false), [bag, setBag] = useState<{ yol: string; kime: string } | null>(null);
  const bas = <Bas ad="Kullanıcılar">{ben.kurum} panelini kullanan kişiler ve yetkileri.</Bas>;
  if (!v) return <>{bas}<Okunuyor hata={hata} yenile={yenile} /></>;
  const yer = (s: number | null) => (s === null ? "Merkez" : v.subeler.find((x) => x.id === s)?.ad ?? "Şube"), u = v.kullanicilar.find((x) => x.id === sec), ben_ = u?.id === v.ben;
  const kapat = () => { setSec(null); setEkle(false); setBag(null); };
  const sekmeler = v.merkez ? ["Kişiler", "Şubeler", ...(ben.platform ? [] : ["Destek erişimi"]), "Giriş kuralı", "Kurum verisi"] : ["Kişiler"], ad = sekmeler[sekme], bekleyen = v.destek.filter((d) => d.durum === "Bekliyor").length;
  const pencere = sec !== null || ekle;
  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget), s = f.get("sube"), g = { rol: f.get("rol"), sube: s ? Number(s) : null };
    if (u) { if (await yap({ is: "kullanici-degis", id: u.id, ...g }, "Yetki kaydedildi.")) kapat(); return; }
    const y = await yap<{ baglanti: string }>({ is: "kullanici-ekle", ad: f.get("ad"), giris: f.get("giris"), ...g }, "Kullanıcı eklendi.");
    if (y) setBag({ yol: y.baglanti, kime: String(f.get("ad")) });
  }
  const secim = (k?: Kisi) => <>
    <fieldset className="yo-rol"><legend>Yetki</legend>{(Object.keys(ROLLER) as Rol[]).map((r) => <label key={r}><input type="radio" name="rol" value={r} required defaultChecked={k ? k.rol === r : r === "izleyen"} /><span><b>{ROLLER[r]}</b>{ROL_ACIK[r]}</span></label>)}</fieldset>
    {v.merkez && v.subeler.length > 0 && <label>Nereyi görsün?<select name="sube" defaultValue={k?.sube ?? ""}><option value="">Merkez, bütün kurum</option>{v.subeler.map((s) => <option key={s.id} value={s.id}>Yalnızca {s.ad}</option>)}</select></label>}</>;
  return (
    <>
      {bas}
      <div className="ac-liste">
        {sekmeler.length > 1 && <div className="ac-sekme" role="group" aria-label="Listeler">{sekmeler.map((a, i) => <button key={a} type="button" aria-pressed={i === sekme} onClick={() => setSekme(i)}>{a}{a === "Destek erişimi" && bekleyen > 0 ? ` (${bekleyen})` : ""}</button>)}</div>}
        {!pencere && <Haber hata={hata} not_={not_} />}
        {ad === "Kişiler" && <>
          <div className="yo-ust"><p>{v.kullanicilar.length} kişi</p><button type="button" className="ac-dugme ana" onClick={() => { temizle(); setEkle(true); }}>Kullanıcı ekleyin</button></div>
          <Liste bas={["Kişi", "Yetki", "Yer", "Durum", "Son giriş"]}>{v.kullanicilar.map((k) => <tr key={k.id}><td data-ad="Kişi" data-rol="bas"><button type="button" className="ac-ac" onClick={() => { temizle(); setSec(k.id); }}>{k.ad}</button><small className="yo-alt">{k.giris}</small></td><td data-ad="Yetki">{k.kurucu ? "Kurucu" : ROLLER[k.rol]}</td><td data-ad="Yer">{yer(k.sube)}</td><td data-ad="Durum" data-rol="durum"><Durumu d={k.durum} /></td><td data-ad="Son giriş">{k.son_giris ? zaman(k.son_giris) : "Hiç girmedi"}</td></tr>)}</Liste></>}
        {ad === "Şubeler" && <div className="yo-dar"><p>Şubeye bağlı kullanıcı yalnızca kendi şubesinin kayıtlarını ve kişilerini görür. Merkez hepsini görür.</p>
          <form className="yo-sira" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await yap({ is: "sube-ekle", ad: new FormData(f).get("ad") }, "Şube eklendi.")) f.reset(); }}><input name="ad" required minLength={2} maxLength={60} placeholder="Şube adı" aria-label="Şube adı" autoComplete="off" /><button className="ac-dugme ana" disabled={bekle}>Şube ekleyin</button></form>
          {v.subeler.length ? <ul className="yo-liste">{v.subeler.map((s) => <li key={s.id}><div><b>{s.ad}</b><small>{v.kullanicilar.filter((k) => k.sube === s.id).length} kişi</small></div><Onayli ad="Silin" soru="Evet, şubeyi silin" bekle={bekle} yap={() => void yap({ is: "sube-sil", id: s.id }, "Şube silindi.")} /></li>)}</ul> : <p className="ac-yok">Henüz şube yok. Tek yerden çalışıyorsanız eklemeniz gerekmez.</p>}</div>}
        {ad === "Destek erişimi" && <div className="yo-dar"><p>AllData görevlisi panelinize yalnızca siz onay verirseniz, istekte yazan süre boyunca girebilir. Yaptığı her işlem denetim kaydına yazılır. Kullanıcı ekleyemez, kayıt silemez.</p>
          {v.destek.length ? <ul className="yo-liste">{v.destek.map((d) => { const acik = d.durum === "Onaylandı" && (d.biter ?? 0) > Date.now(); return <li key={d.id}><div><b>{d.neden}</b><small>{d.isteyen}, {zaman(d.olustu)}, {d.saat} saatlik erişim</small><Durumu d={d.durum === "Onaylandı" && !acik ? "Süresi doldu" : d.durum} />{acik && <small>{zaman(d.biter!)} saatinde kapanır. Onaylayan: {d.karar_veren}</small>}</div>
            {d.durum === "Bekliyor" ? <span className="yo-onay"><button type="button" className="ac-dugme ana" disabled={bekle} onClick={() => void yap({ is: "destek-karar", id: d.id, onay: true }, "Erişim açıldı.")}>{d.saat} saat için onaylayın</button><button type="button" className="ac-dugme" disabled={bekle} onClick={() => void yap({ is: "destek-karar", id: d.id, onay: false }, "İstek reddedildi.")}>Reddedin</button></span> : acik && <button type="button" className="ac-dugme sil" disabled={bekle} onClick={() => void yap({ is: "destek-bitir", id: d.id }, "Erişim kapatıldı.")}>Erişimi hemen kapatın</button>}</li>; })}</ul> : <p className="ac-yok">AllData henüz erişim istemedi.</p>}</div>}
        {ad === "Kurum verisi" && <div className="yo-dar"><p>Kurumunuzun kullanıcıları, kayıtları, uyarıları ve denetim kaydı tek dosyada iner. Parolalar ve doğrulama anahtarları dosyada yer almaz. Dosyayı güvenli bir yerde saklayın.</p><Indir /></div>}
        {ad === "Giriş kuralı" && <div className="yo-dar"><ul className="yo-liste"><li><div><b>İki adımlı doğrulama zorunlu</b><small>Açıkken, doğrulamayı kurmayan kullanıcı panelde yalnızca kendi hesabını açabilir.</small></div><button type="button" role="switch" aria-checked={v.mfaZorunlu} aria-label="İki adımlı doğrulama zorunlu" className="ac-anahtar" disabled={bekle} onClick={() => void yap({ is: "mfa-zorunlu", etkin: !v.mfaZorunlu }, "Kural kaydedildi.")} /></li></ul></div>}
      </div>
      {pencere && <Cekmece ad={u ? u.ad : "Kullanıcı ekleyin"} kapat={() => { kapat(); temizle(); }}>
        <Haber hata={hata} not_={not_} />
        {bag ? <Baglanti {...bag} /> : u && (u.kurucu || ben_) ? <><dl className="ac-kunye"><div><dt>E-posta</dt><dd>{u.giris}</dd></div><div><dt>Yetki</dt><dd>{u.kurucu ? "Kurucu" : ROLLER[u.rol]}</dd></div></dl><p>{ben_ ? "Kendi yetkinizi buradan değiştiremezsiniz. Parola ve doğrulama ayarları Hesabım bölümündedir." : "Kurucu hesabı buradan değiştirilemez."}</p></> : <>
          {u && <p className="si-ozet">{u.giris}</p>}
          {u?.durum !== "Kapalı" && <form className="ac-form" onSubmit={gonder}>
            {!u && <><label>Ad soyad<input name="ad" required minLength={2} maxLength={80} autoComplete="off" /></label><label>E-posta<input name="giris" type="email" required maxLength={200} autoComplete="off" autoCapitalize="none" /></label></>}
            {secim(u)}<button className="ac-dugme ana" disabled={bekle}>{u ? "Yetkiyi kaydedin" : "Ekleyin ve bağlantı oluşturun"}</button></form>}
          {u && <div className="ac-eylem">
            {u.durum !== "Kapalı" && <button type="button" className="ac-dugme" disabled={bekle} onClick={async () => { const y = await yap<{ baglanti: string }>({ is: "kullanici-baglanti", id: u.id }); if (y) setBag({ yol: y.baglanti, kime: u.ad }); }}>{u.durum === "Davetli" ? "Daveti yenileyin" : "Parola sıfırlama bağlantısı"}</button>}
            {u.durum === "Kapalı" ? <button type="button" className="ac-dugme ana" disabled={bekle} onClick={async () => { if (await yap({ is: "kullanici-durum", id: u.id, kapat: false }, "Hesap açıldı.")) kapat(); }}>Hesabı yeniden açın</button> : <Onayli ad={u.durum === "Davetli" ? "Daveti geri alın" : "Hesabı kapatın"} soru={u.durum === "Davetli" ? "Evet, geri alın" : "Evet, hesabı kapatın"} bekle={bekle} yap={async () => { if (await yap({ is: "kullanici-durum", id: u.id, kapat: true }, u.durum === "Davetli" ? "Davet geri alındı." : "Hesap kapatıldı.")) kapat(); }} />}</div>}</>}
      </Cekmece>}
    </>
  );
}

function Indir() {
  const [d, setD] = useState("");
  return <><button type="button" className="ac-dugme ana" disabled={d === "Dosya hazırlanıyor"} onClick={async () => {
    setD("Dosya hazırlanıyor");
    try {
      const r = await fetch("/yonetim/veri/disari", { method: "POST" }); if (!r.ok) { setD((await r.json()).hata); return; }
      const a = document.createElement("a"), u = URL.createObjectURL(await r.blob()); a.href = u; a.download = "alldata-kurum-verisi.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10e3); setD("Dosya indirildi.");
    } catch { setD("Dosya indirilemedi. Yeniden deneyin."); }
  }}>Kurum verisini indirin</button><p role="status">{d}</p></>;
}

/* ---- Hesabım ---- */
type HV = { giris: string; rol: string; mfa: boolean; kurtarma: number; oturumlar: { id: number; tur: string; cihaz: string; ip: string; ulke: string; olustu: number; son: number; bu: boolean }[] };
type Kur = { gizli: string; adres: string; kare: { n: number; d: string } };
export function Hesabim({ ben }: { ben: Ben }) {
  const { v, hata, not_, bekle, yenile, yap } = useVeri<HV>("hesap-oku"), [kur, setKur] = useState<Kur | null>(null), [kodlar, setKodlar] = useState<string[] | null>(null), [kapat, setKapat] = useState(false);
  const bas = <Bas ad="Hesabım">{ben.ad}, {ben.kurum}{ben.sube && `, ${ben.sube}`}. Parolanız, iki adımlı doğrulamanız ve açık oturumlarınız.</Bas>;
  if (!v) return <>{bas}<Okunuyor hata={hata} yenile={yenile} /></>;
  const deger = (e: FormEvent<HTMLFormElement>, a: string) => String(new FormData(e.currentTarget).get(a) ?? "");
  return (
    <>
      {bas}
      <div className="yo-hesap">
        {ben.mfaGerek && !v.mfa && <p className="yo-uyar">Kurumunuz iki adımlı doğrulamayı zorunlu tutuyor. Kurulumu tamamlayınca diğer bölümler açılır.</p>}
        <Haber hata={hata} not_={not_} />
        <section><h2>İki adımlı doğrulama</h2>
          {kodlar ? <><p><b>Kurtarma kodlarınızı şimdi saklayın.</b> Telefonunuz kaybolursa her biriyle bir kez girebilirsiniz. Bu liste bir daha gösterilmez.</p><ul className="yo-kod">{kodlar.map((k) => <li key={k}><code>{k}</code></li>)}</ul><button type="button" className="ac-dugme ana" onClick={() => { setKodlar(null); if (ben.mfaGerek) location.assign("/yonetim"); }}>Kodları sakladım</button></>
            : v.mfa ? <><p>Açık. Girişte parolanızdan sonra telefonunuzdaki kod istenir. {v.kurtarma} kurtarma kodunuz kaldı.</p>{kapat ? <form className="yo-sira" onSubmit={async (e) => { e.preventDefault(); if (await yap({ is: "mfa-kapat", sifre: deger(e, "sifre") }, "İki adımlı doğrulama kapatıldı.")) setKapat(false); }}><input name="sifre" type="password" required placeholder="Parolanız" aria-label="Parolanız" autoComplete="current-password" /><button className="ac-dugme sil" disabled={bekle}>Doğrulamayı kapatın</button><button type="button" className="ac-dugme" onClick={() => setKapat(false)}>Vazgeçin</button></form> : <button type="button" className="ac-dugme" onClick={() => setKapat(true)}>Kapatın</button>}</>
            : kur ? <><ol className="yo-adim"><li>Telefonunuza bir doğrulama uygulaması kurun.</li><li>Uygulamada yeni hesap ekleyip kare kodu okutun. Panel zaten telefonunuzdaysa <a href={kur.adres}>uygulamada açın</a> ya da anahtarı elle yazın: <code>{kur.gizli.match(/.{4}/g)!.join(" ")}</code></li><li>Uygulamanın gösterdiği 6 haneli kodu aşağıya yazın.</li></ol>
              <svg className="yo-kare" viewBox={`-4 -4 ${kur.kare.n + 8} ${kur.kare.n + 8}`} role="img" aria-label="Doğrulama uygulaması için kare kod" shapeRendering="crispEdges"><path fill="#fff" d={`M-4-4h${kur.kare.n + 8}v${kur.kare.n + 8}h-${kur.kare.n + 8}z`} /><path d={kur.kare.d} /></svg>
              <form className="yo-sira" onSubmit={async (e) => { e.preventDefault(); const y = await yap<{ kurtarma: string[] }>({ is: "mfa-onayla", kod: deger(e, "kod") }, "İki adımlı doğrulama açıldı."); if (y) { setKur(null); setKodlar(y.kurtarma); } }}><input name="kod" required inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="6 haneli kod" aria-label="6 haneli kod" /><button className="ac-dugme ana" disabled={bekle}>Doğrulayıp açın</button></form></>
            : <><p>Kapalı. Açtığınızda parolanızı ele geçiren biri telefonunuz olmadan giremez.</p><button type="button" className="ac-dugme ana" disabled={bekle} onClick={async () => { const y = await yap<Kur>({ is: "mfa-basla" }); if (y) setKur(y); }}>Kurulumu başlatın</button></>}</section>
        <section><h2>Parola</h2>
          <form className="ac-form" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await yap({ is: "parola", eski: deger(e, "eski"), yeni: deger(e, "yeni") }, "Parola değişti. Diğer oturumlarınız kapatıldı.")) f.reset(); }}>
            <input type="hidden" autoComplete="username" value={v.giris} readOnly /><label>Şimdiki parola<input name="eski" type="password" required autoComplete="current-password" /></label><label>Yeni parola<input name="yeni" type="password" required minLength={12} maxLength={200} autoComplete="new-password" /></label><button className="ac-dugme" disabled={bekle}>Parolayı değiştirin</button></form>
          {ben.kurucu && <p>Kurucu parolasını unutursanız sunucudaki PANEL_SIFRE değerini değiştirmek hesabı sıfırlar.</p>}</section>
        <section className="yo-tam"><h2>Açık oturumlar</h2><ul className="yo-liste">{v.oturumlar.map((o) => <li key={o.id}><div><b>{o.cihaz}</b><small>{o.ip}{o.ulke && `, ${o.ulke}`}. Son kullanım {zaman(o.son)}</small></div>{o.bu ? <span>Bu oturum</span> : <button type="button" className="ac-dugme sil" disabled={bekle} onClick={() => void yap({ is: "oturum-kapat", id: o.id }, "Oturum kapatıldı.")}>Oturumu kapatın</button>}</li>)}</ul></section>
      </div>
    </>
  );
}

/* ---- Denetim kaydı ---- */
type DV = { kayitlar: { id: number; kisi: string; islem: string; hedef: string; ip: string; zaman: number }[] };
export function Denetim({ ben }: { ben: Ben }) {
  const { v, hata, yenile } = useVeri<DV>("denetim-oku"), [q, setQ] = useState(""), k = q.trim().toLocaleLowerCase("tr");
  const bas = <Bas ad="Denetim kaydı">{ben.sube || ben.kurum} panelinde kimin ne yaptığı. Bu kayıtlar panelden değiştirilemez ve silinemez.</Bas>;
  if (!v) return <>{bas}<Okunuyor hata={hata} yenile={yenile} /></>;
  const l = v.kayitlar.filter((x) => !k || [x.kisi, x.islem, x.hedef].some((h) => h.toLocaleLowerCase("tr").includes(k)));
  return <>{bas}<div className="ac-liste"><div className="ac-arac"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kişi ya da işlem" aria-label="Denetim kaydında arayın" /></div>{l.length ? <Liste bas={["İşlem", "Ayrıntı", "Kişi", "Adres", "Zaman"]}>{l.map((x) => <tr key={x.id}><td data-ad="İşlem" data-rol="bas">{x.islem}</td><td data-ad="Ayrıntı">{x.hedef}</td><td data-ad="Kişi">{x.kisi}</td><td data-ad="Adres">{x.ip && <code>{x.ip}</code>}</td><td data-ad="Zaman">{zaman(x.zaman)}</td></tr>)}</Liste> : <p className="ac-yok">{v.kayitlar.length ? "Eşleşen kayıt yok." : "Henüz kayıt yok."}</p>}{v.kayitlar.length === 300 && <p className="si-dip">En yeni 300 kayıt gösteriliyor.</p>}</div></>;
}

/* ---- Kurumlar: yalnızca AllData kurucusu ---- */
type U = { id: string; ad: string; tur: "bayi" | "musteri"; durum: string; olustu: number; kisi: number; girdi: boolean; sakla: number; silinecek: number | null; destek: { id: number; neden: string; saat: number; durum: string; biter: number | null } | null };
export function Kurumlar() {
  const { v, hata, not_, bekle, yenile, yap, temizle } = useVeri<{ kurumlar: U[] }>("kurum-oku"), [sec, setSec] = useState<string | null>(null), [ekle, setEkle] = useState(false), [bag, setBag] = useState<{ yol: string; kime: string } | null>(null);
  const bas = <Bas ad="Kurumlar">Hizmet verilen kurumlar. Her kurumun kullanıcıları, kayıtları ve kuralları ayrıdır. İçeriğini ancak kurum destek erişimini onaylarsa görürsünüz.</Bas>;
  if (!v) return <>{bas}<Okunuyor hata={hata} yenile={yenile} /></>;
  const u = v.kurumlar.find((x) => x.id === sec), pencere = !!u || ekle, kapat = () => { setSec(null); setEkle(false); setBag(null); };
  async function ac(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)), y = await yap<{ baglanti: string }>({ is: "kurum-ekle", ...f }, "Kurum açıldı."); if (y) setBag({ yol: y.baglanti, kime: String(f.ad) }); }
  return (
    <>
      {bas}
      <div className="ac-liste">{!pencere && <Haber hata={hata} not_={not_} />}
        <div className="yo-ust"><p>{v.kurumlar.length} kurum</p><button type="button" className="ac-dugme ana" onClick={() => { temizle(); setEkle(true); }}>Kurum açın</button></div>
        {v.kurumlar.length ? <Liste bas={["Kurum", "Tür", "Kullanıcı", "Açılış", "Durum", "Destek erişimi"]}>{v.kurumlar.map((x) => <tr key={x.id}><td data-ad="Kurum" data-rol="bas"><button type="button" className="ac-ac" onClick={() => { temizle(); setSec(x.id); }}>{x.ad}</button></td><td data-ad="Tür">{x.tur === "bayi" ? "Bayi" : "Müşteri"}</td><td data-ad="Kullanıcı">{x.kisi}</td><td data-ad="Açılış">{new Date(x.olustu).toLocaleDateString("tr-TR")}</td><td data-ad="Durum" data-rol="durum"><Durumu d={x.silinecek ? "Ayrılıyor" : x.durum} /></td><td data-ad="Destek erişimi">{x.destek ? (x.destek.durum === "Bekliyor" ? "Onay bekliyor" : `${zaman(x.destek.biter!)} saatine kadar`) : "Yok"}</td></tr>)}</Liste> : <p className="ac-yok">Henüz kurum yok. Sözleşmesi yapılan ilk kurumu buradan açın.</p>}</div>
      {pencere && <Cekmece ad={u ? u.ad : "Kurum açın"} kapat={() => { kapat(); temizle(); }}><Haber hata={hata} not_={not_} />
        {bag ? <Baglanti {...bag} /> : !u ? <form className="ac-form" onSubmit={ac}>
          <label>Kurum adı<input name="kurum" required minLength={2} maxLength={120} autoComplete="off" /></label><label>Tür<select name="tur"><option value="musteri">Müşteri</option><option value="bayi">Bayi</option></select></label>
          <label>Yöneticinin adı soyadı<input name="ad" required minLength={2} maxLength={80} autoComplete="off" /></label><label>Yöneticinin e-postası<input name="giris" type="email" required maxLength={200} autoComplete="off" autoCapitalize="none" /></label>
          <p>Diğer kullanıcıları ve şubeleri kurumun yöneticisi kendisi ekler.</p><button className="ac-dugme ana" disabled={bekle}>Kurumu açın ve bağlantı oluşturun</button></form> : <>
          {u.durum === "Etkin" && <section className="yo-destek"><h3>Destek erişimi</h3>
            {u.destek?.durum === "Onaylandı" ? <><p>Kurum onayladı. Erişim {zaman(u.destek.biter!)} saatinde kapanır.</p><button type="button" className="ac-dugme ana" disabled={bekle} onClick={async () => { if (await yap({ is: "destek-gec", id: u.destek!.id })) location.assign("/yonetim/siem"); }}>Kurumun paneline girin</button></> : u.destek ? <p>İsteğiniz kurumun yöneticisinin onayını bekliyor: {u.destek.neden}</p> : <form className="ac-form" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); await yap({ is: "destek-iste", kurum: u.id, neden: f.get("neden"), saat: Number(f.get("saat")) }, "İstek gönderildi. Kurum onaylayınca panele girebilirsiniz."); }}><label>Neden gerekiyor?<input name="neden" required minLength={5} maxLength={300} autoComplete="off" /></label><label>Süre<select name="saat" defaultValue="4"><option value="1">1 saat</option><option value="4">4 saat</option><option value="8">8 saat</option><option value="24">24 saat</option></select></label><button className="ac-dugme ana" disabled={bekle}>Erişim isteyin</button></form>}</section>}
          <section className="yo-destek yo-ek"><h3>Kayıt saklama süresi</h3><div className="ac-sec" role="group" aria-label="Saklama süresi">{([[30, "30 gün"], [180, "6 ay"], [730, "2 yıl"]] as const).map(([g, a]) => <button key={g} type="button" aria-pressed={u.sakla === g} disabled={bekle || u.sakla === g} onClick={() => void yap({ is: "kurum-sakla", kurum: u.id, gun: g }, "Saklama süresi değişti.")}>{a}</button>)}</div><p>Kısaltırsanız eski kayıtlar bir sonraki bakımda silinir.</p></section>
          <section className="yo-destek yo-ek"><h3>Ayrılma</h3>{u.silinecek ? <><p>Bütün verisi {new Date(u.silinecek).toLocaleDateString("tr-TR")} tarihinde kalıcı silinecek. O güne kadar kurum girip verisini indirebilir.</p><button type="button" className="ac-dugme" disabled={bekle} onClick={() => void yap({ is: "kurum-ayril", kurum: u.id, geri: true }, "Ayrılma durduruldu.")}>Ayrılmayı durdurun</button></> : <><p>Kurum 30 gün boyunca verisini indirebilir, sonra her şeyi kalıcı silinir.</p><Onayli ad="Ayrılmayı başlatın" soru="Evet, 30 günlük süreyi başlatın" bekle={bekle} yap={() => void yap({ is: "kurum-ayril", kurum: u.id }, "Ayrılma süreci başladı.")} /></>}</section>
          <div className="ac-eylem">{!u.girdi && <button type="button" className="ac-dugme" disabled={bekle} onClick={async () => { const y = await yap<{ baglanti: string }>({ is: "kurum-baglanti", kurum: u.id }); if (y) setBag({ yol: y.baglanti, kime: "yönetici" }); }}>İlk daveti yenileyin</button>}
            {u.durum === "Etkin" ? <Onayli ad="Hizmeti askıya alın" soru="Evet, kurumun girişini kapatın" bekle={bekle} yap={() => void yap({ is: "kurum-durum", kurum: u.id, aski: true }, "Kurum askıya alındı.")} /> : <button type="button" className="ac-dugme ana" disabled={bekle} onClick={() => void yap({ is: "kurum-durum", kurum: u.id, aski: false }, "Kurum yeniden açıldı.")}>Hizmeti yeniden açın</button>}</div></>}
      </Cekmece>}
    </>
  );
}
