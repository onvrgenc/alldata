"use client";

import { useCallback, useEffect, useState } from "react";
import { TUR, TUZAKLAR, type Kayit, type Tur, type UyariDurum } from "@/lib/siem/tur";
import type { Gorunum } from "@/lib/siem/depo";
import { Cekmece, Durumu } from "./Tablo";

const sayi = (n: number) => n.toLocaleString("tr-TR");
const SAAT: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Europe/Istanbul" }, TARIH: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", timeZone: "Europe/Istanbul" };
const zaman = (z: number) => { const g = (x: number) => new Date(x).toLocaleDateString("tr-TR", TARIH); return `${g(z) === g(Date.now()) ? "Bugün" : g(z)} ${new Date(z).toLocaleTimeString("tr-TR", SAAT)}`; };
const SURE: [number, string][] = [[1, "Son 24 saat"], [7, "Son 7 gün"], [30, "Son 30 gün"]];
const SEKME = ["Uyarılar", "Kayıtlar", "Kurallar", "Kaynaklar"] as const;
type Sinav = { kod: string; ad: string; oldu: boolean }[];
const sahte = (iz: string) => iz.startsWith("deneme:");
type Yanit = { hata?: string; kapali?: true; deneme?: Sinav } & Partial<Gorunum>;
async function iste(g: object): Promise<Yanit> {
  try {
    const r = await fetch("/yonetim/veri/siem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(g) });
    if (r.status === 401) { location.reload(); return { hata: "Oturum süresi doldu." }; }
    return await r.json();
  } catch { return { hata: "Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin." }; }
}

export default function Siem() {
  const [v, setV] = useState<Gorunum | null>(null), [hata, setHata] = useState(""), [kapali, setKapali] = useState(false), [bekle, setBekle] = useState(true), [okundu, setOkundu] = useState(0);
  const [gun, setGun] = useState(1), [sekme, setSekme] = useState(0), [sec, setSec] = useState<number | null>(null), [iz, setIz] = useState<Kayit[] | null>(null), [not_, setNot] = useState(""), [silme, setSilme] = useState(false), [sinav, setSinav] = useState<Sinav | null>(null), [dene, setDene] = useState(false);
  const yenile = useCallback(async () => {
    setBekle(true); const y = await iste({ is: "oku", gun }); setBekle(false);
    if (y.kapali) return setKapali(true);
    if (y.hata) return setHata(y.hata);
    setHata(""); setV(y as Gorunum); setOkundu(Date.now());
  }, [gun]);
  useEffect(() => { void yenile(); }, [yenile]);
  const yap = async (g: object) => { const y = await iste(g); if (y.hata) { setHata(y.hata); return false; } await yenile(); return true; };

  const sina = async () => { setDene(true); const y = await iste({ is: "kural-deneme" }); setDene(false); if (y.hata || !y.deneme) return setHata(y.hata ?? "Deneme tamamlanamadı."); setSinav(y.deneme); await yenile(); };
  const u = v?.uyarilar.find((x) => x.id === sec);
  const ac = async (id: number) => { setSec(id); setIz(null); const k = v!.uyarilar.find((x) => x.id === id)!; if (k.iz) { const y = await iste({ is: "oku", gun: 30, iz: k.iz }); setIz(y.kayitlar ?? []); } };

  const bas = <div className="ac-bas"><h1>AD SIEM</h1><p>Panelden, tarayıcıdan ve tuzak adreslerden gelen gerçek kayıtlar burada toplanır, kurallarla ilişkilendirilir.</p></div>;
  if (kapali) return <>{bas}<section className="si-kur"><h2>Veritabanı bağlı değil</h2><p>Kayıt tutmak için bir veritabanı gerekiyor. Bağlanana kadar hiçbir kayıt toplanmaz.</p><ol><li>Vercel'de alldata projesini açın, Storage bölümüne girin.</li><li>Neon (Postgres) veritabanı oluşturun: ücretsiz plan, Frankfurt bölgesi.</li><li>Veritabanını alldata projesine bağlayın ve siteyi yeniden yayınlayın.</li></ol></section></>;
  if (!v) return <>{bas}<p className="si-bos" role="status">{hata || "Kayıtlar okunuyor"}{hata && <button type="button" className="ac-dugme" onClick={yenile}>Yeniden deneyin</button>}</p></>;
  return (
    <>
      {bas}
      <div className="si-arac">
        <div className="ac-sec" role="group" aria-label="Süre seçin">{SURE.map(([g, a]) => <button key={g} type="button" aria-pressed={g === gun} onClick={() => setGun(g)}>{a}</button>)}</div>
        <p role="status">{bekle ? "Kayıtlar okunuyor" : `Son okuma ${new Date(okundu).toLocaleTimeString("tr-TR", SAAT)}`}</p>
        <button type="button" className="ac-dugme" disabled={bekle} onClick={yenile}>Yenileyin</button>
      </div>
      {hata && <p className="si-hata" role="alert">{hata}</p>}
      <dl className="ac-sayi">{([["Kayıt", v.sayi.kayit], ["Açık uyarı", v.sayi.acik], ["Farklı adres", v.sayi.adres], ["Tuzağa istek", v.sayi.tuzak]] as const).map(([a, n]) => <div key={a}><dt>{a}</dt><dd>{sayi(n)}</dd></div>)}</dl>
      <Cubuk veri={v.saat} gun={gun} an={okundu} />
      <div className="ac-liste">
        <div className="ac-sekme" role="group" aria-label="Listeler">{SEKME.map((a, i) => <button key={a} type="button" aria-pressed={i === sekme} onClick={() => setSekme(i)}>{a}</button>)}</div>
        {sekme === 0 && (v.uyarilar.length ? <div className="ac-tablo"><div className="ac-kay"><table><thead><tr>{["Uyarı", "Önem", "Durum", "Adres", "Kayıt", "Son görülme"].map((a) => <th key={a} scope="col">{a}</th>)}</tr></thead><tbody>{v.uyarilar.map((x) => <tr key={x.id}><td data-ad="Uyarı" data-rol="bas"><button type="button" className="ac-ac" onClick={() => ac(x.id)}>{x.baslik}</button>{sahte(x.iz) && <small className="si-dnm">Deneme</small>}</td><td data-ad="Önem"><Durumu d={x.onem} /></td><td data-ad="Durum" data-rol="durum"><Durumu d={x.durum} /></td><td data-ad="Adres"><code>{x.ip}</code></td><td data-ad="Kayıt">{x.adet}</td><td data-ad="Son görülme">{zaman(x.son)}</td></tr>)}</tbody></table></div></div> : <p className="ac-yok">Henüz uyarı yok. Bir kuralın koşulu oluşunca burada görünür.</p>)}
        {sekme === 1 && <Kayitlar l={v.kayitlar} />}
        {sekme === 2 && <><div className="si-dene"><p>Yedi saldırı örneği gerçek veritabanına yazılır ve kurallardan geçirilir. Uyarılar &quot;Deneme&quot; etiketiyle listeye düşer, sayılara katılmaz.</p><div><button type="button" className="ac-dugme ana" disabled={dene} onClick={sina}>{dene ? "Kurallar deneniyor" : "Kuralları deneyin"}</button>{(sinav || v.uyarilar.some((x) => sahte(x.iz))) && <button type="button" className="ac-dugme" disabled={dene} onClick={async () => { if (await yap({ is: "deneme-sil" })) setSinav(null); }}>Deneme kayıtlarını silin</button>}</div>{sinav && <p role="status"><b>{sinav.filter((x) => x.oldu).length} / {sinav.length} kural uyarı verdi.</b>{sinav.some((x) => !x.oldu) && ` Vermeyenler: ${sinav.filter((x) => !x.oldu).map((x) => x.ad).join(", ")}.`} {sinav.every((x) => x.oldu) && <button type="button" className="si-git" onClick={() => setSekme(0)}>Uyarıları görün</button>}</p>}</div><ul className="si-kural">{v.kurallar.map((k) => <li key={k.kod}><div><h3>{k.ad}</h3><p>{k.kosul}</p></div><Durumu d={k.onem} /><button type="button" role="switch" aria-checked={k.etkin} aria-label={`${k.ad} kuralı`} className="ac-anahtar" onClick={() => yap({ is: "kural", kod: k.kod, etkin: !k.etkin })} /></li>)}</ul></>}
        {sekme === 3 && <div className="si-kaynak">
          <ul>{[...new Set(Object.values(TUR).map((t) => t.kaynak))].map((a) => { const l = v.kaynak.filter((k) => TUR[k.tur].kaynak === a), n = l.reduce((t, k) => t + k.adet, 0); return <li key={a}><strong>{a}</strong><span>{n ? `${sayi(n)} kayıt, sonuncusu ${zaman(Math.max(...l.map((k) => k.son)))}` : "Henüz kayıt yok"}</span></li>; })}</ul>
          <h2>Etkin tuzaklar</h2><p>Sitede bulunmayan bu adreslere yalnızca açık arayanlar gider. Hepsi sıradan bir &quot;bulunamadı&quot; yanıtı döner.</p>
          <dl>{TUZAKLAR.map(([k, a, y]) => <div key={k}><dt>{a}</dt><dd>{y.map((x) => <code key={x}>{x.replace(/\/?:yol\*/, "/").replace(":ek", "*")}</code>)}</dd></div>)}</dl>
          <h2>Ne kaydediliyor?</h2><p>Zaman, olayın türü, ülke, tarayıcı bilgisi ve son bölümü silinmiş adres. Tam IP adresi, yazılan kullanıcı adı ve parola kaydedilmez. 30 günü geçen kayıtlar yeni kayıt geldikçe ya da bu ekran açıldıkça silinir.</p>
          <div className="ac-eylem"><button type="button" className="ac-dugme" onClick={async () => { if (await yap({ is: "deneme" })) { setNot("Deneme kaydı gönderildi, birkaç saniye içinde listede görünür."); setTimeout(yenile, 1500); } }}>Deneme kaydı gönderin</button>
            {silme ? <><button type="button" className="ac-dugme sil" onClick={async () => { setSilme(false); if (await yap({ is: "sil" })) setNot("Bütün kayıtlar ve uyarılar silindi."); }}>Evet, hepsini silin</button><button type="button" className="ac-dugme" onClick={() => setSilme(false)}>Vazgeçin</button></> : <button type="button" className="ac-dugme sil" onClick={() => setSilme(true)}>Bütün kayıtları silin</button>}</div>
          <p role="status">{not_}</p></div>}
      </div>
      {u && <Cekmece ad={u.baslik} kapat={() => setSec(null)}>
        <p className="si-ozet">{u.ozet}</p>
        <dl className="ac-kunye"><div><dt>Önem</dt><dd><Durumu d={u.onem} /></dd></div><div><dt>Durum</dt><dd><Durumu d={u.durum} /></dd></div><div><dt>Kural</dt><dd>{v.kurallar.find((k) => k.kod === u.kural)?.kosul}</dd></div><div><dt>İlk görülme</dt><dd>{zaman(u.ilk)}</dd></div><div><dt>Son görülme</dt><dd>{zaman(u.son)}</dd></div></dl>
        {u.iz && <><h3>Aynı adresin son kayıtları</h3>{iz === null ? <p role="status">Kayıtlar okunuyor</p> : <ol className="ac-iz si-iz">{iz.slice(0, 40).map((k) => <li key={k.id}><time>{zaman(k.zaman)}</time><span>{TUR[k.tur].ad}{k.hedef && `: ${k.hedef}`}</span></li>)}</ol>}</>}
        <div className="ac-eylem">{([["Üstlenin", "İnceleniyor", ["Açık"]], ["Çözüldü olarak kapatın", "Çözüldü", ["Açık", "İnceleniyor"]], ["Yeniden açın", "Açık", ["Çözüldü"]]] as [string, UyariDurum, string[]][]).filter(([, , n]) => n.includes(u.durum)).map(([a, d], i) => <button key={a} type="button" className={i ? "ac-dugme" : "ac-dugme ana"} onClick={() => yap({ is: "durum", id: u.id, durum: d })}>{a}</button>)}</div>
      </Cekmece>}
    </>
  );
}

function Cubuk({ veri, gun, an }: { veri: number[]; gun: number; an: number }) {
  const tepe = Math.max(1, ...veri), [s, setS] = useState<number | null>(null), n = veri.length, ad = (i: number) => { const d = new Date(an - (n - 1 - i) * (gun === 1 ? 3600e3 : 86400e3)); return gun === 1 ? `${d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })}'e kadarki 1 saat` : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" }); };
  const g = s !== null && s < n ? s : null, toplam = veri.reduce((a, b) => a + b, 0);
  return (
    <section className="ac-grafik si-grafik"><header><h2>{gun === 1 ? "Saatlere göre kayıt" : "Günlere göre kayıt"}</h2><p aria-live="polite">{g === null ? <>Toplam <b>{sayi(toplam)} kayıt</b></> : <>{ad(g)}: <b>{sayi(veri[g])} kayıt</b></>}</p></header>
      <div className="ac-cubuk" onPointerLeave={() => setS(null)}>{veri.map((v, i) => <button key={i} type="button" data-tepe={i === g || undefined} aria-label={`${ad(i)}: ${sayi(v)} kayıt`} onPointerEnter={() => setS(i)} onFocus={() => setS(i)} onBlur={() => setS(null)} onClick={() => setS(i)}><i style={{ height: v ? `${Math.max(2, (v / tepe) * 100)}%` : 0 }} /></button>)}</div>
      <div className="ac-eksen" aria-hidden="true"><span>{gun === 1 ? "24 saat önce" : `${gun} gün önce`}</span><span>Şimdi</span></div></section>
  );
}

function Kayitlar({ l }: { l: Kayit[] }) {
  const [q, setQ] = useState(""), [t, setT] = useState(""), k = q.trim().toLocaleLowerCase("tr");
  const g = l.filter((x) => (!t || x.tur === t) && (!k || [TUR[x.tur].ad, x.ip, x.ulke, x.hedef, x.ajan].some((h) => h.toLocaleLowerCase("tr").includes(k))));
  return (
    <div className="ac-tablo"><div className="ac-arac"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Adres, hedef ya da tarayıcı" aria-label="Kayıtlarda arayın" /><select value={t} onChange={(e) => setT(e.target.value)} aria-label="Kayıt türü seçin"><option value="">Tür: hepsi</option>{(Object.keys(TUR) as Tur[]).map((x) => <option key={x} value={x}>{TUR[x].ad}</option>)}</select></div>
      {g.length ? <div className="ac-kay"><table><thead><tr>{["Olay", "Önem", "Adres", "Ülke", "Ayrıntı", "Zaman"].map((a) => <th key={a} scope="col">{a}</th>)}</tr></thead><tbody>{g.map((x) => <tr key={x.id}><td data-ad="Olay" data-rol="bas">{TUR[x.tur].ad}{sahte(x.iz) && <small className="si-dnm">Deneme</small>}</td><td data-ad="Önem" data-rol="durum"><Durumu d={TUR[x.tur].onem} /></td><td data-ad="Adres"><code>{x.ip}</code></td><td data-ad="Ülke">{x.ulke || "Bilinmiyor"}</td><td data-ad="Ayrıntı">{x.hedef || "Yok"}<small className="si-ajan">{x.ajan}</small></td><td data-ad="Zaman">{zaman(x.zaman)}</td></tr>)}</tbody></table></div> : <p className="ac-yok">{l.length ? "Eşleşen kayıt yok. Aramayı kısaltın ya da süzgeci kaldırın." : "Bu sürede kayıt yok."}</p>}
      {l.length === 300 && <p className="si-dip">En yeni 300 kayıt gösteriliyor.</p>}</div>
  );
}
