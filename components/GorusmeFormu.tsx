"use client";

import type { FormEvent } from "react";
import { GRUPLAR } from "@/lib/urunler";

export default function GorusmeFormu() {
  function hazirla(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const govde = `Ad soyad: ${f.get("ad")}\nKurum: ${f.get("kurum")}\nİlgilenilen alanlar: ${f.getAll("urun").join(", ") || "Belirtilmedi"}\n\n${f.get("mesaj")}`;
    location.href = `mailto:info@alldata.com.tr?subject=${encodeURIComponent(`Görüşme talebi: ${f.get("kurum")}`)}&body=${encodeURIComponent(govde)}`;
  }
  return (
    <form className="form" onSubmit={hazirla}>
      <label>Adınız soyadınız<input name="ad" required autoComplete="name" /></label>
      <label>Kurumunuz<input name="kurum" required autoComplete="organization" /></label>
      <fieldset><legend>İlgilendiğiniz alanlar</legend>
        {GRUPLAR.map((u) => <label key={u.kod}><input type="checkbox" name="urun" value={u.ad} />{u.ad}</label>)}
      </fieldset>
      <label>Neye ihtiyacınız var?<textarea name="mesaj" rows={5} required /></label>
      <p>Form sunucuya veri göndermez, e-postanızı hazırlar. Yazdıklarınızı nasıl kullandığımızı <a href="/yasal/aydinlatma-metni">aydınlatma metninde</a> okuyabilirsiniz.</p>
      <button className="dugme" type="submit">E-postayı hazırlayın</button>
    </form>
  );
}
