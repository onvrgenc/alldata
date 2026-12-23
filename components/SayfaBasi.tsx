export default function SayfaBasi({ baslik, metin }: { baslik: string; metin: string }) {
  return <section className="sayfa-basi"><h1>{baslik}</h1><p>{metin}</p></section>;
}
