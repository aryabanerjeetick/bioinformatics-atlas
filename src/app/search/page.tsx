import Link from "next/link";
import { VOLUMES } from "@/data/volumes";
import { GLOSSARY } from "@/data/glossary";
import { DIRECTORY } from "@/data/directory";
import { readContent, writtenSlugs } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const needle = q.trim().toLowerCase();
  const chapters = needle ? VOLUMES.flatMap((v) => v.chapters.filter((c) => c.title.toLowerCase().includes(needle)).map((c) => ({ v, c }))) : [];
  const gloss = needle ? GLOSSARY.filter((g) => (g.term + " " + g.def + " " + (g.abbr ?? "")).toLowerCase().includes(needle)) : [];
  const dir = needle ? DIRECTORY.filter((d) => (d.name + " " + d.area + " " + d.note).toLowerCase().includes(needle)) : [];
  const text: { slug: string; line: string }[] = [];
  if (needle) {
    for (const slug of writtenSlugs()) {
      const lines = (readContent(slug) ?? "").split("\n");
      let n = 0;
      for (const l of lines) {
        if (l.toLowerCase().includes(needle) && l.trim().length > 3 && n < 4) {
          text.push({ slug, line: l.trim().slice(0, 220) });
          n++;
        }
      }
    }
  }
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold">Search</h1>
      <form className="mt-3"><input name="q" defaultValue={q} className="w-full rounded border border-slate-300 px-3 py-2" placeholder="e.g. exhaustiveness, RMSD, Lipinski, FDR…" /></form>
      {!needle && <p className="mt-4 text-slate-600">Type a term to search chapter titles, written chapter text, the glossary and the software directory.</p>}
      {needle && (
        <div className="mt-6 space-y-6">
          <section><h2 className="font-bold text-indigo-800">Chapter titles ({chapters.length})</h2>
            <ul className="mt-1 list-disc pl-5 text-sm">{chapters.slice(0, 30).map(({ v, c }) => (<li key={c.slug}><Link className="text-indigo-700 hover:underline" href={`/chapters/${c.slug}`}>{v.roman}.{c.no} {c.title}</Link></li>))}</ul></section>
          <section><h2 className="font-bold text-indigo-800">Inside written chapters ({text.length})</h2>
            <ul className="mt-1 space-y-1 text-sm">{text.slice(0, 40).map((t, i) => (<li key={i}><Link className="font-mono text-xs text-teal-700 hover:underline" href={`/chapters/${t.slug}`}>{t.slug}</Link> <span className="text-slate-700">{t.line}</span></li>))}</ul></section>
          <section><h2 className="font-bold text-indigo-800">Glossary ({gloss.length})</h2>
            <ul className="mt-1 space-y-1 text-sm">{gloss.map((g) => (<li key={g.term}><strong>{g.term}.</strong> {g.def}</li>))}</ul></section>
          <section><h2 className="font-bold text-indigo-800">Software and databases ({dir.length})</h2>
            <ul className="mt-1 space-y-1 text-sm">{dir.map((d) => (<li key={d.name}><a className="text-indigo-700 hover:underline" href={d.url} target="_blank" rel="noreferrer">{d.name}</a> — {d.area}</li>))}</ul></section>
        </div>
      )}
    </div>
  );
}
