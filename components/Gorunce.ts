"use client";

import { useEffect, useRef, useState } from "react";

/* Öğe ekrandayken true döner; hareket azaltma açıksa hep false. */
export function useGorunce<T extends Element>(esik = 0.2) {
  const ref = useRef<T>(null);
  const [acik, setAcik] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([k]) => setAcik(k.isIntersecting), { threshold: esik });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [esik]);
  return [ref, acik] as const;
}
