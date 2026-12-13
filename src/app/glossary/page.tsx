import { GLOSSARY } from "@/data/glossary";

export const metadata = { title: "Glossary — BioInformatics Atlas" };

export default function Glossary() {
  const items = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
  const letters = Array.from(new Set(items.map((i) => i.term[0].toUpperCase())));
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">Glossary and abbreviation index</h1>
      <p className="mt-2 text-slate-700">{items.length} terms so far; it grows with each instalment.</p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {letters.map((l) => (<a key={l} href={`#g-${l}`} className="rounded bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-800">{l}</a>))}
      </div>
      <dl className="mt-5 max-w-4xl divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {items.map((g, i) => (
          <div key={g.term} id={i === 0 || items[i - 1].term[0].toUpperCase() !== g.term[0].toUpperCase() ? `g-${g.term[0].toUpperCase()}` : undefined} className="p-3">
            <dt className="font-bold text-indigo-800">{g.term}{g.abbr && <span className="ml-2 rounded bg-slate-100 px-1.5 text-xs font-semibold text-slate-600">{g.abbr}</span>}</dt>
            <dd className="text-sm text-slate-800">{g.def}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
