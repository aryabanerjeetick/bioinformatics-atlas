import Link from "next/link";
import { notFound } from "next/navigation";
import { LEVELS, VOLUMES, findChapter } from "@/data/volumes";
import { headings, readContent, wordCount } from "@/lib/content";
import ChapterBody from "@/components/ChapterBody";
import { CHAPTER_TEMPLATE } from "@/data/template";
import { WRITTEN } from "@/data/written";
import { RESEARCH_CUTOFF } from "@/data/sources";

export function generateStaticParams() {
  return VOLUMES.flatMap((v) => v.chapters.map((c) => ({ slug: c.slug })));
}

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hit = findChapter(slug);
  if (!hit) notFound();
  const { volume: v, chapter: c } = hit;
  const md = readContent(slug);
  const meta = WRITTEN[slug];
  const idx = v.chapters.findIndex((x) => x.slug === slug);
  const prev = v.chapters[idx - 1];
  const next = v.chapters[idx + 1];
  const toc = md ? headings(md) : [];

  return (
    <div>
      <p className="noprint text-sm text-slate-500">
        <Link href="/" className="hover:underline">Home</Link> / <Link href={`/volumes/${v.no}`} className="hover:underline">Volume {v.roman}</Link> / Chapter {c.no}
      </p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight text-slate-900">
        <span className="text-indigo-700">{v.roman}.{c.no}</span> {c.title}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="pill bg-teal-100 text-teal-800">Level {c.level}: {LEVELS[c.level - 1].name}</span>
        <span className={`pill ${md ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>{md ? "Written in full" : "Outline only — not yet written"}</span>
        {meta && <span className="pill bg-indigo-100 text-indigo-800">{meta.status.replace(/_/g, " ")}</span>}
        {md && <span className="text-slate-500">{wordCount(md).toLocaleString()} words · cutoff {RESEARCH_CUTOFF}</span>}
        {md && (
          <span className="noprint ml-auto flex gap-2">
            <a href={`/api/export?slug=${slug}`} className="rounded border border-slate-300 px-2 py-1 hover:bg-slate-100">Download Markdown</a>
          </span>
        )}
      </div>

      {md ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[250px_1fr]">
          <aside className="noprint hidden lg:block">
            <div className="sticky top-20 max-h-[80vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-sm">
              <div className="mb-1 font-bold text-slate-700">In this chapter</div>
              <ul className="space-y-1">
                {toc.map((t) => (
                  <li key={t.id}><a href={`#${t.id}`} className="text-slate-600 hover:text-indigo-700">{t.text}</a></li>
                ))}
                <li><a href="#references" className="text-slate-600 hover:text-indigo-700">References</a></li>
              </ul>
              {meta && (
                <div className="mt-4 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
                  <strong>Known gaps:</strong> {meta.gaps}
                </div>
              )}
            </div>
          </aside>
          <article className="min-w-0 max-w-3xl">
            <ChapterBody md={md} volNo={v.no} chNo={c.no} />
          </article>
        </div>
      ) : (
        <div className="mt-6 max-w-3xl space-y-5">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
            This chapter is part of the master outline but has not been written yet. It is recorded as <strong>“Not yet covered”</strong> in the coverage register.
            When it is written it will follow the mandatory template below.
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-bold text-indigo-800">Volume context</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-800">
              {v.scope.map((s) => (<li key={s}>{s}</li>))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-bold text-indigo-800">Planned structure</h2>
            <ol className="mt-2 columns-1 gap-6 text-sm md:columns-2">
              {CHAPTER_TEMPLATE.map((t) => (<li key={t} className="ml-4 list-decimal">{t}</li>))}
            </ol>
          </div>
          <p className="text-sm text-slate-600">Written chapters nearby: <Link className="text-indigo-700 underline" href={`/volumes/${v.no}`}>see Volume {v.roman}</Link>.</p>
        </div>
      )}

      <div className="noprint mt-10 flex justify-between border-t border-slate-200 pt-4 text-sm">
        {prev ? <Link href={`/chapters/${prev.slug}`} className="text-indigo-700 hover:underline">← {prev.no}. {prev.title}</Link> : <span />}
        {next ? <Link href={`/chapters/${next.slug}`} className="text-right text-indigo-700 hover:underline">{next.no}. {next.title} →</Link> : <span />}
      </div>
    </div>
  );
}
