import type { Metadata } from "next";
import Alt from "@/components/Alt";
import GorusmeFormu from "@/components/GorusmeFormu";
import Ust from "@/components/Ust";

export const metadata: Metadata = { title: "Görüşme isteyin", description: "Kurumunuzun güvenlik ve ağ yönetimi ihtiyacını iletin, AllData ekibiyle görüşme isteyin." };

export default function Iletisim() {
  return (
    <>
      <Ust />
      <main id="icerik" className="iletisim"><div className="kap">
        <div>
          <h1>Görüşme isteyin</h1>
          <p>Formu doldurun, mesajınız e-posta uygulamanızda hazır açılsın. Göndermeden önce okuyup düzenleyebilirsiniz.</p>
          <p>Doğrudan yazmak isterseniz: <a href="mailto:info@alldata.com.tr">info@alldata.com.tr</a></p>
          <p className="uyari">Parola, IP listesi veya ağ şeması göndermeyin. Bunları görüşmede güvenli bir yolla alırız.</p>
        </div>
        <GorusmeFormu />
      </div>      </main>
      <Alt />
    </>
  );
}
