"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cikis } from "@/app/yonetim/islem";
import Ikon from "@/components/Ikon";
import Logo from "@/components/Logo";
import Tarayici from "@/components/Tarayici";
import { BOLUMLER, GRUPLAR, SITE_PUAN, type Bolum } from "@/lib/center";
import { useHafiza } from "./Durum";
import Siem from "./Siem";
import { Dagilim, Harita, Hatlar, Isi, Portlar, Saatlik } from "./Gorsel";
import Tablo, { Durumu } from "./Tablo";

const adres = (y: string) => (y ? `/yonetim/${y}` : "/yonetim");
const bul = (y: string) => BOLUMLER.find((b) => b.yol === y)!;

export default function Center({ yol }: { yol: string }) {
  const b = bul(yol), [menu, setMenu] = useState(false), [ara, setAra] = useState(false), p = usePathname();
  useEffect(() => { setMenu(false); }, [p]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setAra(true); } else if (e.key === "Escape") setMenu(false); };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, []);
  useEffect(() => { document.querySelector('.ac-menu [aria-current="page"]')?.scrollIntoView({ block: "nearest" }); }, [yol]);
  return (
    <div className="ac" data-menu={menu || undefined}>
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <aside className="ac-yan" id="ac-menu">
        <Link href="/" className="ac-logo" aria-label="AllData ana sayfa"><Logo /></Link>
        <nav className="ac-menu" aria-label="AD Center bölümleri">{GRUPLAR.map((g) => <div key={g.ad}><h2>{g.ad}</h2><ul>{g.bolum.map((x) => <li key={x.yol}><Link href={adres(x.yol)} prefetch={false} aria-current={x.yol === yol ? "page" : undefined}><Ikon ad={x.ikon} />{x.ad}</Link></li>)}</ul></div>)}</nav>
      </aside>
      <button type="button" className="ac-perde" aria-label="Menüyü kapatın" tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)} />
      <div className="ac-ana">
        <header className="ac-ust">
          <button type="button" className="ac-menu-ac" aria-expanded={menu} aria-controls="ac-menu" onClick={() => setMenu(!menu)}><i /><i /><i /><span className="gizli">Menü</span></button>
          <strong>AD Center</strong>
          <button type="button" className="ac-ara-ac" onClick={() => setAra(true)}><Ikon ad="ara" /><span>Bütün panelde arayın</span><kbd>Ctrl K</kbd></button>
          <form action={cikis}><button type="submit" className="ac-cik">Çıkış yapın</button></form>
        </header>
        {yol !== "scanner" && yol !== "siem" && <p className="ac-ornek"><b>Örnek veri.</b> Bu bölüm tasarım aşamasında. Yaptığınız değişiklikler sayfa yenilenince silinir.</p>}
        <main id="icerik">{yol === "scanner" ? <div className="ac-tarayici"><Tarayici /></div> : yol === "siem" ? <Siem /> : <Icerik key={yol} b={b} />}</main>
      </div>
      {ara && <Arama kapat={() => setAra(false)} />}
    </div>
  );
}

function Icerik({ b }: { b: Bolum }) {
  const s = useSearchParams(), t = Number(s.get("t")), [sekme, setSekme] = useState(b.tablo[t] ? t : 0), q = s.get("ara") ?? "", genel = b.yol === "";
  useEffect(() => { if (b.tablo[t]) setSekme(t); }, [t, q, b]);
  return (
    <>
      <div className="ac-bas"><h1>{b.ad}</h1><p>{b.ozet}</p></div>
      {b.ozel === "harita" && <Harita ad={genel ? "Denemeler nereden geliyor?" : "Ülkelere göre deneme"} />}
      {b.sayi && <dl className="ac-sayi">{b.sayi.map(([a, d, n]) => <div key={a}><dt>{a}</dt><dd>{d}{n && <small>{n}</small>}</dd></div>)}</dl>}
      {genel && <Genel />}
      {(b.saatlik || b.dagilim) && !genel && <div className="ac-gor">{b.saatlik && <Saatlik {...b.saatlik} />}{b.dagilim && <Dagilim {...b.dagilim} />}</div>}
      {b.ozel === "portlar" && <Portlar />}{b.ozel === "hatlar" && <Hatlar />}{b.ozel === "isi" && <Isi />}
      {b.tablo.length > 0 && <div className="ac-liste">
        {b.tablo.length > 1 ? <div className="ac-sekme" role="group" aria-label="Listeler">{b.tablo.map((x, i) => <button key={x.ad} type="button" aria-pressed={i === sekme} onClick={() => setSekme(i)}>{x.ad}</button>)}</div> : <h2>{b.tablo[0].ad}</h2>}
        <Tablo key={`${sekme}|${q}`} t={b.tablo[sekme]} k={`${b.yol}/${sekme}`} ara={sekme === t ? q : ""} />
      </div>}
    </>
  );
}

