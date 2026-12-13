import Link from "next/link";
import { VOLUMES, TOTAL_CHAPTERS } from "@/data/volumes";
import { writtenSlugs, readContent, wordCount } from "@/lib/content";
import { statusCounts } from "@/lib/register";
import { STATUSES } from "@/db/schema";
import { SOURCES } from "@/data/sources";
import { FIGURES } from "@/components/figures";

export const dynamic = "force-dynamic";

export default async function Home() {
  const written = writtenSlugs();
  const counts = await statusCounts();
  const words = written.reduce((a, s) => a + wordCount(readContent(s) ?? ""), 0);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const stats = [
    ["20", "volumes planned"],
    [String(TOTAL_CHAPTERS), "chapters in the master outline"],
    [String(written.length), "chapters written in full"],
    [words.toLocaleString(), "words written so far"],
    [String(Object.keys(FIGURES).length), "SVG figures built"],
    [String(SOURCES.length), "sources, DOIs Crossref-verified"],
  ];
  const flagship = [
    ["v11-c5", "End-to-end protein–ligand docking with AutoDock Vina (executed on 1HSG)"],
    ["v11-c4", "What “preparing” a receptor and ligand actually means"],
    ["v11-c6", "Docking validation: RMSD, ROC, enrichment, uncertainty"],
    ["v11-c7", "Post-docking interaction analysis (PyMOL, ChimeraX, PLIP, LigPlot+)"],
    ["v12-c6", "Complete GROMACS tutorial: protein in water"],
    ["v9-c7", "Retrieving a structure and judging its quality"],
  ];
  return (
    <div>
      <section className="rounded-2xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-teal-700 p-8 text-white shadow-lg">
        <p className="text-sm uppercase tracking-widest text-indigo-200">Textbook series · Instalment 1 · research cutoff 2026-12-11</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-tight md:text-5xl">The BioInformatics Atlas</h1>
        <p className="mt-3 max-w-3xl text-lg text-indigo-100">
          A 20-volume, beginner-to-industry textbook on bioinformatics, structural bioinformatics, molecular docking, molecular dynamics and
          computational drug discovery. This site holds the complete master architecture, a live coverage register, a verified source register,
          and the first fully written, executable chapters.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/volumes/11" className="rounded-lg bg-white px-4 py-2 font-semibold text-indigo-800 hover:bg-indigo-50">Start with docking (Vol XI)</Link>
          <Link href="/architecture" className="rounded-lg border border-white/60 px-4 py-2 font-semibold hover:bg-white/10">Master architecture</Link>
          <Link href="/coverage" className="rounded-lg border border-white/60 px-4 py-2 font-semibold hover:bg-white/10">Coverage register</Link>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Honest scope statement.</strong> The full series (3,000–6,000 pages) cannot be produced in a single session. This is instalment 1: it delivers
        Phase 1 in full and {written.length} complete chapters. Chapters not yet written show their planned outline and are marked “Not yet covered” in the register.
        Nothing is claimed as scientifically reviewed, and no real screenshots have been captured yet, so those slots show clearly labelled capture specifications.
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-6">
        {stats.map(([n, l]) => (
          <div key={l} className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
            <div className="text-2xl font-extrabold text-indigo-700">{n}</div>
            <div className="text-xs text-slate-600">{l}</div>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-slate-800">Start here: fully written chapters</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {flagship.map(([slug, t]) => (
            <Link key={slug} href={`/chapters/${slug}`} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-400 hover:shadow">
              <div className="text-xs font-semibold text-teal-700">{slug.replace("v", "Volume ").replace("-c", " · Chapter ")}</div>
              <div className="font-semibold text-slate-900">{t}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-slate-800">Coverage status (live from PostgreSQL)</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <span key={s.key} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm">
              {s.label}: <strong>{byStatus[s.key] ?? 0}</strong>
            </span>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-slate-800">All volumes</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {VOLUMES.map((v) => {
            const w = v.chapters.filter((c) => written.includes(c.slug)).length;
            return (
              <Link key={v.no} href={`/volumes/${v.no}`} className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-400">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-indigo-700">Volume {v.roman}</span>
                  <span className="text-xs text-slate-500">{w}/{v.chapters.length} chapters written</span>
                </div>
                <div className="mt-1 font-semibold text-slate-900 group-hover:text-indigo-700">{v.title}</div>
                <div className="mt-1 text-sm text-slate-600">{v.tagline}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded bg-slate-100">
                  <div className="h-full bg-teal-500" style={{ width: `${(w / v.chapters.length) * 100}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
