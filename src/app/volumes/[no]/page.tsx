import Link from "next/link";
import { notFound } from "next/navigation";
import { LEVELS, VOLUMES } from "@/data/volumes";
import { writtenSlugs } from "@/lib/content";
import { WRITTEN } from "@/data/written";

export function generateStaticParams() {
  return VOLUMES.map((v) => ({ no: String(v.no) }));
}

export default async function VolumePage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const v = VOLUMES.find((x) => x.no === Number(no));
  if (!v) notFound();
  const written = writtenSlugs();
  return (
    <div>
      <p className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / Volume {v.roman}</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Volume {v.roman} — {v.title}</h1>
      <p className="mt-2 max-w-3xl text-lg text-slate-700">{v.tagline}</p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-2">
          <h2 className="font-bold text-indigo-800">Scope</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-slate-800">
            {v.scope.map((s) => (<li key={s}>{s}</li>))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-bold text-indigo-800">Prerequisites</h2>
          <p className="mt-2 text-sm text-slate-800">
            {v.prereq.length ? v.prereq.map((p) => (
              <Link key={p} href={`/volumes/${p}`} className="mr-2 text-indigo-700 underline">Vol {VOLUMES[p - 1].roman}</Link>
            )) : "None: start here."}
          </p>
        </div>
      </div>

      <h2 className="mt-8 text-2xl font-bold">Chapters</h2>
      <div className="mt-3 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {v.chapters.map((c) => {
          const done = written.includes(c.slug);
          const meta = WRITTEN[c.slug];
          return (
            <Link key={c.slug} href={`/chapters/${c.slug}`} className="flex items-start gap-3 p-3 hover:bg-indigo-50">
              <span className="w-8 shrink-0 text-right font-bold text-slate-400">{c.no}</span>
              <span className="flex-1">
                <span className="font-semibold text-slate-900">{c.title}</span>
                {meta && <span className="ml-2 text-xs text-slate-500">{meta.status.replace(/_/g, " ")}</span>}
              </span>
              <span className="rounded bg-teal-50 px-1.5 py-0.5 text-xs font-semibold text-teal-800" title={LEVELS[c.level - 1].name}>L{c.level}</span>
              <span className={`pill ${done ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>{done ? "written" : "outline"}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
