import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "content");

export function readContent(slug: string): string | null {
  if (!/^v\d+-c\d+$/.test(slug)) return null;
  const f = path.join(DIR, `${slug}.md`);
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
}

export function writtenSlugs(): string[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => /^v\d+-c\d+\.md$/.test(f))
    .map((f) => f.replace(/\.md$/, ""));
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function headings(md: string): { text: string; id: string }[] {
  return md
    .split("\n")
    .filter((l) => /^## /.test(l))
    .map((l) => l.replace(/^## /, "").trim())
    .map((text) => ({ text, id: slugify(text) }));
}

export function wordCount(md: string): number {
  return md.split(/\s+/).filter(Boolean).length;
}

/** Collects citations in order of first appearance and rewrites [@a; @b] to [1, 2]. */
export class CiteCollector {
  order: string[] = [];
  fmt(text: string): string {
    return text.replace(/\[@([a-z0-9]+(?:\s*;\s*@[a-z0-9]+)*)\]/g, (_m, inner: string) => {
      const keys = inner.split(";").map((k) => k.replace("@", "").trim());
      const nums = keys.map((k) => {
        let i = this.order.indexOf(k);
        if (i < 0) {
          this.order.push(k);
          i = this.order.length - 1;
        }
        return i + 1;
      });
      return `[${nums.join(", ")}]`;
    });
  }
}

export type Segment = { type: "md"; text: string } | { type: "fig" | "shot"; id: string };

export function segments(md: string): Segment[] {
  const out: Segment[] = [];
  let buf: string[] = [];
  const flush = () => {
    if (buf.length) out.push({ type: "md", text: buf.join("\n") });
    buf = [];
  };
  let inFence = false;
  for (const line of md.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    const m = !inFence && line.match(/^\{\{(fig|shot):([\w-]+)\}\}\s*$/);
    if (m) {
      flush();
      out.push({ type: m[1] as "fig" | "shot", id: m[2] });
    } else buf.push(line);
  }
  flush();
  return out;
}
