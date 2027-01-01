"use client";

import { useCallback, useEffect, useState } from "react";
import { TUR, TUZAKLAR, type Kayit, type Tur, type UyariDurum } from "@/lib/siem/tur";
import type { Gorunum } from "@/lib/siem/depo";
import { iste, saatYaz, zaman } from "./ortak";
import { Cekmece, Durumu } from "./Tablo";

const sayi = (n: number) => n.toLocaleString("tr-TR");
const SURE: [number, string][] = [[1, "Son 24 saat"], [7, "Son 7 gün"], [30, "Son 30 gün"], [180, "Son 6 ay"], [730, "Son 2 yıl"]];
const SEKME = ["Uyarılar", "Kayıtlar", "Kurallar", "Kaynaklar"] as const;
type V = Gorunum & { kim: { kurum: string; sube: string; uyari: boolean; kural: boolean; sil: boolean; platform: boolean } };
const sor = (g: object) => iste<V>("siem", g);

export default function Siem() {
  const [v, setV] = useState<V | null>(null), [hata, setHata] = useState(""), [bekle, setBekle] = useState(true), [okundu, setOkundu] = useState(0);
  const [gun, setGun] = useState(1), [sekme, setSekme] = useState(0), [sec, setSec] = useState<number | null>(null), [iz, setIz] = useState<Kayit[] | null>(null), [not_, setNot] = useState(""), [silme, setSilme] = useState(false);
  const yenile = useCallback(async () => {
    setBekle(true); const y = await sor({ is: "oku", gun }); setBekle(false);
    if (y.hata) return setHata(y.hata);
    setHata(""); setV(y); setOkundu(Date.now());
  }, [gun]);
  useEffect(() => { void yenile(); }, [yenile]);
  const yap = async (g: object) => { const y = await sor(g); if (y.hata) { setHata(y.hata); return false; } await yenile(); return true; };

  /* Tuzak adresler alldata.com.tr üzerindedir, kurumlara gösterilmez. */
  const kurallar = v?.kurallar.filter((k) => v.kim.platform || !["SI-04", "SI-05"].includes(k.kod)) ?? [];
  const u = v?.uyarilar.find((x) => x.id === sec);
  const ac = async (id: number) => { setSec(id); setIz(null); const k = v!.uyarilar.find((x) => x.id === id)!; if (k.iz) { const y = await sor({ is: "oku", gun: v!.sakla, iz: k.iz }); setIz(y.kayitlar ?? []); } };

  const bas = <div className="ac-bas"><h1>AD SIEM</h1><p>{!v ? "Kayıtlar burada toplanır, kurallarla ilişkilendirilir." : v.kim.platform ? "Panelden, tarayıcıdan ve tuzak adreslerden gelen gerçek kayıtlar burada toplanır, kurallarla ilişkilendirilir." : `${v.kim.sube || v.kim.kurum} kayıtları. Şu an panel girişleri ve taramalar izleniyor, kendi cihazlarınızı ekleyebileceğiniz sürüm hazırlanıyor.`}</p></div>;
  if (!v) return <>{bas}<p className="si-bos" role="status">{hata || "Kayıtlar okunuyor"}{hata && <button type="button" className="ac-dugme" onClick={yenile}>Yeniden deneyin</button>}</p></>;
  return (
    <>
      {bas}
      <div className="si-arac">
        <div className="ac-sec" role="group" aria-label="Süre seçin">{SURE.filter(([g]) => g <= v.sakla).map(([g, a]) => <button key={g} type="button" aria-pressed={g === gun} onClick={() => setGun(g)}>{a}</button>)}</div>
        <p role="status">{bekle ? "Kayıtlar okunuyor" : `Son okuma ${saatYaz(okundu)}`}</p>
        <button type="button" className="ac-dugme" disabled={bekle} onClick={yenile}>Yenileyin</button>
      </div>
      {hata && <p className="si-hata" role="alert">{hata}</p>}
      <dl className="ac-sayi">{([["Kayıt", v.sayi.kayit], ["Açık uyarı", v.sayi.acik], ["Farklı adres", v.sayi.adres], ["Tuzağa istek", v.sayi.tuzak]] as const).slice(0, v.kim.platform ? 4 : 3).map(([a, n]) => <div key={a}><dt>{a}</dt><dd>{sayi(n)}</dd></div>)}</dl>
      <Cubuk veri={v.saat} gun={gun} an={okundu} />
      <div className="ac-liste">
        <div className="ac-sekme" role="group" aria-label="Listeler">{SEKME.map((a, i) => <button key={a} type="button" aria-pressed={i === sekme} onClick={() => setSekme(i)}>{a}</button>)}</div>
        {sekme === 0 && (v.uyarilar.length ? <div className="ac-tablo"><div className="ac-kay"><table><thead><tr>{["Uyarı", "Önem", "Durum", "Adres", "Kayıt", "Son görülme"].map((a) => <th key={a} scope="col">{a}</th>)}</tr></thead><tbody>{v.uyarilar.map((x) => <tr key={x.id}><td data-ad="Uyarı" data-rol="bas"><button type="button" className="ac-ac" onClick={() => ac(x.id)}>{x.baslik}</button></td><td data-ad="Önem"><Durumu d={x.onem} /></td><td data-ad="Durum" data-rol="durum"><Durumu d={x.durum} /></td><td data-ad="Adres"><code>{x.ip}</code></td><td data-ad="Kayıt">{x.adet}</td><td data-ad="Son görülme">{zaman(x.son)}</td></tr>)}</tbody></table></div></div> : <p className="ac-yok">Henüz uyarı yok. Bir kuralın koşulu oluşunca burada görünür.</p>)}
        {sekme === 1 && <Kayitlar l={v.kayitlar} />}
        {sekme === 2 && <ul className="si-kural">{kurallar.map((k) => <li key={k.kod}><div><h3>{k.ad}</h3><p>{k.kosul}</p></div><Durumu d={k.onem} /><button type="button" role="switch" aria-checked={k.etkin} aria-label={`${k.ad} kuralı`} className="ac-anahtar" disabled={!v.kim.kural} onClick={() => yap({ is: "kural", kod: k.kod, etkin: !k.etkin })} /></li>)}</ul>}
        {sekme === 3 && <div className="si-kaynak">
          <ul>{[...new Set(Object.values(TUR).map((t) => t.kaynak))].filter((a) => v.kim.platform || (a !== "Tuzak adresler" && a !== "AD Center")).map((a) => { const l = v.kaynak.filter((k) => TUR[k.tur].kaynak === a), n = l.reduce((t, k) => t + k.adet, 0); return <li key={a}><strong>{a}</strong><span>{n ? `${sayi(n)} kayıt, sonuncusu ${zaman(Math.max(...l.map((k) => k.son)))}` : "Henüz kayıt yok"}</span></li>; })}</ul>
          {v.kim.platform && <><h2>Etkin tuzaklar</h2><p>Sitede bulunmayan bu adreslere yalnızca açık arayanlar gider. Hepsi sıradan bir &quot;bulunamadı&quot; yanıtı döner.</p>
          <dl>{TUZAKLAR.map(([k, a, y]) => <div key={k}><dt>{a}</dt><dd>{y.map((x) => <code key={x}>{x.replace(/\/?:yol\*/, "/").replace(":ek", "*")}</code>)}</dd></div>)}</dl></>}
          <h2>Ne kaydediliyor?</h2><p>Zaman, olayın türü, ülke, tarayıcı bilgisi ve son bölümü silinmiş adres. Tam IP adresi, yazılan kullanıcı adı ve parola kaydedilmez. {({ 30: "30 günü", 180: "6 ayı", 730: "2 yılı" } as Record<number, string>)[v.sakla]} geçen kayıtlar kendiliğinden silinir. Süre hizmet paketinize göredir.</p>
          <div className="ac-eylem">{v.kim.kural && <button type="button" className="ac-dugme" onClick={async () => { if (await yap({ is: "deneme" })) { setNot("Deneme kaydı gönderildi, birkaç saniye içinde listede görünür."); setTimeout(yenile, 1500); } }}>Deneme kaydı gönderin</button>}
            {!v.kim.sil ? null : silme ? <><button type="button" className="ac-dugme sil" onClick={async () => { setSilme(false); if (await yap({ is: "sil" })) setNot("Bütün kayıtlar ve uyarılar silindi."); }}>Evet, hepsini silin</button><button type="button" className="ac-dugme" onClick={() => setSilme(false)}>Vazgeçin</button></> : <button type="button" className="ac-dugme sil" onClick={() => setSilme(true)}>Bütün kayıtları silin</button>}</div>
          <p role="status">{not_}</p></div>}
      </div>
      {u && <Cekmece ad={u.baslik} kapat={() => setSec(null)}>
        <p className="si-ozet">{u.ozet}</p>
        <dl className="ac-kunye"><div><dt>Önem</dt><dd><Durumu d={u.onem} /></dd></div><div><dt>Durum</dt><dd><Durumu d={u.durum} /></dd></div><div><dt>Kural</dt><dd>{v.kurallar.find((k) => k.kod === u.kural)?.kosul}</dd></div><div><dt>İlk görülme</dt><dd>{zaman(u.ilk)}</dd></div><div><dt>Son görülme</dt><dd>{zaman(u.son)}</dd></div></dl>
        {u.iz && <><h3>Aynı adresin son kayıtları</h3>{iz === null ? <p role="status">Kayıtlar okunuyor</p> : <ol className="ac-iz si-iz">{iz.slice(0, 40).map((k) => <li key={k.id}><time>{zaman(k.zaman)}</time><span>{TUR[k.tur].ad}{k.hedef && `: ${k.hedef}`}</span></li>)}</ol>}</>}
        {v.kim.uyari && <div className="ac-eylem">{([["Üstlenin", "İnceleniyor", ["Açık"]], ["Çözüldü olarak kapatın", "Çözüldü", ["Açık", "İnceleniyor"]], ["Yeniden açın", "Açık", ["Çözüldü"]]] as [string, UyariDurum, string[]][]).filter(([, , n]) => n.includes(u.durum)).map(([a, d], i) => <button key={a} type="button" className={i ? "ac-dugme" : "ac-dugme ana"} onClick={() => yap({ is: "durum", id: u.id, durum: d })}>{a}</button>)}</div>}
      </Cekmece>}
    </>
  );
}

