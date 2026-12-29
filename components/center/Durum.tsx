"use client";

import { createContext, useCallback, useContext, useState } from "react";

type Hafiza = { oku: (k: string, ilk: string[][]) => string[][]; yaz: (k: string, v: string[][]) => void };
const Bag = createContext<Hafiza | null>(null);

/* Örnek veride yapılan değişiklikleri bölümler arasında gezerken tutar. Sayfa yenilenince sıfırlanır. */
export function CenterDurum({ children }: { children: React.ReactNode }) {
  const [d, setD] = useState<Record<string, string[][]>>({});
  const oku = useCallback((k: string, ilk: string[][]) => d[k] ?? ilk, [d]);
  const yaz = useCallback((k: string, v: string[][]) => setD((e) => ({ ...e, [k]: v })), []);
  return <Bag.Provider value={{ oku, yaz }}>{children}</Bag.Provider>;
}
export const useHafiza = () => useContext(Bag)!;
