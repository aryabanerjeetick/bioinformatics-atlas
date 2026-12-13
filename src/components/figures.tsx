import type { ReactElement } from "react";
import { VOLUMES } from "@/data/volumes";

/* ------------------------------------------------------------------ helpers */
const C = { indigo: "#3730a3", teal: "#0f766e", amber: "#b45309", rose: "#be123c", slate: "#334155", green: "#15803d", light: "#f1f5f9", mid: "#cbd5e1" };

function wrap(text: string, max: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Defs({ id, color = C.slate }: { id: string; color?: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill={color} />
      </marker>
    </defs>
  );
}

/* ------------------------------------------------------------------ generic flowchart */
function Flow({ steps, cols, color, id }: { steps: string[]; cols: number; color: string; id: string }) {
  const W = 1000, bw = 178, bh = 66, gy = 46;
  const gx = (W - cols * bw) / (cols + 1);
  const rows = Math.ceil(steps.length / cols);
  const H = rows * (bh + gy) + gy;
  const pos = (i: number) => {
    const r = Math.floor(i / cols), k = i % cols;
    const c = r % 2 === 0 ? k : cols - 1 - k;
    return { r, c, x: gx + c * (bw + gx), y: gy / 2 + r * (bh + gy) };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img">
      <Defs id={id} color={C.slate} />
      {steps.map((s, i) => {
        const p = pos(i);
        const lines = wrap(s, 24);
        const n = steps[i + 1] ? pos(i + 1) : null;
        let arrow: ReactElement | null = null;
        if (n) {
          if (n.r === p.r) {
            const dir = n.c > p.c ? 1 : -1;
            arrow = <line x1={p.x + (dir > 0 ? bw : 0)} y1={p.y + bh / 2} x2={n.x + (dir > 0 ? 0 : bw)} y2={n.y + bh / 2} stroke={C.slate} strokeWidth={2} markerEnd={`url(#${id})`} />;
          } else {
            arrow = <line x1={p.x + bw / 2} y1={p.y + bh} x2={n.x + bw / 2} y2={n.y} stroke={C.slate} strokeWidth={2} markerEnd={`url(#${id})`} />;
          }
        }
        return (
          <g key={i}>
            {arrow}
            <rect x={p.x} y={p.y} width={bw} height={bh} rx={10} fill="#fff" stroke={color} strokeWidth={2} />
            <circle cx={p.x + 16} cy={p.y + 16} r={11} fill={color} />
            <text x={p.x + 16} y={p.y + 20} textAnchor="middle" fontSize={12} fill="#fff" fontWeight={700}>{i + 1}</text>
            {lines.map((l, j) => (
              <text key={j} x={p.x + bw / 2 + 8} y={p.y + 28 + j * 16 - (lines.length - 1) * 4} textAnchor="middle" fontSize={13} fill={C.slate}>{l}</text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ 1. central dogma */
function CentralDogma() {
  const box = (x: number, label: string, sub: string, fill: string) => (
    <g>
      <rect x={x} y={110} width={190} height={90} rx={14} fill={fill} />
      <text x={x + 95} y={150} textAnchor="middle" fontSize={22} fontWeight={700} fill="#fff">{label}</text>
      <text x={x + 95} y={175} textAnchor="middle" fontSize={13} fill="#fff">{sub}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 900 330" className="w-full h-auto" role="img">
      <Defs id="cd" />
      {box(50, "DNA", "double helix, stable store", C.indigo)}
      {box(355, "RNA", "mRNA, tRNA, rRNA, ncRNA", C.teal)}
      {box(660, "Protein", "folded functional polymer", C.amber)}
      <line x1={240} y1={140} x2={355} y2={140} stroke={C.slate} strokeWidth={3} markerEnd="url(#cd)" />
      <text x={298} y={128} textAnchor="middle" fontSize={13} fill={C.slate}>transcription</text>
      <line x1={545} y1={140} x2={660} y2={140} stroke={C.slate} strokeWidth={3} markerEnd="url(#cd)" />
      <text x={603} y={128} textAnchor="middle" fontSize={13} fill={C.slate}>translation</text>
      <path d="M 90 110 C 90 40, 200 40, 200 110" fill="none" stroke={C.slate} strokeWidth={3} markerEnd="url(#cd)" />
      <text x={145} y={36} textAnchor="middle" fontSize={13} fill={C.slate}>replication</text>
      <path d="M 450 200 C 450 275, 240 275, 150 202" fill="none" stroke={C.rose} strokeWidth={2.5} strokeDasharray="7 5" markerEnd="url(#cd)" />
      <text x={300} y={290} textAnchor="middle" fontSize={13} fill={C.rose}>reverse transcription (retroviruses, retrotransposons)</text>
      <path d="M 500 110 C 500 45, 420 45, 410 108" fill="none" stroke={C.slate} strokeWidth={2} strokeDasharray="7 5" markerEnd="url(#cd)" />
      <text x={470} y={34} textAnchor="middle" fontSize={12} fill={C.slate}>RNA replication (RNA viruses)</text>
      <text x={750} y={260} textAnchor="middle" fontSize={12} fill={C.slate}>No proven route from protein back to nucleic acid</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 2. BH procedure (computed) */
export const BH_P = [0.001, 0.008, 0.012, 0.026, 0.041, 0.049, 0.2, 0.35, 0.62, 0.91];
function BHFigure() {
  const m = BH_P.length, q = 0.05;
  const W = 760, H = 380, L = 70, R = 20, T = 20, B = 60;
  const x = (i: number) => L + ((i - 0.5) / m) * (W - L - R);
  const y = (p: number) => T + (1 - p / 1.0) * (H - T - B);
  const yz = (p: number) => T + (1 - p / 0.1) * (H - T - B); // zoomed axis 0..0.1
  void y;
  const kmax = BH_P.reduce((k, p, i) => (p <= ((i + 1) / m) * q ? i + 1 : k), 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img">
      <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="#fff" stroke={C.mid} />
      {[0, 0.02, 0.04, 0.06, 0.08, 0.1].map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={yz(t)} y2={yz(t)} stroke="#e2e8f0" />
          <text x={L - 8} y={yz(t) + 4} textAnchor="end" fontSize={12} fill={C.slate}>{t.toFixed(2)}</text>
        </g>
      ))}
      <line x1={L} x2={W - R} y1={yz(0.05)} y2={yz(0.05)} stroke={C.amber} strokeDasharray="6 4" strokeWidth={2} />
      <text x={W - R - 4} y={yz(0.05) - 6} textAnchor="end" fontSize={12} fill={C.amber}>unadjusted α = 0.05</text>
      <line x1={L} x2={W - R} y1={yz(q / m)} y2={yz(q / m)} stroke={C.rose} strokeDasharray="3 3" strokeWidth={2} />
      <text x={W - R - 4} y={yz(q / m) + 16} textAnchor="end" fontSize={12} fill={C.rose}>Bonferroni 0.05/10 = 0.005</text>
      <polyline fill="none" stroke={C.teal} strokeWidth={2.5} points={BH_P.map((_, i) => `${x(i + 1)},${yz(((i + 1) / m) * q)}`).join(" ")} />
      <text x={x(9.4)} y={yz(0.047) - 22} textAnchor="end" fontSize={12} fill={C.teal}>BH line: (i/m)·q</text>
      {BH_P.map((p, i) => {
        const clip = p > 0.1;
        const sel = i + 1 <= kmax;
        return (
          <g key={i}>
            <circle cx={x(i + 1)} cy={clip ? T + 4 : yz(p)} r={7} fill={sel ? C.indigo : "#fff"} stroke={C.indigo} strokeWidth={2} />
            {clip && <text x={x(i + 1)} y={T + 24} textAnchor="middle" fontSize={11} fill={C.slate}>p={p}</text>}
            <text x={x(i + 1)} y={H - B + 20} textAnchor="middle" fontSize={12} fill={C.slate}>{i + 1}</text>
          </g>
        );
      })}
      <text x={(L + W - R) / 2} y={H - 14} textAnchor="middle" fontSize={13} fill={C.slate}>rank i of sorted p-values (m = 10)</text>
      <text x={18} y={(T + H - B) / 2} textAnchor="middle" fontSize={13} fill={C.slate} transform={`rotate(-90 18 ${(T + H - B) / 2})`}>p-value (axis clipped at 0.1)</text>
      <text x={L + 10} y={T + 18} fontSize={12} fill={C.indigo}>filled = rejected by BH (k = {kmax})</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 3. Needleman-Wunsch (computed) */
export function nwCompute(a: string, b: string, match = 1, mismatch = -1, gap = -1) {
  const n = a.length, m = b.length;
  const F: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) F[i][0] = i * gap;
  for (let j = 0; j <= m; j++) F[0][j] = j * gap;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      F[i][j] = Math.max(F[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? match : mismatch), F[i - 1][j] + gap, F[i][j - 1] + gap);
  // traceback: prefer diagonal, then up, then left
  let i = n, j = m;
  const path: [number, number][] = [[i, j]];
  let A = "", B = "";
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && F[i][j] === F[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? match : mismatch)) {
      A = a[i - 1] + A; B = b[j - 1] + B; i--; j--;
    } else if (i > 0 && F[i][j] === F[i - 1][j] + gap) {
      A = a[i - 1] + A; B = "-" + B; i--;
    } else {
      A = "-" + A; B = b[j - 1] + B; j--;
    }
    path.push([i, j]);
  }
  return { F, path, A, B, score: F[n][m] };
}

function NWFigure() {
  const a = "GATTACA", b = "GCATGCG";
  const { F, path, A, B, score } = nwCompute(a, b);
  const cell = 54, L = 90, T = 70;
  const onPath = new Set(path.map(([i, j]) => `${i},${j}`));
  const W = L + (b.length + 1) * cell + 20, H = T + (a.length + 1) * cell + 80;
  const mid = A.split("").map((ch, k) => (ch === B[k] ? "|" : ch === "-" || B[k] === "-" ? " " : "·")).join("");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img">
      {["", ...b.split("")].map((ch, j) => (
        <text key={j} x={L + j * cell + cell / 2} y={T - 14} textAnchor="middle" fontSize={18} fontWeight={700} fill={C.teal}>{ch}</text>
      ))}
      {["", ...a.split("")].map((ch, i) => (
        <text key={i} x={L - 20} y={T + i * cell + cell / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill={C.indigo}>{ch}</text>
      ))}
      {F.map((row, i) =>
        row.map((v, j) => (
          <g key={`${i}-${j}`}>
            <rect x={L + j * cell} y={T + i * cell} width={cell} height={cell} fill={onPath.has(`${i},${j}`) ? "#fde68a" : "#fff"} stroke={C.mid} />
            <text x={L + j * cell + cell / 2} y={T + i * cell + cell / 2 + 6} textAnchor="middle" fontSize={16} fill={C.slate}>{v}</text>
          </g>
        )),
      )}
      <text x={L} y={T + (a.length + 1) * cell + 30} fontSize={15} fontFamily="monospace" fill={C.slate}>{A}</text>
      <text x={L} y={T + (a.length + 1) * cell + 48} fontSize={15} fontFamily="monospace" fill={C.slate}>{mid}</text>
      <text x={L} y={T + (a.length + 1) * cell + 66} fontSize={15} fontFamily="monospace" fill={C.slate}>{B}</text>
      <text x={W - 10} y={T + (a.length + 1) * cell + 48} textAnchor="end" fontSize={15} fill={C.rose} fontWeight={700}>score = {score}</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 4. Ramachandran (schematic) */
function Ramachandran() {
  const S = 420, L = 60, T = 20;
  const sx = (phi: number) => L + ((phi + 180) / 360) * S;
  const sy = (psi: number) => T + ((180 - psi) / 360) * S;
  const ell = (cx: number, cy: number, rx: number, ry: number, rot: number, fill: string, label: string, lx: number, ly: number) => (
    <g>
      <ellipse cx={sx(cx)} cy={sy(cy)} rx={(rx / 360) * S} ry={(ry / 360) * S} transform={`rotate(${rot} ${sx(cx)} ${sy(cy)})`} fill={fill} fillOpacity={0.45} stroke={fill} strokeWidth={2} />
      <text x={sx(lx)} y={sy(ly)} fontSize={13} fontWeight={700} fill={C.slate} textAnchor="middle">{label}</text>
    </g>
  );
  return (
    <svg viewBox={`0 0 ${L + S + 30} ${T + S + 60}`} className="w-full h-auto" role="img">
      <rect x={L} y={T} width={S} height={S} fill="#fff" stroke={C.slate} />
      <line x1={sx(0)} x2={sx(0)} y1={T} y2={T + S} stroke={C.mid} />
      <line x1={L} x2={L + S} y1={sy(0)} y2={sy(0)} stroke={C.mid} />
      {[-180, -120, -60, 0, 60, 120, 180].map((t) => (
        <g key={t}>
          <text x={sx(t)} y={T + S + 18} fontSize={11} textAnchor="middle" fill={C.slate}>{t}</text>
          <text x={L - 8} y={sy(t) + 4} fontSize={11} textAnchor="end" fill={C.slate}>{t}</text>
        </g>
      ))}
      {ell(-120, 130, 60, 40, -20, C.indigo, "β-sheet", -120, 175)}
      {ell(-63, -42, 32, 28, -30, C.teal, "right-handed α-helix", -63, -85)}
      {ell(57, 45, 22, 25, 0, C.amber, "left-handed α", 57, 85)}
      {ell(-72, 145, 22, 20, 0, C.green, "PPII", -35, 160)}
      <circle cx={sx(60)} cy={sy(-120)} r={7} fill={C.rose} />
      <text x={sx(60) + 12} y={sy(-120) + 4} fontSize={12} fill={C.rose}>residue in a normally disallowed region</text>
      <text x={L + S / 2} y={T + S + 42} textAnchor="middle" fontSize={13} fill={C.slate}>φ (degrees)</text>
      <text x={16} y={T + S / 2} textAnchor="middle" fontSize={13} fill={C.slate} transform={`rotate(-90 16 ${T + S / 2})`}>ψ (degrees)</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 5. docking taxonomy */
function DockingTaxonomy() {
  const cols: { h: string; color: string; items: string[] }[] = [
    { h: "A. By molecular system", color: C.indigo, items: ["Protein–ligand", "Protein–protein", "Protein–peptide", "Antibody–antigen", "Protein–DNA / –RNA", "RNA–ligand, DNA–ligand", "Protein–carbohydrate", "Protein–lipid / membrane", "Enzyme–substrate", "Host–pathogen"] },
    { h: "B. By flexibility", color: C.teal, items: ["Rigid receptor", "Flexible ligand", "Semi-flexible", "Side-chain flexible", "Backbone flexibility", "Induced fit", "Ensemble docking", "Conformational selection"] },
    { h: "C. By binding-site strategy", color: C.amber, items: ["Active-site docking", "Site-specific docking", "Blind / global docking", "Allosteric-site docking", "Cryptic-pocket docking", "Multi-pocket docking"] },
    { h: "D. Specialised", color: C.rose, items: ["Covalent", "Metal-coordination", "Fragment", "Macrocycle", "Membrane-protein", "Water-mediated", "Cofactor-dependent", "Pharmacophore-constrained", "Multi-ligand / competitive"] },
  ];
  const cw = 235;
  return (
    <svg viewBox="0 0 980 440" className="w-full h-auto" role="img">
      <rect x={330} y={8} width={320} height={44} rx={22} fill={C.slate} />
      <text x={490} y={36} textAnchor="middle" fontSize={17} fontWeight={700} fill="#fff">Molecular docking</text>
      {cols.map((c, i) => {
        const x = 10 + i * (cw + 10);
        return (
          <g key={i}>
            <path d={`M490 52 L490 68 L${x + cw / 2} 68 L${x + cw / 2} 84`} fill="none" stroke={C.slate} strokeWidth={2} />
            <rect x={x} y={84} width={cw} height={38} rx={8} fill={c.color} />
            <text x={x + cw / 2} y={108} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">{c.h}</text>
            <rect x={x} y={122} width={cw} height={300} fill="#fff" stroke={c.color} strokeWidth={1.5} />
            {c.items.map((it, k) => (
              <g key={k}>
                <circle cx={x + 18} cy={146 + k * 28} r={4} fill={c.color} />
                <text x={x + 32} y={151 + k * 28} fontSize={14} fill={C.slate}>{it}</text>
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ 7. search box schematic */
function SearchBox() {
  const panel = (ox: number, bw: number, bh: number, color: string, title: string, note: string) => (
    <g transform={`translate(${ox},0)`}>
      <rect x={0} y={0} width={300} height={290} fill="#fff" stroke={C.mid} />
      <path d="M0 290 L0 190 C 40 170, 70 215, 110 200 C 135 190, 120 150, 150 110 C 165 90, 190 100, 195 125 C 205 160, 230 175, 260 170 C 280 168, 295 180, 300 190 L300 290 Z" fill="#94a3b8" />
      <path d="M 120 198 C 130 170, 150 140, 165 128 C 175 125, 180 140, 185 160 C 190 185, 200 195, 215 200 Z" fill="#e2e8f0" />
      <g stroke={C.indigo} strokeWidth={4} fill="none" strokeLinecap="round">
        <polyline points="148,185 160,165 175,172 182,190 170,200" />
        <polyline points="160,165 158,145" />
      </g>
      <rect x={165 - bw / 2} y={175 - bh / 2} width={bw} height={bh} fill="none" stroke={color} strokeWidth={3} strokeDasharray="8 5" />
      <text x={150} y={22} textAnchor="middle" fontSize={15} fontWeight={700} fill={color}>{title}</text>
      <text x={150} y={46} textAnchor="middle" fontSize={12} fill={C.slate}>{note}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 940 300" className="w-full h-auto" role="img">
      {panel(0, 62, 60, C.rose, "Too small", "ligand cannot fit; poses clipped")}
      {panel(320, 128, 120, C.green, "Appropriate", "ligand + ~4–8 Å margin")}
      {panel(640, 290, 250, C.amber, "Too large", "wasted search; more false poses")}
    </svg>
  );
}

/* ------------------------------------------------------------------ 8. RMSD concept */
function RmsdConcept() {
  const ref: [number, number][] = [[120, 150], [170, 120], [225, 140], [250, 195], [205, 235], [150, 215]];
  const dock = ref.map(([x, y], i) => [x + 22 + (i % 2) * 8, y + 16 - (i % 3) * 5] as [number, number]);
  const d2 = ref.map(([x, y], i) => (x - dock[i][0]) ** 2 + (y - dock[i][1]) ** 2);
  const rms = Math.sqrt(d2.reduce((a, b) => a + b, 0) / d2.length);
  const ring = (pts: [number, number][], col: string, dash?: string) => (
    <g>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={col} strokeWidth={4} strokeDasharray={dash} strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={7} fill={col} />)}
    </g>
  );
  return (
    <svg viewBox="0 0 820 300" className="w-full h-auto" role="img">
      <rect x={10} y={10} width={400} height={280} fill="#fff" stroke={C.mid} />
      {ring(ref, C.green)}
      {ring(dock, C.rose, "6 4")}
      {ref.map((p, i) => <line key={i} x1={p[0]} y1={p[1]} x2={dock[i][0]} y2={dock[i][1]} stroke={C.slate} strokeWidth={1.5} />)}
      <text x={30} y={34} fontSize={13} fill={C.green}>● crystal (reference) pose</text>
      <text x={30} y={54} fontSize={13} fill={C.rose}>● docked pose (dashed)</text>
      <text x={430} y={50} fontSize={16} fontWeight={700} fill={C.slate}>RMSD = √( (1/N) Σ dᵢ² )</text>
      <text x={430} y={80} fontSize={13} fill={C.slate}>dᵢ = distance between atom i in the two poses</text>
      <text x={430} y={102} fontSize={13} fill={C.slate}>N = number of matched heavy atoms</text>
      <text x={430} y={124} fontSize={13} fill={C.slate}>No superposition of ligands: the receptor frame is shared.</text>
      <text x={430} y={146} fontSize={13} fill={C.slate}>Symmetric groups need symmetry-corrected matching.</text>
      <text x={430} y={190} fontSize={14} fill={C.slate}>Toy picture: schematic units (not Å), computed RMSD = {rms.toFixed(1)} units</text>
      <text x={430} y={220} fontSize={14} fontWeight={700} fill={C.indigo}>Common rule of thumb for redocking: RMSD ≤ 2.0 Å</text>
      <text x={430} y={242} fontSize={13} fill={C.slate}>A heuristic, not a law. Always inspect interactions too.</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 9. ROC + ranked list (computed) */
export const ROC_ACTIVE_RANKS = [1, 3, 6, 12];
export const ROC_N = 20;
export function rocStats() {
  const isActive = (r: number) => ROC_ACTIVE_RANKS.includes(r);
  const nA = ROC_ACTIVE_RANKS.length, nD = ROC_N - nA;
  const pts: [number, number][] = [[0, 0]];
  let tp = 0, fp = 0;
  for (let r = 1; r <= ROC_N; r++) {
    if (isActive(r)) tp++; else fp++;
    pts.push([fp / nD, tp / nA]);
  }
  let auc = 0;
  for (let i = 1; i < pts.length; i++) auc += (pts[i][0] - pts[i - 1][0]) * pts[i][1];
  const top = Math.round(ROC_N * 0.2);
  const hits = ROC_ACTIVE_RANKS.filter((r) => r <= top).length;
  const ef = hits / top / (nA / ROC_N);
  return { pts, auc, ef, top, hits };
}
function RocFigure() {
  const { pts, auc, ef, top, hits } = rocStats();
  const S = 300, L = 55, T = 20;
  const X = (v: number) => L + v * S, Y = (v: number) => T + (1 - v) * S;
  return (
    <svg viewBox="0 0 900 400" className="w-full h-auto" role="img">
      <rect x={L} y={T} width={S} height={S} fill="#fff" stroke={C.slate} />
      <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} stroke={C.mid} strokeDasharray="6 4" strokeWidth={2} />
      <polyline fill="none" stroke={C.indigo} strokeWidth={3} points={pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(" ")} />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <text x={X(t)} y={T + S + 18} fontSize={11} textAnchor="middle" fill={C.slate}>{t}</text>
          <text x={L - 8} y={Y(t) + 4} fontSize={11} textAnchor="end" fill={C.slate}>{t}</text>
        </g>
      ))}
      <text x={L + S / 2} y={T + S + 42} fontSize={13} textAnchor="middle" fill={C.slate}>false-positive rate (1 − specificity)</text>
      <text x={14} y={T + S / 2} fontSize={13} textAnchor="middle" fill={C.slate} transform={`rotate(-90 14 ${T + S / 2})`}>true-positive rate (sensitivity)</text>
      <text x={X(0.4)} y={Y(0.2)} fontSize={14} fontWeight={700} fill={C.indigo}>AUC = {auc.toFixed(4)}</text>
      <text x={X(0.4)} y={Y(0.1)} fontSize={12} fill={C.slate}>dashed line = random (0.5)</text>
      <text x={420} y={34} fontSize={15} fontWeight={700} fill={C.slate}>Ranked list (best docking score on the left)</text>
      {Array.from({ length: ROC_N }, (_, i) => {
        const r = i + 1, act = ROC_ACTIVE_RANKS.includes(r);
        const x = 420 + (i % 10) * 46, y = 54 + Math.floor(i / 10) * 60;
        return (
          <g key={r}>
            <rect x={x} y={y} width={40} height={44} rx={6} fill={act ? C.green : "#e2e8f0"} />
            <text x={x + 20} y={y + 20} textAnchor="middle" fontSize={11} fill={act ? "#fff" : C.slate}>rank</text>
            <text x={x + 20} y={y + 37} textAnchor="middle" fontSize={15} fontWeight={700} fill={act ? "#fff" : C.slate}>{r}</text>
          </g>
        );
      })}
      <text x={420} y={196} fontSize={13} fill={C.slate}>green = known active (4), grey = decoy (16)</text>
      <text x={420} y={226} fontSize={14} fontWeight={700} fill={C.rose}>EF at top 20% = {ef.toFixed(2)}</text>
      <text x={420} y={248} fontSize={13} fill={C.slate}>{hits} actives among the top {top} → hit rate {(hits / top).toFixed(2)};</text>
      <text x={420} y={268} fontSize={13} fill={C.slate}>overall hit rate 4/20 = 0.20; EF = 0.50 / 0.20.</text>
      <text x={420} y={304} fontSize={12} fill={C.slate}>A 20-compound list is for teaching only. Real benchmarks</text>
      <text x={420} y={322} fontSize={12} fill={C.slate}>use hundreds of actives and thousands of property-matched decoys.</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 10. 2D interaction schematic */
function Interaction2D() {
  const cx = 310, cy = 200;
  const items: { x: number; y: number; label: string; kind: "hb" | "hp" | "pi" | "salt" | "vdw"; note: string }[] = [
    { x: 90, y: 70, label: "Asp-a", kind: "hb", note: "H-bond 2.8 Å" },
    { x: 310, y: 36, label: "Ile-b", kind: "hp", note: "hydrophobic" },
    { x: 530, y: 70, label: "Phe-c", kind: "pi", note: "π–π stacking" },
    { x: 560, y: 220, label: "Lys-d", kind: "salt", note: "salt bridge" },
    { x: 440, y: 345, label: "Val-e", kind: "hp", note: "hydrophobic" },
    { x: 180, y: 345, label: "Gly-f", kind: "hb", note: "H-bond 3.0 Å" },
    { x: 60, y: 215, label: "Leu-g", kind: "vdw", note: "van der Waals" },
  ];
  const style = { hb: { c: C.green, d: "6 4" }, hp: { c: "#db2777", d: "2 4" }, pi: { c: C.amber, d: "10 3 2 3" }, salt: { c: "#7c3aed", d: "1 0" }, vdw: { c: C.mid, d: "1 0" } } as const;
  return (
    <svg viewBox="0 0 620 400" className="w-full h-auto" role="img">
      {items.map((it, i) => {
        const st = style[it.kind];
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={it.x} y2={it.y} stroke={st.c} strokeWidth={2.5} strokeDasharray={st.d} />
            <circle cx={it.x} cy={it.y} r={30} fill="#fff" stroke={st.c} strokeWidth={3} />
            <text x={it.x} y={it.y + 4} fontSize={13} fontWeight={700} textAnchor="middle" fill={C.slate}>{it.label}</text>
            <text x={(it.x + cx) / 2} y={(it.y + cy) / 2 - 6} fontSize={11} textAnchor="middle" fill={st.c}>{it.note}</text>
          </g>
        );
      })}
      <polygon points="310,150 355,175 355,225 310,250 265,225 265,175" fill="#e0e7ff" stroke={C.indigo} strokeWidth={4} />
      <text x={310} y={206} fontSize={14} fontWeight={700} textAnchor="middle" fill={C.indigo}>LIGAND</text>
      <g fontSize={11} fill={C.slate}>
        <rect x={430} y={365} width={185} height={30} fill="none" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ 12. MD plots (synthetic) */
function MdPlots() {
  const rnd = mulberry32(42);
  const n = 200;
  const rmsd: number[] = [];
  let v = 0;
  for (let i = 0; i < n; i++) {
    const target = 0.16 * (1 - Math.exp(-i / 25)) + 0.004 * i * 0.02;
    v = v * 0.7 + target * 0.3 + (rnd() - 0.5) * 0.012;
    rmsd.push(Math.max(0, i === 0 ? 0.001 : v + (target - v) * 0.2));
  }
  const nres = 129;
  const rmsf = Array.from({ length: nres }, (_, i) => {
    const term = Math.exp(-i / 4) + Math.exp(-(nres - 1 - i) / 4);
    const loop = i > 60 && i < 72 ? 0.07 : 0;
    return 0.06 + 0.12 * term + loop + (rnd() - 0.5) * 0.02;
  });
  const P = (data: number[], x0: number, w: number, y0: number, h: number, ymax: number) =>
    data.map((d, i) => `${x0 + (i / (data.length - 1)) * w},${y0 + h - (d / ymax) * h}`).join(" ");
  return (
    <svg viewBox="0 0 900 330" className="w-full h-auto" role="img">
      <g>
        <rect x={60} y={30} width={360} height={220} fill="#fff" stroke={C.slate} />
        <polyline fill="none" stroke={C.indigo} strokeWidth={2} points={P(rmsd, 60, 360, 30, 220, 0.3)} />
        <text x={240} y={20} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.slate}>Backbone RMSD vs time</text>
        <text x={240} y={290} textAnchor="middle" fontSize={12} fill={C.slate}>time (ns, 0–10)</text>
        <text x={18} y={140} fontSize={12} textAnchor="middle" fill={C.slate} transform="rotate(-90 18 140)">RMSD (nm)</text>
        {[0, 0.1, 0.2, 0.3].map((t) => <text key={t} x={52} y={250 - (t / 0.3) * 220 + 4} textAnchor="end" fontSize={11} fill={C.slate}>{t}</text>)}
        <text x={240} y={314} textAnchor="middle" fontSize={12} fill={C.rose}>plateau ⇒ no large drift; it does NOT prove correctness</text>
      </g>
      <g>
        <rect x={500} y={30} width={380} height={220} fill="#fff" stroke={C.slate} />
        <polyline fill="none" stroke={C.teal} strokeWidth={2} points={P(rmsf, 500, 380, 30, 220, 0.4)} />
        <text x={690} y={20} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.slate}>RMSF per residue</text>
        <text x={690} y={290} textAnchor="middle" fontSize={12} fill={C.slate}>residue number (1–129)</text>
        <text x={470} y={140} fontSize={12} textAnchor="middle" fill={C.slate} transform="rotate(-90 470 140)">RMSF (nm)</text>
        {[0, 0.1, 0.2, 0.3, 0.4].map((t) => <text key={t} x={492} y={250 - (t / 0.4) * 220 + 4} textAnchor="end" fontSize={11} fill={C.slate}>{t}</text>)}
        <text x={690} y={314} textAnchor="middle" fontSize={12} fill={C.rose}>termini and loops fluctuate most</text>
      </g>
      <text x={450} y={12} textAnchor="middle" fontSize={11} fill={C.amber}>SYNTHETIC ILLUSTRATION (seeded random generator, not a real trajectory)</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 13. Lennard-Jones */
function LJCurve() {
  const W = 700, H = 340, L = 70, T = 20, B = 50, R = 20;
  const x0 = 0.9, x1 = 2.5, y0 = -1.3, y1 = 2;
  const X = (r: number) => L + ((r - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v: number) => T + ((y1 - v) / (y1 - y0)) * (H - T - B);
  const pts: string[] = [];
  for (let r = 0.93; r <= 2.5; r += 0.01) {
    const v = 4 * (Math.pow(1 / r, 12) - Math.pow(1 / r, 6));
    if (v <= y1) pts.push(`${X(r)},${Y(v)}`);
  }
  const rmin = Math.pow(2, 1 / 6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img">
      <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="#fff" stroke={C.slate} />
      <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke={C.mid} />
      <polyline fill="none" stroke={C.indigo} strokeWidth={3} points={pts.join(" ")} />
      <circle cx={X(rmin)} cy={Y(-1)} r={6} fill={C.rose} />
      <text x={X(rmin) + 12} y={Y(-1) + 4} fontSize={13} fill={C.rose}>minimum: r = 2^(1/6)σ ≈ 1.122σ, V = −ε</text>
      <line x1={X(1)} x2={X(1)} y1={Y(0)} y2={Y(0) + 10} stroke={C.slate} />
      <text x={X(1)} y={Y(0) - 8} fontSize={12} textAnchor="middle" fill={C.slate}>V = 0 at r = σ</text>
      <text x={X(0.98)} y={Y(1.7)} fontSize={13} fill={C.slate}>repulsion ∝ r⁻¹²</text>
      <text x={X(1.8)} y={Y(-0.5)} fontSize={13} fill={C.slate}>attraction ∝ −r⁻⁶</text>
      {[1, 1.5, 2, 2.5].map((t) => <text key={t} x={X(t)} y={H - B + 18} textAnchor="middle" fontSize={12} fill={C.slate}>{t}</text>)}
      {[-1, 0, 1, 2].map((t) => <text key={t} x={L - 8} y={Y(t) + 4} textAnchor="end" fontSize={12} fill={C.slate}>{t}</text>)}
      <text x={(L + W - R) / 2} y={H - 10} textAnchor="middle" fontSize={13} fill={C.slate}>r / σ (distance in units of σ)</text>
      <text x={18} y={(T + H - B) / 2} textAnchor="middle" fontSize={13} fill={C.slate} transform={`rotate(-90 18 ${(T + H - B) / 2})`}>V / ε</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ registry */
export type FigureDef = { title: string; caption: string; alt: string; source: string; render: () => ReactElement };

export const FIGURES: Record<string, FigureDef> = {
  "central-dogma": {
    title: "The central dogma of molecular biology",
    caption: "Solid arrows show the general flows of sequence information (replication, transcription, translation). Dashed arrows show special transfers: reverse transcription and RNA-to-RNA replication. Crick's original statement concerned the impossibility of transfer from protein back to sequence [@crick1970].",
    alt: "Three boxes labelled DNA, RNA and Protein joined by arrows labelled transcription and translation, with loops for replication, reverse transcription and RNA replication.",
    source: "Original conceptual illustration by the author team, drawn as SVG.",
    render: () => <CentralDogma />,
  },
  "bh-fdr": {
    title: "Benjamini–Hochberg step-up procedure on ten p-values",
    caption: "Sorted p-values (points) are compared with the line (i/m)·q. BH rejects all hypotheses up to the largest rank k whose p-value lies on or below the line, here k = 3. Unadjusted testing at 0.05 would call six results significant; Bonferroni would call one.",
    alt: "Scatter plot of ten sorted p-values against rank with a rising diagonal BH threshold line, a horizontal Bonferroni line at 0.005 and a horizontal line at 0.05.",
    source: "Computed in code from the ten p-values listed in the worked example (teaching data, not experimental).",
    render: () => <BHFigure />,
  },
  "nw-matrix": {
    title: "Needleman–Wunsch dynamic-programming matrix",
    caption: "Global alignment of GATTACA (rows) and GCATGCG (columns) with match +1, mismatch −1, gap −1. Each cell stores the best score of any alignment of the two prefixes. The yellow cells are the traceback path from the bottom-right to the top-left cell; the resulting alignment is printed beneath the matrix [@needleman1970].",
    alt: "An 8 by 8 grid of integers with a highlighted diagonal-ish traceback path and the resulting gapped alignment printed beneath.",
    source: "Computed in code by the Needleman–Wunsch recurrence; sequences are the classic teaching pair.",
    render: () => <NWFigure />,
  },
  rama: {
    title: "Ramachandran plot (schematic)",
    caption: "Backbone torsion angles φ and ψ of each residue are plotted; sterics confine most non-glycine residues to the β-sheet, right-handed α-helix and left-handed regions [@ramachandran1963]. Ellipse positions are approximate and drawn for orientation only. For real validation use contours derived from high-quality structures, such as those in MolProbity [@williams2018].",
    alt: "Square plot of phi versus psi from minus 180 to 180 degrees with shaded ellipses for beta-sheet, right-handed alpha helix, left-handed alpha and polyproline II regions and one red outlier point.",
    source: "Conceptual illustration, not derived from data. Replace with a MolProbity plot of your own structure in practice.",
    render: () => <Ramachandran />,
  },
  "docking-taxonomy": {
    title: "Four ways to classify molecular docking",
    caption: "A docking study is described by choices along four independent axes: what is docked to what (A), how much movement is permitted (B), how the search region is chosen (C), and whether a specialised physical situation must be modelled (D). The chapters of Volume XI follow this map.",
    alt: "Tree diagram with Molecular docking at the top and four columns listing categories by molecular system, flexibility, binding-site strategy and specialised approaches.",
    source: "Original conceptual illustration.",
    render: () => <DockingTaxonomy />,
  },
  "docking-workflow": {
    title: "The twelve-stage docking workflow",
    caption: "Every docking study in this volume follows these stages. Stages 3, 9 and 11 are the quality gates most often skipped by beginners; skipping them is the largest source of unreliable published docking results.",
    alt: "Snake-shaped flowchart of twelve numbered boxes from define question through select target, assess quality, prepare receptor and ligand, define box, run, inspect, validate, analyse, judge reliability and document.",
    source: "Original conceptual illustration.",
    render: () => (
      <Flow id="dw" color={C.indigo} cols={4} steps={["Define the scientific question", "Select target and structure", "Assess structure quality", "Prepare the receptor", "Prepare the ligand(s)", "Define the search box", "Run docking", "Inspect poses", "Validate (redock, decoys)", "Analyse interactions", "Judge reliability", "Document and archive"]} />
    ),
  },
  "search-box": {
    title: "Choosing the search box",
    caption: "Schematic cross-section of a pocket (grey) holding a ligand (blue). Left: a box smaller than the ligand prevents the correct pose. Centre: a box covering the pocket with a margin of several ångströms is the usual starting point. Right: an oversized box wastes search effort and, at fixed exhaustiveness, lowers the chance that the search reaches the best pose.",
    alt: "Three panels showing the same pocket and ligand with a dashed box that is too small, appropriately sized, and too large.",
    source: "Original conceptual illustration, not to scale.",
    render: () => <SearchBox />,
  },
  rmsd: {
    title: "What pose RMSD measures",
    caption: "RMSD compares the coordinates of corresponding ligand atoms in the docked pose and the experimental pose within the same receptor reference frame; it is not computed after re-superposing the ligands, because that would hide placement errors [@kabsch1976].",
    alt: "Two overlaid six-atom rings, one solid green and one dashed red, joined by short lines between corresponding atoms, with the RMSD formula to the right.",
    source: "Conceptual toy example computed in code (schematic units).",
    render: () => <RmsdConcept />,
  },
  roc: {
    title: "ROC curve and enrichment factor from a ranked list",
    caption: "Left: ROC curve for a 20-compound ranked list containing four known actives at ranks 1, 3, 6 and 12. Right: the ranked list and the early-enrichment calculation. AUC summarises overall ranking; EF reports performance in the early part of the list, which matters because only top-ranked compounds are tested experimentally [@truchon2007].",
    alt: "Stepwise ROC curve above the diagonal with AUC 0.8125, and a grid of twenty ranked boxes with four green active compounds and an EF of 2.5 at the top 20 percent.",
    source: "Computed in code from the teaching data stated in the text (not experimental).",
    render: () => <RocFigure />,
  },
  interaction2d: {
    title: "Anatomy of a 2D protein–ligand interaction diagram (schematic)",
    caption: "Circles are residues within contact distance of the ligand; line style encodes interaction type. Residue names here are generic placeholders. Tools such as PLIP [@adasme2021] and LigPlot+ [@laskowski2011] generate real diagrams from coordinates.",
    alt: "A central blue hexagon labelled ligand surrounded by seven residue circles joined by lines of different styles labelled hydrogen bond, hydrophobic, pi-pi stacking, salt bridge and van der Waals.",
    source: "Conceptual illustration with placeholder residue labels.",
    render: () => <Interaction2D />,
  },
  "md-pipeline": {
    title: "A standard GROMACS protein-in-water pipeline",
    caption: "Each stage prepares the system for the next one. Energy minimisation removes bad contacts; NVT brings temperature to target; NPT brings pressure and density to target; only then is production data collected.",
    alt: "Two-row flowchart of ten numbered stages from cleaning the PDB file to trajectory analysis.",
    source: "Original conceptual illustration following the structure of Lemkul's lysozyme tutorial [@lemkul2019].",
    render: () => (
      <Flow id="mdp" color={C.teal} cols={5} steps={["Clean the PDB file", "pdb2gmx: topology", "editconf: define box", "solvate: add water", "genion: add ions", "Energy minimisation", "NVT equilibration", "NPT equilibration", "Production MD", "Trajectory analysis"]} />
    ),
  },
  "md-plots": {
    title: "What typical RMSD and RMSF plots look like (synthetic illustration)",
    caption: "Left: a backbone RMSD that rises during relaxation and then fluctuates around a plateau. Right: per-residue RMSF with higher values at chain termini and in a flexible loop. These curves were generated by seeded pseudo-random code to show the expected shape and are not data from a real simulation.",
    alt: "Two line plots: RMSD rising then levelling, and RMSF per residue with peaks at both ends and a mid-chain loop.",
    source: "Synthetic data generated in code (mulberry32 seed 42).",
    render: () => <MdPlots />,
  },
  "lj-curve": {
    title: "The Lennard-Jones 12-6 potential",
    caption: "V(r) = 4ε[(σ/r)¹² − (σ/r)⁶]. The r⁻¹² term models Pauli repulsion at short range; the r⁻⁶ term models dispersion attraction. The well depth is ε and the minimum lies at 2^(1/6)σ.",
    alt: "A curve that is steeply positive at short distance, crosses zero at sigma, reaches a minimum of minus epsilon at about 1.12 sigma and approaches zero from below.",
    source: "Computed from the analytical formula.",
    render: () => <LJCurve />,
  },
};

/* ------------------------------------------------------------------ prerequisite map (used on /architecture) */
export function PrereqMap() {
  const tier: Record<number, number> = {};
  const get = (n: number): number => {
    if (tier[n] !== undefined) return tier[n];
    const v = VOLUMES.find((x) => x.no === n)!;
    tier[n] = v.prereq.length ? 1 + Math.max(...v.prereq.map(get)) : 0;
    return tier[n];
  };
  VOLUMES.forEach((v) => get(v.no));
  const maxT = Math.max(...Object.values(tier));
  const byTier: Record<number, number[]> = {};
  VOLUMES.forEach((v) => (byTier[tier[v.no]] ??= []).push(v.no));
  const colW = 150, rowH = 62, bw = 120, bh = 40;
  const maxRows = Math.max(...Object.values(byTier).map((a) => a.length));
  const W = (maxT + 1) * colW + 20, H = maxRows * rowH + 20;
  const P = (n: number) => {
    const t = tier[n], idx = byTier[t].indexOf(n);
    return { x: 10 + t * colW, y: 10 + idx * rowH };
  };
  const colors = [C.indigo, C.teal, C.amber, C.rose, C.green, C.slate, "#7c3aed"];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Prerequisite map between the twenty volumes">
      <Defs id="pm" color="#94a3b8" />
      {VOLUMES.flatMap((v) =>
        v.prereq.map((p) => {
          const a = P(p), b = P(v.no);
          return <line key={`${p}-${v.no}`} x1={a.x + bw} y1={a.y + bh / 2} x2={b.x} y2={b.y + bh / 2} stroke="#94a3b8" strokeWidth={1.2} markerEnd="url(#pm)" />;
        }),
      )}
      {VOLUMES.map((v) => {
        const p = P(v.no);
        return (
          <a key={v.no} href={`/volumes/${v.no}`}>
            <rect x={p.x} y={p.y} width={bw} height={bh} rx={8} fill={colors[tier[v.no] % colors.length]} />
            <text x={p.x + bw / 2} y={p.y + 17} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">Vol {v.roman}</text>
            <text x={p.x + bw / 2} y={p.y + 31} textAnchor="middle" fontSize={9} fill="#fff">{wrap(v.title, 24)[0]}…</text>
          </a>
        );
      })}
    </svg>
  );
}