function Cubuk({ veri, gun, an }: { veri: number[]; gun: number; an: number }) {
  const tepe = Math.max(1, ...veri), [s, setS] = useState<number | null>(null), n = veri.length, ad = (i: number) => { const d = new Date(an - (n - 1 - i) * ((gun * 86400e3) / n)); return gun === 1 ? `${d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })}'e kadarki 1 saat` : `${d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" })}${gun > 31 ? " tarihine kadarki dönem" : ""}`; };
  const g = s !== null && s < n ? s : null, toplam = veri.reduce((a, b) => a + b, 0);
  return (
    <section className="ac-grafik si-grafik"><header><h2>{gun === 1 ? "Saatlere göre kayıt" : gun < 31 ? "Günlere göre kayıt" : "Zamana göre kayıt"}</h2><p aria-live="polite">{g === null ? <>Toplam <b>{sayi(toplam)} kayıt</b></> : <>{ad(g)}: <b>{sayi(veri[g])} kayıt</b></>}</p></header>
      <div className="ac-cubuk" onPointerLeave={() => setS(null)}>{veri.map((v, i) => <button key={i} type="button" data-tepe={i === g || undefined} aria-label={`${ad(i)}: ${sayi(v)} kayıt`} onPointerEnter={() => setS(i)} onFocus={() => setS(i)} onBlur={() => setS(null)} onClick={() => setS(i)}><i style={{ height: v ? `${Math.max(2, (v / tepe) * 100)}%` : 0 }} /></button>)}</div>
      <div className="ac-eksen" aria-hidden="true"><span>{gun === 1 ? "24 saat önce" : gun < 31 ? `${gun} gün önce` : gun === 180 ? "6 ay önce" : "2 yıl önce"}</span><span>Şimdi</span></div></section>
  );
}

