import { RESEARCH_CUTOFF, SOFTWARE_VERSIONS, SOURCES, vancouver } from "@/data/sources";

export const metadata = { title: "Source register — BioInformatics Atlas" };

export default function Sources() {
  const kinds = ["software", "benchmark", "database", "review", "guideline", "primary"] as const;
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">Phase 2 — Source register</h1>
      <p className="mt-2 max-w-3xl text-slate-700">
        {SOURCES.length} sources in Vancouver style. Every DOI was resolved against the Crossref REST API on {RESEARCH_CUTOFF}, and title, first author, journal, volume, issue and pages were compared with the entry.
        This verifies that the citation exists and matches; it does not by itself verify that a paper supports a particular claim. Claim-level checking is part of the scientific audit (Phase 5).
      </p>

      <h2 className="mt-8 text-2xl font-bold">Software versions checked on the cutoff date</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-indigo-50 text-left"><tr><th className="p-2">Software</th><th className="p-2">Version</th><th className="p-2">Checked</th><th className="p-2">Note</th></tr></thead>
          <tbody>
            {SOFTWARE_VERSIONS.map((s) => (
              <tr key={s.name} className="border-t"><td className="p-2 font-semibold">{s.name}</td><td className="p-2">{s.version}</td><td className="p-2">{s.checked}</td><td className="p-2 text-slate-600">{s.note}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      {kinds.map((k) => {
        const list = SOURCES.filter((s) => s.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} className="mt-8">
            <h2 className="text-xl font-bold capitalize">{k} references <span className="text-sm font-normal text-slate-500">({list.length})</span></h2>
            <ol className="mt-2 space-y-2 rounded-xl border border-slate-200 bg-white p-4 pl-8 text-sm">
              {list.map((s) => (
                <li key={s.id} className="list-decimal">
                  <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">{s.id}</span>
                  {vancouver(s)}{" "}
                  {s.doi && <a href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer" className="text-indigo-700 underline">DOI</a>}{" "}
                  <span className="text-xs text-green-700">✔ resolved</span>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
