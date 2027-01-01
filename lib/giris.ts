import "server-only";
import { bilgiDogru, kilitli } from "./oturum";
import { kaydet } from "./siem/depo";

/* Web paneli ve Android uygulamasının ortak giriş denetimi. Hata yoksa boş metin döner. */
export async function girisDene(h: Headers, ad: string, sifre: string, nereden = ""): Promise<string> {
  const ip = `${h.get("x-forwarded-for") ?? ""}|${h.get("cf-connecting-ip") ?? ""}`.slice(0, 200);
  if (kilitli(ip)) { kaydet("giris_kilit", h, nereden); return "Çok fazla hatalı deneme yapıldı. 15 dakika sonra yeniden deneyin."; }
  if (!bilgiDogru(ad, sifre)) {
    kilitli(ip, true); kaydet("giris_hata", h, nereden);
    await new Promise((r) => setTimeout(r, 800));
    return "Kullanıcı adı veya parola hatalı.";
  }
  kaydet("giris_ok", h, nereden);
  return "";
}
