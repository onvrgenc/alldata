const YOL: Record<string, string> = {
  tarama: "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM14.5 14.5 20 20",
  sur: "M4 20V7h3v3h3V7h4v3h3V7h3v13ZM10 20v-5h4v5",
  gecit: "M5 20v-9a7 7 0 0 1 14 0v9M3 20h18M15 13v2",
  omurga: "M9 4h6v5H9ZM3 15h6v5H3ZM15 15h6v5h-6ZM12 9v3M6 15v-3h12v3",
};
export default function Ikon({ ad }: { ad: string }) {
  return <svg viewBox="0 0 24 24" className="ikon" aria-hidden="true"><path d={YOL[ad]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}
