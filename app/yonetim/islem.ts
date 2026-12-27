"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { bilgiDogru, kilitli, oturumAc, oturumKapat } from "@/lib/oturum";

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
