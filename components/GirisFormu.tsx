"use client";

import { useActionState } from "react";
import { giris } from "@/app/yonetim/islem";

export default function GirisFormu() {
  const [d, gonder, bekliyor] = useActionState(giris, { hata: "", kod: false });
  return (
    <form action={gonder} className="form" key={d.kod ? "kod" : "giris"}>
      {d.kod ? <label>Doğrulama kodu<input name="kod" required autoFocus autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} maxLength={14} aria-describedby="kod-not" /></label> : <>
        <label>Kullanıcı adı<input name="ad" required autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
        <label>Parola<input name="sifre" type="password" required autoComplete="current-password" /></label></>}
      {d.kod && <p id="kod-not">Telefonunuzdaki doğrulama uygulamasının gösterdiği 6 haneli kodu yazın. Telefonunuz yoksa kurtarma kodlarınızdan birini kullanın.</p>}
      <p className="yn-hata" role="alert">{d.hata}</p>
      <button className="dugme" type="submit" disabled={bekliyor}>{bekliyor ? "Kontrol ediliyor" : d.kod ? "Doğrulayın" : "Giriş yapın"}</button>
      {d.kod && <button className="yn-geri" type="submit" name="bastan" value="1" formNoValidate disabled={bekliyor}>Baştan başlayın</button>}
    </form>
  );
}
