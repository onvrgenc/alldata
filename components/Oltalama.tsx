"use client";

import { useState } from "react";

/* Oltalama alıştırması: şüpheli yerler tıklanınca açıklanır. */
const PARCA: Record<string, { iz: boolean; metin: string }> = {
  gonderen: { iz: true, metin: "Görünen ad doğru, adres değil. Kurumun alan adı kurum.example iken burada kurum-destek.example yazıyor. Araya eklenen kelime, alan adını bambaşka birine ait yapar." },
  konu: { iz: true, metin: "Acele ettiriyor. Saldırgan düşünmenizi istemez, bu yüzden süre verir ve hesabı kapatmakla korkutur." },
  tarih: { iz: false, metin: "Burada sorun yok. Saat tek başına bir şey kanıtlamaz, sahte e-postalar mesai içinde de gelir." },
  hitap: { iz: true, metin: "Adınız yok. Aynı metin binlerce kişiye gönderildiği için genel bir hitap kullanılmış. Ama dikkat: adınızın yazması da e-postayı güvenilir yapmaz." },
  istek: { iz: true, metin: "Parola istiyor. Hiçbir kurum mevcut parolanızı e-postayla doğrulatmaz." },
  baglanti: { iz: true, metin: "Düğmenin üstüne gelince altta gerçek adres çıkar: giris-yenile.example. Kurumun sitesiyle ilgisi yok. Bağlantıya basmak yerine adresi tarayıcıya kendiniz yazın." },
  imza: { iz: false, metin: "Burada sorun yok, ama güven de vermez. İmza ve logo herkes tarafından kopyalanabilir." },
};
const TOPLAM = Object.values(PARCA).filter((p) => p.iz).length;

export default function Oltalama() {
  const [acilan, setAcilan] = useState<string[]>([]);
  const [son, setSon] = useState("");
  const bulunan = acilan.filter((k) => PARCA[k].iz).length;
  const bitti = bulunan === TOPLAM;
  const P = ({ k, children, c = "" }: { k: string; children: React.ReactNode; c?: string }) => (
    <button type="button" className={`ol-p ${c}${acilan.includes(k) ? (PARCA[k].iz ? " supheli" : " temiz") : ""}${son === k ? " son" : ""}`} onClick={() => { setSon(k); setAcilan((a) => (a.includes(k) ? a : [...a, k])); }}>{children}</button>
  );
  return (
    <div className="olta">
      <div className="ol-posta">
        <p className="ol-ust"><span>Gelen kutusu</span><em>Eğitim örneği</em></p>
        <div className="ol-bas">
          {P({ k: "konu", c: "ol-konu", children: "SON UYARI: Hesabınız 2 saat içinde kapatılacak" })}
          <div>{P({ k: "gonderen", children: <><b>Bilgi İşlem</b> destek@kurum-destek.example</> })}{P({ k: "tarih", children: "Bugün 10:42" })}</div>
        </div>
        <div className="ol-govde">
          {P({ k: "hitap", children: "Sayın kullanıcı," })}
          {P({ k: "istek", children: "Hesabınızda olağan dışı bir işlem görüldü. Erişiminizin sürmesi için mevcut parolanızı doğrulamanız gerekiyor." })}
          {P({ k: "baglanti", c: "ol-dugme", children: "Parolamı doğrula" })}
          {P({ k: "imza", children: "Bilgi İşlem Birimi" })}
        </div>
      </div>
      <div className="ol-sonuc">
        <div className="ol-sayac" aria-hidden="true">{Array.from({ length: TOPLAM }, (_, i) => <i key={i} data-dolu={i < bulunan || undefined} />)}</div>
        <div aria-live="polite">
          <h3>{bitti ? "Hepsini buldunuz" : `${TOPLAM} işaretten ${bulunan} tanesini buldunuz`}</h3>
          <p key={son} className="ol-metin">{son ? PARCA[son].metin : "E-postada sizi şüphelendiren yerlere dokunun. Her birinin neden tehlikeli olduğu burada açıklanır."}</p>
          {bitti && <p className="ol-ne"><strong>Böyle bir e-posta gelirse:</strong> basmayın, yanıtlamayın, bilgi işleme bildirin.</p>}
        </div>
        {acilan.length > 0 && <button type="button" className="ol-bastan" onClick={() => { setAcilan([]); setSon(""); }}>Baştan başla</button>}
      </div>
    </div>
  );
}
