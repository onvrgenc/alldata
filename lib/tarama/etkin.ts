import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { havuz, type Gezi, type Istemci } from "./derin";
import { adresKur, etkinKontrol, hassasAlan, hedefler, isaret, mantikFarki, uclar, yansidi, yeniHata, yerAdi, YONLENME, type EtkinOlcum, type Hedef } from "./etkinKural";
import { benzer, GIRIS_YOLU, parolaVar, sistemBul } from "./girisKural";
import type { Giris, Kontrol } from "./tur";

const BOY = 400_000;
type Yaz = (metin: string) => void;

/* Parametreleri sırayla dener. Yalnızca GET gönderir. */
export async function parametreTest(ist: Istemci, l: Hedef[], yaz: Yaz): Promise<EtkinOlcum> {
  const o: EtkinOlcum = { hedef: l.length, bakilan: 0, engel: false, yansima: [], sorgu: [], sablon: [], yonlenme: [], yonHedef: 0, baslik: [], hata: [], uc: null };
  const bul = (d: string[], h: Hedef, ne: string) => { d.push(yerAdi(h)); yaz(`Belirti: ${ne}, ${h.yol} (${h.ad})`); };
  await havuz(l, 4, async (h) => {
    const m = `ad${randomBytes(4).toString("hex")}`, al = (d: string) => ist.al(adresKur(h, d), BOY), ilk = await al(h.deger);
    if (!ilk) return;
    const r = await al(isaret(m)); if (!r) return;
    o.bakilan++;
    if (/html/i.test(String(r.basliklar["content-type"] ?? "html")) && yansidi(r.govde, m)) bul(o.yansima, h, "girdi kaçışlanmadan yansıyor");
    const e = yeniHata(ilk.govde, r.govde); let sql = e.includes("Veritabanı hatası");
    if (sql) bul(o.sorgu, h, "veritabanı hatası"); else if (e.length) bul(o.hata, h, "hata ayrıntısı");
    /* Sayısal değerde, yalnızca sonucu daraltabilen koşul iki kez denenir. */
    if (!sql && /^\d{1,12}$/.test(h.deger) && ilk.durum === 200) {
      const tur: { dogru: number; yanlis: number }[] = [];
      for (let i = 0; i < 2; i++) { const k = randomInt(1000, 9999), d = await al(`${h.deger} AND ${k}=${k}`); if (!d || benzer(ilk.govde, d.govde) <= 0.98) break; const y = await al(`${h.deger} AND ${k}=${k + 1}`); if (!y) break; tur.push({ dogru: benzer(ilk.govde, d.govde), yanlis: benzer(ilk.govde, y.govde) }); if (tur[i].yanlis >= 0.9) break; }
      sql = mantikFarki(tur); if (sql) bul(o.sorgu, h, "koşul sorguya giriyor");
    }
    const a = randomInt(1000, 9999), b = randomInt(1000, 9999), s = await al(`${m}{{${a}*${b}}}`), s2 = s && !s.govde.includes(`${m}${a * b}`) ? await al(`${m}\${${a}*${b}}`) : null;
    if ([s, s2].some((x) => x?.govde.includes(`${m}${a * b}`))) bul(o.sablon, h, "ifade sunucuda hesaplandı");
    if (YONLENME.test(h.ad) || (ilk.durum >= 300 && ilk.durum < 400)) {
      o.yonHedef++;
      for (const t of [`https://${m}.example/`, `//${m}.example/`]) { const y = await al(t), yer = y && y.durum >= 300 && y.durum < 400 ? String(y.basliklar.location ?? "") : ""; if (new RegExp(`^(https?:)?//${m}\\.example`, "i").test(yer)) { bul(o.yonlenme, h, "dış adrese yönlendiriyor"); break; } }
      const c = await al(`/${m}\r\nX-${m}: 1`); if (c && c.basliklar[`x-${m}`]) bul(o.baslik, h, "yanıta başlık eklendi");
    }
    if (o.bakilan % 10 === 0) yaz(`${o.bakilan}/${l.length} parametre denendi`);
  });
  o.engel = ist.engel;
  return o;
}

export async function etkinTara(konak: string, ist: Istemci, g: Gezi, yaz: Yaz): Promise<Kontrol[]> {
  const l = hedefler(g.sayfalar, konak), u = [...new Set([...g.betikler.map((b) => b.metin), ...g.sayfalar.map((s) => s.html)].flatMap(uclar))].slice(0, 50), acik: string[] = [];
  yaz(`${l.length} parametre ve ${u.length} API ucu bulundu`);
  let sayi = 0;
  await havuz(u, 4, async (y) => { const r = await ist.al(y, BOY); if (!r) return; sayi++; const a = r.durum === 200 ? hassasAlan(r.govde) : []; if (a.length) { acik.push(`${y}  dönen alanlar: ${a.join(", ")}`); yaz(`Belirti: açık API ucu ${y}`); } });
  const o = await parametreTest(ist, l, yaz); o.uc = { sayi, acik };
  return etkinKontrol(o);
}

/* Gezintide görülen ve sık kullanılan adreslerdeki giriş ekranları */
export async function girisAra(konak: string, ist: Istemci, g: Gezi, yaz: Yaz): Promise<Giris[]> {
  const m = new Map<string, Giris>(), ekle = (yol: string, html: string) => { const y = yol.split("?")[0]; if (parolaVar(html) && !m.has(y)) m.set(y, { adres: `https://${konak}${y}`, sistem: sistemBul(html) }); };
  for (const s of g.sayfalar) if (s.durum < 400) ekle(s.yol, s.html);
  await havuz(GIRIS_YOLU.filter((y) => !m.has(y)), 4, async (y) => {
    let r = await ist.al(y, 200_000), yol = y;
    for (let i = 0; i < 3 && r && r.durum >= 300 && r.durum < 400 && r.basliklar.location; i++) { let u: URL; try { u = new URL(r.basliklar.location, `https://${konak}${yol}`); } catch { return; } if (u.protocol !== "https:" || u.hostname !== konak || u.port) return; yol = u.pathname + u.search; r = await ist.al(yol, 200_000); }
    if (r && (r.durum < 400 || r.durum === 401)) ekle(yol, r.govde);
  });
  /* Bilinen sistemin kendi giriş ekranı öne alınır. */
  const l = [...m.values()].sort((a, b) => Number(!!b.sistem) - Number(!!a.sistem)).slice(0, 8);
  yaz(l.length ? `${l.length} giriş ekranı: ${l.map((x) => new URL(x.adres).pathname + (x.sistem ? ` (${x.sistem})` : "")).join(", ")}` : "Giriş ekranı bulunmadı");
  return l;
}
