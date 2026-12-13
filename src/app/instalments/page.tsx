import { allInstalments } from "@/lib/register";
import InstalmentForm from "@/components/InstalmentForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Instalment log — BioInformatics Atlas" };

export default async function Instalments() {
  const rows = await allInstalments();
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">Instalment log</h1>
      <p className="mt-2 max-w-3xl text-slate-700">
        At the end of every writing instalment the exact stopping point is recorded: volume, chapter, section completed, next section, figures completed, references verified and outstanding material.
        To continue, start the next instalment from the “Next section to write” of the newest entry.
      </p>
      <div className="mt-6 space-y-4">
        {rows.map((r) => (
          <article key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-bold text-indigo-800">#{r.id} {r.title}</h2>
            <p className="text-xs text-slate-500">{r.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC · stopping point: Volume {r.volumeNo ?? "—"}, Chapter {r.chapterNo ?? "—"}</p>
            <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm md:grid-cols-[11rem_1fr]">
              <dt className="font-semibold text-slate-600">Section completed</dt><dd>{r.sectionCompleted || "—"}</dd>
              <dt className="font-semibold text-slate-600">Next section to write</dt><dd>{r.nextSection || "—"}</dd>
              <dt className="font-semibold text-slate-600">Figures completed</dt><dd>{r.figuresCompleted || "—"}</dd>
              <dt className="font-semibold text-slate-600">References verified</dt><dd>{r.referencesVerified || "—"}</dd>
              <dt className="font-semibold text-slate-600">Outstanding material</dt><dd>{r.outstanding || "—"}</dd>
            </dl>
          </article>
        ))}
      </div>
      <h2 className="mb-2 mt-8 text-xl font-bold">Record a new instalment</h2>
      <InstalmentForm />
    </div>
  );
}
