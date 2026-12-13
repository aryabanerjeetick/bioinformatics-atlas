"use client";

import { useMemo, useState } from "react";

type Row = {
  id: number; slug: string; volumeNo: number; chapterNo: number; name: string; level: number; subtopics: string;
  status: string; practical: boolean; figures: boolean; refsVerified: boolean; exercises: boolean; qc: boolean; gaps: string;
};
const STATUSES = [
  ["not_started", "Not yet covered"], ["in_progress", "In progress"], ["covered_theoretically", "Covered theoretically"],
  ["practical_completed", "Practical tutorial completed"], ["scientifically_reviewed", "Scientifically reviewed"], ["finalised", "Finalised"],
] as const;
const COLORS: Record<string, string> = {
  not_started: "bg-slate-100 text-slate-700", in_progress: "bg-amber-100 text-amber-800", covered_theoretically: "bg-sky-100 text-sky-800",
  practical_completed: "bg-green-100 text-green-800", scientifically_reviewed: "bg-violet-100 text-violet-800", finalised: "bg-emerald-200 text-emerald-900",
};
const FLAGS = [["practical", "Practical"], ["figures", "Figures"], ["refsVerified", "Refs"], ["exercises", "Exercises"], ["qc", "QC"]] as const;

export default function CoverageTable({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [vol, setVol] = useState("all");
  const [st, setSt] = useState("all");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  const shown = useMemo(
    () =>
      rows.filter(
        (r) =>
          (vol === "all" || r.volumeNo === Number(vol)) &&
          (st === "all" || r.status === st) &&
          (!q || (r.name + " " + r.subtopics + " " + r.gaps).toLowerCase().includes(q.toLowerCase())),
      ),
    [rows, vol, st, q],
  );

  async function patch(id: number, body: Record<string, unknown>) {
    const prev = rows;
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...body } : r)));
    const res = await fetch(`/api/topics/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) {
      setRows(prev);
      setMsg("Update failed.");
    } else setMsg("Saved.");
    setTimeout(() => setMsg(""), 1500);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        <select value={vol} onChange={(e) => setVol(e.target.value)} className="rounded border border-slate-300 px-2 py-1">
          <option value="all">All volumes</option>
          {Array.from({ length: 20 }, (_, i) => (<option key={i} value={i + 1}>Volume {i + 1}</option>))}
        </select>
        <select value={st} onChange={(e) => setSt(e.target.value)} className="rounded border border-slate-300 px-2 py-1">
          <option value="all">All statuses</option>
          {STATUSES.map(([k, l]) => (<option key={k} value={k}>{l}</option>))}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by topic, subtopic or gap…" className="w-72 rounded border border-slate-300 px-2 py-1" />
        <span className="text-slate-500">{shown.length} of {rows.length} topics</span>
        <span className="font-semibold text-green-700">{msg}</span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-indigo-50 text-indigo-900">
            <tr>
              <th className="p-2">Vol.Ch</th><th className="p-2">Topic</th><th className="p-2">Subtopics covered</th><th className="p-2">Status</th>
              {FLAGS.map(([, l]) => (<th key={l} className="p-2 text-center">{l}</th>))}
              <th className="p-2">Remaining gaps</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-t border-slate-100 align-top">
                <td className="whitespace-nowrap p-2 font-semibold"><a className="text-indigo-700 hover:underline" href={`/chapters/${r.slug}`}>{r.volumeNo}.{r.chapterNo}</a></td>
                <td className="p-2 font-medium text-slate-900">{r.name}</td>
                <td className="max-w-xs p-2 text-slate-600">{r.subtopics || "—"}</td>
                <td className="p-2">
                  <select
                    value={r.status}
                    onChange={(e) => patch(r.id, { status: e.target.value })}
                    className={`rounded px-1.5 py-1 text-xs font-semibold ${COLORS[r.status]}`}
                    aria-label={`Status of ${r.name}`}
                  >
                    {STATUSES.map(([k, l]) => (<option key={k} value={k}>{l}</option>))}
                  </select>
                </td>
                {FLAGS.map(([k]) => (
                  <td key={k} className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => patch(r.id, { [k]: !r[k] })}
                      className={r[k] ? "font-bold text-green-600" : "text-slate-300"}
                      aria-label={`Toggle ${k}`}
                    >
                      {r[k] ? "✔" : "○"}
                    </button>
                  </td>
                ))}
                <td className="max-w-sm p-2 text-slate-600">{r.gaps}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
