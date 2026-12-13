"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const fields: [string, string, boolean][] = [
  ["title", "Title of this instalment", false],
  ["volumeNo", "Volume number (stopping point)", false],
  ["chapterNo", "Chapter number (stopping point)", false],
  ["sectionCompleted", "Section completed", true],
  ["nextSection", "Next section to write", true],
  ["figuresCompleted", "Figures completed", true],
  ["referencesVerified", "References verified", true],
  ["outstanding", "Outstanding material", true],
];

export default function InstalmentForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    const res = await fetch("/api/instalments", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!res.ok) return setErr("Could not save (title is required).");
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2">
      {fields.map(([n, l, area]) => (
        <label key={n} className={`text-sm font-semibold text-slate-700 ${area ? "md:col-span-2" : ""}`}>
          {l}
          {area ? (
            <textarea name={n} rows={2} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-normal" />
          ) : (
            <input name={n} className="mt-1 w-full rounded border border-slate-300 px-2 py-1 font-normal" />
          )}
        </label>
      ))}
      <div className="md:col-span-2">
        <button disabled={busy} className="rounded bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50">
          {busy ? "Saving…" : "Record instalment"}
        </button>
        {err && <span className="ml-3 text-sm text-rose-700">{err}</span>}
      </div>
    </form>
  );
}