const URUN: [string, string, string][] = [["waf", "14 uygulama", "Çalışıyor"], ["dns", "3 alan adı", "Çalışıyor"], ["ddos", "1 saldırı ayıklanıyor", "Sürüyor"], ["firewall", "46 kural", "Onay bekliyor"], ["vpn", "5 kişi bağlı", "Çalışıyor"], ["sd-wan", "8 hattın 1'i kesik", "Uyarı"], ["switch", "38 anahtarın 1'i arızalı", "Arızalı"], ["wifi", "238 cihaz bağlı", "Çalışıyor"], ["nac", "2 cihaz ayrı ağda", "Bekliyor"], ["siem", "97 kaynağın 1'i kesik", "Uyarı"]];
function Genel() {
  const { oku } = useHafiza(), olay = oku("olaylar/0", bul("olaylar").tablo[0].satir).filter((o) => o[3] !== "Çözüldü");
  return (
    <>
      <div className="ac-iki">
        <section><header><h2>Açık olaylar</h2><Link href="/yonetim/olaylar" prefetch={false}>Bütün olaylar</Link></header>
          {olay.length ? <ul className="ac-olay">{olay.map((o) => <li key={o[1]}><Durumu d={o[2]} /><Link href={`/yonetim/olaylar?ara=${o[1]}`} prefetch={false}>{o[0]}</Link><small>{o[4]}, {o[6]}, {o[5]}</small></li>)}</ul> : <p className="ac-yok">Açık olay yok.</p>}</section>
        <Saatlik {...bul("").saatlik!} />
      </div>
      <div className="ac-iki">
        <section><header><h2>Ürünlerin durumu</h2></header><ul className="ac-urun">{URUN.map(([y, m, d]) => <li key={y}><Ikon ad={bul(y).ikon} /><Link href={adres(y)} prefetch={false}>{bul(y).ad}</Link><span>{m}</span><Durumu d={d} /></li>)}</ul></section>
        <section><header><h2>Site puanları</h2><Link href="/yonetim/siteler" prefetch={false}>Bütün siteler</Link></header><ul className="ac-site">{SITE_PUAN.map(([a, p]) => <li key={a}><code>{a}</code><b>{p}</b><i><i style={{ width: `${p}%` }} /></i></li>)}</ul></section>
      </div>
    </>
  );
}

/* Bölümlerde ve bütün listelerde arar. */
function Arama({ kapat }: { kapat: () => void }) {
  const r = useRef<HTMLDialogElement>(null), [q, setQ] = useState(""), { oku } = useHafiza(), git = useRouter();
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  const k = q.trim().toLocaleLowerCase("tr"), var_ = (s: string) => s.toLocaleLowerCase("tr").includes(k);
  const bolum = BOLUMLER.filter((b) => !k || var_(b.ad)).slice(0, k ? 6 : 8);
  const kayit = k.length < 2 ? [] : BOLUMLER.flatMap((b) => b.tablo.flatMap((t, ti) => oku(`${b.yol}/${ti}`, t.satir).filter((s) => s.some(var_)).map((s) => ({ s, b, t, ti })))).slice(0, 14);
  const ilk = bolum[0] && k ? adres(bolum[0].yol) : kayit[0] ? `${adres(kayit[0].b.yol)}?t=${kayit[0].ti}&ara=${encodeURIComponent(kayit[0].s[0])}` : null;
  return (
    <dialog ref={r} className="ac-arama" aria-label="Bütün panelde arayın" onCancel={(e) => { e.preventDefault(); kapat(); }} onClick={(e) => { if (e.target === r.current) kapat(); }}>
      <div><form onSubmit={(e) => { e.preventDefault(); if (ilk) { git.push(ilk); kapat(); } }}><Ikon ad="ara" /><input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Adres, kişi, kural ya da bölüm" aria-label="Aranacak metin" /><button type="button" className="ac-dugme" onClick={kapat}>Kapatın</button></form>
        {bolum.length > 0 && <><h2>Bölümler</h2><ul>{bolum.map((b) => <li key={b.yol}><Link href={adres(b.yol)} prefetch={false} onClick={kapat}><Ikon ad={b.ikon} />{b.ad}</Link></li>)}</ul></>}
        {kayit.length > 0 && <><h2>Kayıtlar</h2><ul>{kayit.map(({ s, b, t, ti }, i) => <li key={i}><Link href={`${adres(b.yol)}?t=${ti}&ara=${encodeURIComponent(s[0])}`} prefetch={false} onClick={kapat}><Ikon ad={b.ikon} /><span>{s[0]}<small>{b.ad}, {t.ad}</small></span></Link></li>)}</ul></>}
        {k && !bolum.length && !kayit.length && <p className="ac-yok">Sonuç yok. Daha kısa bir kelime deneyin.</p>}
      </div>
    </dialog>
  );
}
