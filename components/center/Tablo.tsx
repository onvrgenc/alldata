"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ton, type Tablo as T, type Tip } from "@/lib/center";
import { useHafiza } from "./Durum";

export function Durumu({ d }: { d: string }) { return <span className="ac-d" data-t={ton(d)}>{d}</span>; }
function Hucre({ v, tip }: { v: string; tip?: Tip }) {
  if (tip === "kod") return <code>{v}</code>;
  if (tip === "durum") return <Durumu d={v} />;
  if (tip === "puan") return Number.isNaN(Number(v)) ? <>{v}</> : <span className="ac-puan"><b>{v}</b><i><i style={{ width: `${v}%` }} /></i></span>;
  return <>{v}</>;
}

/* Sağdan açılan pencere. Tarayıcının kendi dialog öğesi odağı ve Esc tuşunu yönetir. */
export function Cekmece({ ad, kapat, children }: { ad: string; kapat: () => void; children: React.ReactNode }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={r} className="ac-cekmece" aria-label={ad} onCancel={(e) => { e.preventDefault(); kapat(); }} onClick={(e) => { if (e.target === r.current) kapat(); }}>
      <div><header><h2>{ad}</h2><button type="button" className="ac-dugme" onClick={kapat}>Kapatın</button></header>{children}</div>
    </dialog>
  );
}

export default function Tablo({ t, k, ara: ilkAra = "" }: { t: T; k: string; ara?: string }) {
  const { oku, yaz } = useHafiza(), satir = oku(k, t.satir);
  const [ara, setAra] = useState(ilkAra), [suz, setSuz] = useState(""), [acik, setAcik] = useState<number | null>(null), [ekle, setEkle] = useState(false);
  const degis = (i: number, kol: number, v: string) => yaz(k, satir.map((s, j) => (j === i ? s.map((h, l) => (l === kol ? v : h)) : s)));
  const q = ara.trim().toLocaleLowerCase("tr"), secenek = t.suz === undefined ? [] : [...new Set(satir.map((s) => s[t.suz!]))];
  const gor = satir.map((s, i) => ({ s, i })).filter(({ s }) => (!suz || s[t.suz!] === suz) && (!q || s.some((h) => h.toLocaleLowerCase("tr").includes(q))));
  const durum = t.kolon.findIndex(([, tip]) => tip === "durum"), sec = acik === null ? null : satir[acik];
  const iz = sec && t.iz ? sec.map((h) => t.iz![h]).find(Boolean) : undefined;

  function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    yaz(k, [t.kolon.map(([, tip], i) => (tip === "anahtar" ? "0" : tip === "durum" ? "Bekliyor" : tip === "puan" ? "Ölçülmedi" : String(f.get(`k${i}`) ?? "").trim() || "Yok")), ...satir]);
    setEkle(false); setAra(""); setSuz("");
  }
  return (
    <section className="ac-tablo" aria-label={t.ad}>
      <div className="ac-arac">
        <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder="Listede arayın" aria-label={`${t.ad} içinde arayın`} />
        {secenek.length > 1 && <select value={suz} onChange={(e) => setSuz(e.target.value)} aria-label={`${t.kolon[t.suz!][0]} seçin`}><option value="">{t.kolon[t.suz!][0]}: hepsi</option>{secenek.map((s) => <option key={s}>{s}</option>)}</select>}
        {t.ekle && <button type="button" className="ac-dugme ana" onClick={() => setEkle(true)}>{t.ekle}</button>}
      </div>
      {gor.length ? <div className="ac-kay"><table>
        <thead><tr>{t.kolon.map(([a]) => <th key={a} scope="col">{a}</th>)}</tr></thead>
        <tbody>{gor.map(({ s, i }) => (
          <tr key={i}>{t.kolon.map(([a, tip], j) => (
            <td key={a} data-ad={a} data-rol={j === 0 ? "bas" : j === durum ? "durum" : tip === "anahtar" ? "anahtar" : j > 3 ? "ek" : undefined}>
              {j === 0 ? <button type="button" className="ac-ac" onClick={() => setAcik(i)}><Hucre v={s[j]} tip={tip} /></button>
                : tip === "anahtar" ? <button type="button" role="switch" aria-checked={s[j] === "1"} aria-label={`${s[0]}: ${a}`} className="ac-anahtar" onClick={() => degis(i, j, s[j] === "1" ? "0" : "1")} />
                : <Hucre v={s[j]} tip={tip} />}
            </td>))}</tr>))}</tbody>
      </table></div> : <p className="ac-yok">Eşleşen kayıt yok. Aramayı kısaltın ya da süzgeci kaldırın.</p>}

      {sec && acik !== null && (
        <Cekmece ad={sec[0]} kapat={() => setAcik(null)}>
          <dl className="ac-kunye">{t.kolon.slice(1).map(([a, tip], j) => <div key={a}><dt>{a}</dt><dd>{tip === "anahtar" ? (sec[j + 1] === "1" ? "Evet" : "Hayır") : <Hucre v={sec[j + 1]} tip={tip} />}</dd></div>)}</dl>
          {iz && <><h3>Olayın akışı</h3><ol className="ac-iz">{iz.map(([z, m], i) => <li key={i}><time>{z}</time><span>{m}</span></li>)}</ol></>}
          <div className="ac-eylem">
            {t.eylem?.filter((e) => !e.ne || e.ne.includes(sec[e.kolon])).map((e, i) => <button key={e.ad} type="button" className={i ? "ac-dugme" : "ac-dugme ana"} onClick={() => degis(acik, e.kolon, e.deger)}>{e.ad}</button>)}
            {t.ekle && <button type="button" className="ac-dugme sil" onClick={() => { yaz(k, satir.filter((_, j) => j !== acik)); setAcik(null); }}>Listeden silin</button>}
          </div>
        </Cekmece>
      )}
      {ekle && (
        <Cekmece ad={t.ekle!} kapat={() => setEkle(false)}>
          <form className="ac-form" onSubmit={gonder}>
            {t.kolon.map(([a, tip], i) => (tip === "anahtar" || tip === "durum" || tip === "puan" ? null : <label key={a}>{a}<input name={`k${i}`} required={i === 0} autoComplete="off" autoCapitalize={tip === "kod" ? "none" : undefined} /></label>))}
            <p>Bu ekran örnek veriyle çalışır. Eklediğiniz kayıt sayfa yenilenince silinir.</p>
            <button type="submit" className="ac-dugme ana">{t.ekle}</button>
          </form>
        </Cekmece>
      )}
    </section>
  );
}
