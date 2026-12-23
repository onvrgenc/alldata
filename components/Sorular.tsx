export default function Sorular({ liste }: { liste: [string, string][] }) {
  return (
    <div className="soru-liste">
      {liste.map(([s, c]) => <details key={s}><summary>{s}</summary><p>{c}</p></details>)}
    </div>
  );
}
