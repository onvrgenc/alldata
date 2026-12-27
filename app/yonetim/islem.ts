"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { karneCikar } from "@/lib/karne/olc";
import type { Karne } from "@/lib/karne/puan";
import { bilgiDogru, girisli, kilitli, oturumAc, oturumKapat } from "@/lib/oturum";

export async function giris(_: string, f: FormData): Promise<string> {
  const h = await headers(), ip = `${h.get("x-forwarded-for") ?? ""}|${h.get("cf-connecting-ip") ?? ""}`.slice(0, 200);
  if (kilitli(ip)) return "Çok fazla hatalı deneme yapıldı. 15 dakika sonra yeniden deneyin.";
  if (!bilgiDogru(String(f.get("ad") ?? ""), String(f.get("sifre") ?? ""))) {
    kilitli(ip, true);
    await new Promise((r) => setTimeout(r, 800));
    return "Kullanıcı adı veya parola hatalı.";
  }
  await oturumAc();
  redirect("/yonetim");
}
export async function cikis() {
  await oturumKapat();
  redirect("/yonetim");
}

export type KarneDurumu = { karne?: Karne; hata?: string; girdi?: string };
export async function sorgula(_: KarneDurumu, f: FormData): Promise<KarneDurumu> {
  if (!(await girisli())) redirect("/yonetim");
  const girdi = String(f.get("alan") ?? "").slice(0, 300);
  try { return { ...(await karneCikar(girdi)), girdi }; } catch { return { hata: "Ölçüm tamamlanamadı. Biraz sonra yeniden deneyin.", girdi }; }
}
