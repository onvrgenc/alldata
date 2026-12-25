const YOL: Record<string, string> = {
  scanner: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8M12 9v6",
  waf: "M12 3 5 6v5c0 4.6 2.9 8.1 7 10 4.1-1.9 7-5.4 7-10V6ZM9 12l2 2 4-4",
  firewall: "M3 5h18v14H3ZM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19",
  agac: "M9 3h6v5H9ZM3 16h6v5H3ZM15 16h6v5h-6ZM12 8v4M6 16v-4h12v4",
  dns: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18",
  ddos: "M3 7h7M3 12h5M3 17h7M14 4v16M18 9.5l3 2.5-3 2.5M14 12h7",
  vpn: "M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5",
  sdwan: "M12 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM19 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM10.5 9 6 16.3M13.5 9l4.5 7.3M7 18h10",
  switch: "M3 7h18v10H3ZM6 13v-2.5h2.5V13M10.8 13v-2.5h2.4V13M15.5 13v-2.5H18V13",
  wifi: "M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.3a4.3 4.3 0 0 1 6 0M12 19.5v.1",
  nac: "M4 5h16v14H4ZM9 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 16.5c.4-1.6 1.5-2.3 3-2.3s2.6.7 3 2.3M15 9.5h2.5M15 13h2.5",
  center: "M4 4h7v7H4ZM13 4h7v4h-7ZM13 11h7v9h-7ZM4 14h7v6H4Z",
  hedef: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v4M12 18v4M2 12h4M18 12h4",
  siem: "M4 6h10M4 11h7M4 16h5M16.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19 17l2.5 2.5",
  durum: "M4 13h4l2-6 4 11 2-5h4",
  olay: "M12 4 3 19h18ZM12 10v4M12 16.6v.1",
  varlik: "M4 5h16v6H4ZM4 13h16v6H4ZM7.5 8h.1M7.5 16h.1",
  rapor: "M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6",
  kullanici: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c.6-4 3.8-6 8-6s7.4 2 8 6",
  ok: "M5 12h14M13 6l6 6-6 6",
};
export default function Ikon({ ad }: { ad: string }) {
  return <svg viewBox="0 0 24 24" className="ikon" aria-hidden="true"><path d={YOL[ad]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}
