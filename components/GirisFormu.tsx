"use client";

import { useActionState } from "react";
import { giris } from "@/app/yonetim/islem";

export default function GirisFormu() {
  const [hata, gonder, bekliyor] = useActionState(giris, "");
  return (
    <form action={gonder} className="form">
      <label>Kullanıcı adı<input name="ad" required autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
      <label>Parola<input name="sifre" type="password" required autoComplete="current-password" /></label>
      <p className="yn-hata" role="alert">{hata}</p>
      <button className="dugme" type="submit" disabled={bekliyor}>{bekliyor ? "Kontrol ediliyor" : "Giriş yapın"}</button>
    </form>
  );
}
