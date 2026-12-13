import Link from "next/link";
import { LEVELS, VOLUMES, PROPOSED_EXTRA_VOLUMES } from "@/data/volumes";
import { BOUNDARIES, CHAPTER_TEMPLATE, PHASES, VISUAL_PLAN } from "@/data/template";
import { PrereqMap } from "@/components/figures";

export const metadata = { title: "Master architecture — BioInformatics Atlas" };

export default function Architecture() {
  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900">Phase 1 — Master architecture</h1>
        <p className="mt-2 max-w-3xl text-slate-700">
          Volume structure, learning progression, prerequisite map, chapter template, visual-illustration plan, specialist-volume proposals and the delivery phases.
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-bold">Learning progression (seven levels)</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {LEVELS.map((l) => (
            <div key={l.n} className="rounded-lg border border-slate-200 bg-white p-3">
              <span className="mr-2 rounded bg-indigo-700 px-2 py-0.5 text-xs font-bold text-white">LEVEL {l.n}</span>
              <strong>{l.name}</strong>
              <p className="mt-1 text-sm text-slate-600">{l.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Prerequisite map</h2>
        <p className="mb-2 text-sm text-slate-600">Columns are dependency tiers (left = no prerequisites). Arrows run from a prerequisite volume to the volume that needs it. Click a box to open the volume.</p>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3">
          <div style={{ minWidth: 900 }}>
            <PrereqMap />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Master table of contents</h2>
        <div className="mt-3 space-y-4">
          {VOLUMES.map((v) => (
            <details key={v.no} className="rounded-xl border border-slate-200 bg-white p-4" open={v.no === 11}>
              <summary className="cursor-pointer text-lg font-bold text-indigo-800">
                Volume {v.roman} — {v.title} <span className="text-sm font-normal text-slate-500">({v.chapters.length} chapters)</span>
              </summary>
              <p className="mt-2 text-sm text-slate-600">{v.tagline} Prerequisites: {v.prereq.length ? v.prereq.map((p) => `Vol ${VOLUMES[p - 1].roman}`).join(", ") : "none"}.</p>
              <ol className="mt-2 columns-1 gap-8 text-sm md:columns-2">
                {v.chapters.map((c) => (
                  <li key={c.slug} className="mb-1 break-inside-avoid">
                    <Link href={`/chapters/${c.slug}`} className="text-slate-800 hover:text-indigo-700 hover:underline">
                      <span className="font-semibold text-slate-500">{c.no}.</span> {c.title}
                    </Link>{" "}
                    <span className="text-xs text-teal-700">L{c.level}</span>
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Mandatory chapter template (32 components)</h2>
        <ol className="mt-3 columns-1 gap-8 rounded-xl border border-slate-200 bg-white p-4 text-sm md:columns-2">
          {CHAPTER_TEMPLATE.map((t) => (
            <li key={t} className="ml-4 list-decimal">{t}</li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-slate-600">Sections that are genuinely inapplicable (for example “installation” in a pure theory chapter) are omitted rather than padded; the coverage register records what each chapter has.</p>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Visual-illustration plan</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-indigo-50 text-left"><tr><th className="p-2">Category</th><th className="p-2">Planned content</th><th className="p-2">Status</th></tr></thead>
            <tbody>
              {VISUAL_PLAN.map((r) => (
                <tr key={r.cat} className="border-t align-top"><td className="p-2 font-semibold">{r.cat}</td><td className="p-2">{r.items}</td><td className="p-2 text-slate-700">{r.status}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Areas needing additional specialist volumes</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-800">
          {PROPOSED_EXTRA_VOLUMES.map((x) => (<li key={x}>{x}</li>))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Delivery phases</h2>
        <div className="mt-3 space-y-2">
          {PHASES.map((p) => (
            <div key={p.n} className="rounded-lg border border-slate-200 bg-white p-3">
              <strong>Phase {p.n} — {p.name}.</strong> <span className="text-slate-700">{p.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Specialist boundaries and exclusions</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-800">
          {BOUNDARIES.map((x) => (<li key={x}>{x}</li>))}
        </ul>
        <p className="mt-3 text-sm text-slate-600">The series does not claim that every possible topic is covered. Emerging areas and unresolved research questions are identified as such in the relevant chapters.</p>
      </section>
    </div>
  );
}
