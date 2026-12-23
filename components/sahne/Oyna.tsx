"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* İçindeki animasyonları yalnızca ekrandayken oynatır. */
export default function Oyna({ children, className = "", birKez = false }: { children: ReactNode; className?: string; birKez?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = ref.current!;
    const io = new IntersectionObserver(([k]) => {
      if (k.isIntersecting) e.dataset.oyna = "1";
      else if (!birKez) delete e.dataset.oyna;
    }, { threshold: 0.35 });
    io.observe(e);
    return () => io.disconnect();
  }, [birKez]);
  return <div ref={ref} className={`oyna ${className}`}>{children}</div>;
}
