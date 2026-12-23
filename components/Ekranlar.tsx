import { urunBul } from "@/lib/urunler";
import Ikon from "./Ikon";

const Cubuk = ({ v }: { v: number }) => <span className="cubuk"><i style={{ width: `${v}%` }} /></span>;

function Sur() {
  const I = [["GET", "/duyurular", "Geçti", "i"], ["POST", "/giris", "Engellendi", "y"], ["GET", "/arama", "Engellendi", "y"], ["GET", "/basvuru/form", "Geçti", "i"], ["POST", "/belge/yukle", "İzleniyor", "o"], ["GET", "/iletisim", "Geçti", "i"]];
  return (
    <div className="e-iki">
      <ul className="e-istek">{I.map(([m, p, d, r], i) => <li key={p} className={i === 2 ? "secili" : ""}><code>{m}</code><code>{p}</code><em className={r}>{d}</em></li>)}</ul>
      <div className="e-detay">
        <h4>Veritabanı komutu içeren istek</h4>
        <dl><div><dt>Kaynak</dt><dd><code>198.51.100.7</code></dd></div><div><dt>Hedef</dt><dd><code>duyuru.kurum.example/arama</code></dd></div><div><dt>Eşleşen kural</dt><dd>SQL enjeksiyonu koruması</dd></div><div><dt>Aynı adresten</dt><dd>Son 10 dakikada 41 istek</dd></div></dl>
        <p className="e-puan"><span>Tehdit puanı</span><b>94</b></p><Cubuk v={94} />
        <p className="e-eylem"><b>Adresi engelle</b><span>Yanlış alarm</span></p>
      </div>
    </div>
  );
}
function Gecit() {
  const K: [string, string, string, string, string, number][] = [["Muhasebe", "Bordro sunucusu", "HTTPS", "İzin", "i", 82], ["Şubeler", "Belge sistemi", "HTTPS", "İzin", "i", 64], ["Uzaktan çalışan", "İç uygulamalar", "VPN", "İzin", "i", 47], ["Bakım firması", "Yedek sunucusu", "SSH", "Onay bekliyor", "o", 0], ["Misafir Wi-Fi", "İç ağ", "Tümü", "Engel", "y", 31], ["Kameralar", "İnternet", "Tümü", "Engel", "y", 18]];
  return (
    <table className="e-tablo">
      <thead><tr><th>Kaynak</th><th>Hedef</th><th>Servis</th><th>Karar</th><th>Kullanım</th></tr></thead>
      <tbody>{K.map(([a, b, c, d, r, v]) => <tr key={a}><td>{a}</td><td>{b}</td><td><code>{c}</code></td><td><em className={r}>{d}</em></td><td><Cubuk v={v} /></td></tr>)}</tbody>
    </table>
  );
}
function Omurga() {
  const D: [number, number, string, string?][] = [[230, 34, "Firewall"], [230, 112, "Merkez anahtar"], [60, 206, "Kat 1"], [173, 206, "Kat 2"], [287, 206, "Kat 3", "k"], [400, 206, "Sunucular"]];
  return (
    <div className="e-iki e-ag">
      <svg viewBox="0 0 460 250" role="img" aria-label="Ağ haritası. Kat 3 anahtarının bağlantısı kopuk.">
        <path d="M230 34V160M60 206V160H400V206M173 160V206" fill="none" stroke="#b9c6de" strokeWidth="2" /><path d="M230 34V160M60 206V160H400V206M173 160V206" fill="none" stroke="#2a66ff" strokeWidth="2" className="akan" />
        <path d="M287 160V206" stroke="#e5432d" strokeWidth="2" strokeDasharray="4 5" />
        {D.map(([x, y, a, k]) => <g key={a} transform={`translate(${x} ${y})`} className={k ? "dg k" : "dg"}><rect x={y === 112 ? -66 : -52} y="-17" width={y === 112 ? 132 : 104} height="34" rx="5" /><text y="4.5" textAnchor="middle">{a}</text></g>)}
      </svg>
      <div className="e-detay">
        <h4>Kat 3 anahtarı yanıt vermiyor</h4>
        <dl><div><dt>Süre</dt><dd>12 dakika</dd></div><div><dt>Etkilenen</dt><dd>23 kullanıcı</dd></div><div><dt>Olası neden</dt><dd>Elektrik kesintisi</dd></div></dl>
        <p className="e-port-bas">Bağlantı noktaları</p>
        <div className="e-port">{Array.from({ length: 24 }, (_, i) => <i key={i} className={i === 22 ? "y" : i % 7 === 5 ? "" : "b"} />)}</div>
      </div>
    </div>
  );
}
function Tarama() {
  const V: [string, string, string, string, number][] = [["basvuru.kurum.example", "Web sunucusu güncel değil", "Kritik", "y", 96], ["10.20.1.14", "Dosya paylaşımı herkese açık", "Yüksek", "y", 81], ["eposta.kurum.example", "Eski TLS sürümü açık", "Orta", "o", 54], ["yazici-kat2", "Varsayılan parola kullanılıyor", "Orta", "o", 49], ["duyuru.kurum.example", "Güvenlik başlıkları eksik", "Düşük", "d", 22]];
  return (
    <>
      <div className="e-ozet">{[["Kritik", 2, "y"], ["Yüksek", 4, "y"], ["Orta", 7, "o"], ["Düşük", 4, "d"]].map(([a, n, r]) => <p key={a as string}><b>{n}</b><em className={r as string}>{a}</em></p>)}</div>
      <table className="e-tablo"><thead><tr><th>Varlık</th><th>Bulgu</th><th>Önem</th><th>Öncelik</th></tr></thead><tbody>{V.map(([a, b, c, r, v]) => <tr key={a}><td><code>{a}</code></td><td>{b}</td><td><em className={r}>{c}</em></td><td><Cubuk v={v} /></td></tr>)}</tbody></table>
    </>
  );
}
const OZEL = { waf: Sur, firewall: Gecit, switch: Omurga, scanner: Tarama };

export default function Ekran({ slug }: { slug: string }) {
  const u = urunBul(slug), X = u.ekran && OZEL[u.ekran];
  return (
    <div className="ekran">
      <div className="ekran-ust"><Ikon ad={u.ikon} /><strong>{u.ekranBas}</strong><span>Örnek veri</span></div>
      <div className="ekran-ic">
        {X ? <X /> : (
          <table className="e-tablo e-dort"><thead><tr>{u.kolon!.map((k) => <th key={k}>{k}</th>)}</tr></thead>
            <tbody>{u.satir!.map(([a, b, c, d, r]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td><td><em className={r}>{d}</em></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
