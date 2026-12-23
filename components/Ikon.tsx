const YOL: Record<string, string> = {
  tarama: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8M12 9v6",
  sur: "M12 3 5 6v5c0 4.6 2.9 8.1 7 10 4.1-1.9 7-5.4 7-10V6ZM9 12l2 2 4-4",
  gecit: "M3 5h18v14H3ZM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19",
  omurga: "M9 3h6v5H9ZM3 16h6v5H3ZM15 16h6v5h-6ZM12 8v4M6 16v-4h12v4",
  durum: "M4 13h4l2-6 4 11 2-5h4",
  olay: "M12 4 3 19h18ZM12 10v4M12 16.6v.1",
  varlik: "M4 5h16v6H4ZM4 13h16v6H4ZM7.5 8h.1M7.5 16h.1",
  rapor: "M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6",
  kullanici: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c.6-4 3.8-6 8-6s7.400 2 8 6",
  ok: "M5 12h14M13 6l6 6-6 6",
};
export default function Ikon({ ad }: { ad: string }) {
  return <svg viewBox="0 0 24 24" className="ikon" aria-hidden="true"><path d={YOL[ad]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}
