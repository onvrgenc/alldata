/* Roller ve neye izin verdikleri. Hem sunucu hem ekran kullanır, kararı her zaman sunucu verir. */
export const ROLLER = { yonetici: "Yönetici", operator: "Operatör", izleyen: "İzleyen" } as const;
export type Rol = keyof typeof ROLLER;
export type Is = "izle" | "uyari" | "tara" | "kural" | "kullanici" | "denetim" | "sil";
const IZIN: Record<Rol, Is[]> = {
  izleyen: ["izle"],
  operator: ["izle", "uyari", "tara"],
  yonetici: ["izle", "uyari", "tara", "kural", "kullanici", "denetim", "sil"],
};
/* sube: null ise merkez. Kurumun tamamını etkileyen işler yalnızca merkezdedir.
   destekte: kurum onayıyla giren AllData görevlisi; kullanıcı, kayıt silme ve kural işlerine girmez. */
export type Kim = { rol: Rol; sube: number | null; destekte?: boolean };
const MERKEZ: Is[] = ["kural", "sil"];
export const izinli = (k: Kim, is: Is) => IZIN[k.rol].includes(is) && !(k.sube !== null && MERKEZ.includes(is)) && !(k.destekte && !["izle", "uyari", "tara"].includes(is));
export const rolMu = (x: unknown): x is Rol => typeof x === "string" && Object.hasOwn(ROLLER, x);