function Kayitlar({ l }: { l: Kayit[] }) {
  const [q, setQ] = useState(""), [t, setT] = useState(""), k = q.trim().toLocaleLowerCase("tr");
  const g = l.filter((x) => (!t || x.tur === t) && (!k || [TUR[x.tur].ad, x.ip, x.ulke, x.hedef, x.ajan].some((h) => h.toLocaleLowerCase("tr").includes(k))));
  return (
    <div className="ac-tablo"><div className="ac-arac"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Adres, hedef ya da tarayıcı" aria-label="Kayıtlarda arayın" /><select value={t} onChange={(e) => setT(e.target.value)} aria-label="Kayıt türü seçin"><option value="">Tür: hepsi</option>{(Object.keys(TUR) as Tur[]).map((x) => <option key={x} value={x}>{TUR[x].ad}</option>)}</select></div>
      {g.length ? <div className="ac-kay"><table><thead><tr>{["Olay", "Önem", "Adres", "Ülke", "Ayrıntı", "Zaman"].map((a) => <th key={a} scope="col">{a}</th>)}</tr></thead><tbody>{g.map((x) => <tr key={x.id}><td data-ad="Olay" data-rol="bas">{TUR[x.tur].ad}</td><td data-ad="Önem" data-rol="durum"><Durumu d={TUR[x.tur].onem} /></td><td data-ad="Adres"><code>{x.ip}</code></td><td data-ad="Ülke">{x.ulke || "Bilinmiyor"}</td><td data-ad="Ayrıntı">{x.hedef || "Yok"}<small className="si-ajan">{x.ajan}</small></td><td data-ad="Zaman">{zaman(x.zaman)}</td></tr>)}</tbody></table></div> : <p className="ac-yok">{l.length ? "Eşleşen kayıt yok. Aramayı kısaltın ya da süzgeci kaldırın." : "Bu sürede kayıt yok."}</p>}
      {l.length === 300 && <p className="si-dip">En yeni 300 kayıt gösteriliyor.</p>}</div>
  );
}
