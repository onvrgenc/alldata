import Oyna from "./Oyna";

/* Sistemin nasıl konuştuğunu gösteren örnek yazışma. */
export default function Mesajlar() {
  return (
    <Oyna className="mesajlar" birKez>
      <p className="m m1"><b>Kat 3&apos;te internet gitti.</b> 23 kişi etkileniyor.</p>
      <p className="m m2">Neden?</p>
      <p className="m m3">Kattaki ağ cihazının elektriği kesilmiş. <b>Prizini kontrol edin.</b></p>
      <p className="m m4">Taktım.</p>
      <p className="m m5"><b>Düzeldi.</b> Herkes yeniden bağlı.</p>
    </Oyna>
  );
}
