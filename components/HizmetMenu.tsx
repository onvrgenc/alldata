import Link from "next/link";
import { HIZMETLER } from "@/lib/hizmetler";

export default function HizmetMenu({ secili = "" }: { secili?: string }) {
  return <nav className="hm" aria-label="Güvenlik değerlendirme hizmetleri"><p>Hizmetler</p><Link href="/hizmetler" aria-current={secili ? undefined : "page"}>Genel bakış</Link>{HIZMETLER.map((h) => <Link key={h.slug} href={`/hizmetler/${h.slug}`} aria-current={secili === h.slug ? "page" : undefined}>{h.ad}</Link>)}</nav>;
}
export function Tablo({ bas, satir, ad }: { bas: string[]; satir: React.ReactNode[][]; ad: string }) {
  return <table className="kt" aria-label={ad}><thead><tr>{bas.map((b) => <th key={b} scope="col">{b}</th>)}</tr></thead><tbody>{satir.map((s, i) => <tr key={i}>{s.map((h, j) => (j ? <td key={j} data-b={bas[j]}>{h}</td> : <th key={j} scope="row">{h}</th>))}</tr>)}</tbody></table>;
}
