"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { girisDene } from "@/lib/giris";
import { oturumAc, oturumKapat } from "@/lib/oturum";
import { kaydet } from "@/lib/siem/depo";

export async function giris(_: string, f: FormData): Promise<string> {
  const hata = await girisDene(await headers(), String(f.get("ad") ?? ""), String(f.get("sifre") ?? ""));
  if (hata) return hata;
  await oturumAc();
  redirect("/yonetim");
}
export async function cikis() {
  kaydet("cikis", await headers());
  await oturumKapat();
  redirect("/yonetim");
}
