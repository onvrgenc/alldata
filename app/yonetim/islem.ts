"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { girisDene, kodDene, type GirisSonucu } from "@/lib/giris";
import { kimlik, oturumBitir } from "@/lib/kurum/kimlik";
import { kaydet } from "@/lib/siem/depo";

export type GirisHali = { hata: string; kod: boolean };
const ARA = "__Host-ara", AYAR = { httpOnly: true, secure: true, sameSite: "strict", path: "/" } as const;

export async function giris(h: GirisHali, f: FormData): Promise<GirisHali> {
  const c = await cookies(), b = await headers();
  if (f.has("bastan")) { c.set(ARA, "", { ...AYAR, maxAge: 0 }); return { hata: "", kod: false }; }
  let s: GirisSonucu;
  try { s = h.kod ? await kodDene(b, c.get(ARA)?.value ?? "", String(f.get("kod") ?? ""), "web") : await girisDene(b, String(f.get("ad") ?? ""), String(f.get("sifre") ?? ""), "web"); }
  catch (e) { console.error("giriş:", (e as { code?: string })?.code ?? "bilinmeyen"); return { hata: "Veritabanına ulaşılamadı. Biraz sonra yeniden deneyin.", kod: h.kod }; }
  if ("hata" in s) return { hata: s.hata, kod: h.kod && !s.hata.startsWith("Giriş süresi") };
  if ("kod" in s) { c.set(ARA, s.ara, { ...AYAR, maxAge: 300 }); return { hata: "", kod: true }; }
  c.set(ARA, "", { ...AYAR, maxAge: 0 });
  redirect("/yonetim");
}
export async function cikis() {
  const k = await kimlik().catch(() => null);
  if (k) kaydet("cikis", await headers(), "", k);
  await oturumBitir(k).catch(() => {});
  redirect("/yonetim");
}
