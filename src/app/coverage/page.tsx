import { allTopics, statusCounts } from "@/lib/register";
import CoverageTable from "@/components/CoverageTable";
import { STATUSES } from "@/db/schema";

export const dynamic = "force-dynamic";
export const metadata = { title: "Coverage register — BioInformatics Atlas" };

export default async function Coverage() {
  const rows = await allTopics();
  const counts = await statusCounts();
  const by = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">Master topic coverage register</h1>
      <p className="mt-2 max-w-3xl text-slate-700">
        One row per chapter: topic, volume, chapter, subtopics covered, practical tutorial, figures, references verified, exercises, quality-control discussion and remaining gaps.
        Stored in PostgreSQL; status and flags can be edited here. “Scientifically reviewed” and “Finalised” remain unused until independent expert review has happened.
      </p>
      <div className="my-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <span key={s.key} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm">{s.label}: <strong>{by[s.key] ?? 0}</strong></span>
        ))}
      </div>
      <CoverageTable initial={rows.map((r) => ({ ...r, updatedAt: undefined })) as never} />
    </div>
  );
}
