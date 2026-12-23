import Link from "next/link";
export default function Cagri() {
  return (
    <section className="cagri">
      <h2>Kurumunuzu anlatın, birlikte başlayalım</h2>
      <Link className="dugme acik-zemin" href="/iletisim">Görüşme isteyin</Link>
    </section>
  );
}
