import Image from "next/image";
import { FOTO } from "@/lib/foto";

/* Ürün prototip görseli. Dosyalar public/urun altındadır. */
export default function Foto({ ad, alt, sizes, once = false }: { ad: string; alt: string; sizes: string; once?: boolean }) {
  const [w, h] = FOTO[ad];
  return <Image src={`/urun/${ad}.webp`} width={w} height={h} alt={alt} sizes={sizes} preload={once} className="foto" />;
}
