"use client";

import type { FormEvent } from "react";
import { URUNLER } from "@/lib/urunler";

export default function GorusmeFormu() {
  function hazirla(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const govde = `Ad soyad: ${f.get("ad")}\nKurum: ${f.get("kurum")}\nİlgilenilen ürünler: ${f.getAll("urun").join(", ") || "Belirtilmedi"}\n\n${f.get("mesaj")}`;
    location.href = `mailto:info@alldata.com.tr?subject=${encodeURIComponent(`Görüşme talebi: ${f.get("kurum")}`)}&body=${encodeURIComponent(govde)}`;
  }
  return (
    <form className="form" onSubmit={hazirla}>
      <label>Adınız soyadınız<input name="ad" required autoComplete="name" /></label>
      <label>Kurumunuz<input name="kurum" required autoComplete="organization" /></label>
      <fieldset><legend>İlgilendiğiniz ürünler</legend>
        {URUNLER.map((u) => <label key={u.slug}><input type="checkbox" name="urun" value={u.ad} />{u.ad}</label>)}
      </fieldset>
      <label>Neye ihtiyacınız var?<textarea name="mesaj" rows={5} required /></label>
      <button className="dugme" type="submit">E-postayı hazırlayın</button>
    </form>
  );
}
