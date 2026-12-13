import { SHOTS } from "@/data/shots";

export default function ShotSpec({ id, label }: { id: string; label: string }) {
  const s = SHOTS[id];
  if (!s) return <p className="text-rose-700">Unknown screenshot spec: {id}</p>;
  return (
    <figure className="shotspec">
      <div className="shothead">
        <span className="badge-amber">SCREENSHOT CAPTURE SPECIFICATION</span>
        <span className="text-xs text-slate-600">Not a real screenshot — no interface has been fabricated.</span>
      </div>
      <figcaption>
        <strong>{label} — {s.title}</strong>
      </figcaption>
      <dl>
        <dt>Software</dt>
        <dd>{s.software}</dd>
        <dt>Version note</dt>
        <dd>{s.versionNote}</dd>
        <dt>Operating system</dt>
        <dd>{s.os}</dd>
        <dt>Actions to perform before capture</dt>
        <dd>
          <ol>
            {s.steps.map((x, i) => (
              <li key={i}><code>{x}</code></li>
            ))}
          </ol>
        </dd>
        <dt>Numbered callouts to add</dt>
        <dd>
          <ol>
            {s.callouts.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ol>
        </dd>
        <dt>What a successful result looks like</dt>
        <dd>{s.success}</dd>
      </dl>
    </figure>
  );
}
