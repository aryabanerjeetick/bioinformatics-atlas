import { NextResponse } from "next/server";
import { VOLUMES, findChapter } from "@/data/volumes";
import { CiteCollector, readContent, segments } from "@/lib/content";
import { FIGURES } from "@/components/figures";
import { SHOTS } from "@/data/shots";
import { SOURCE_MAP, vancouver } from "@/data/sources";

export const dynamic = "force-dynamic";

/** GET /api/export?slug=v11-c5 → chapter as Markdown (convertible to DOCX/PDF with pandoc).
 *  GET /api/export → master table of contents as Markdown. */
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) {
    const out = ["# BioInformatics Atlas — master table of contents", ""];
    for (const v of VOLUMES) {
      out.push(`## Volume ${v.roman} — ${v.title}`, "");
      for (const c of v.chapters) out.push(`${c.no}. ${c.title} (level ${c.level})`);
      out.push("");
    }
    return new NextResponse(out.join("\n"), { headers: { "content-type": "text/markdown; charset=utf-8", "content-disposition": 'attachment; filename="atlas-toc.md"' } });
  }
  const hit = findChapter(slug);
  const md = readContent(slug);
  if (!hit || !md) return NextResponse.json({ error: "chapter not written or not found" }, { status: 404 });

  const cites = new CiteCollector();
  let f = 0;
  const body = segments(md)
    .map((s) => {
      if (s.type === "md") return cites.fmt(s.text);
      if (s.type === "fig") {
        const fig = FIGURES[s.id];
        f += 1;
        return fig
          ? `**Figure ${hit.volume.no}.${hit.chapter.no}.${f}. ${fig.title}.** ${cites.fmt(fig.caption)} *(Source: ${cites.fmt(fig.source)} The vector figure is available in the web edition; alt text: ${fig.alt})*`
          : "";
      }
      const sh = SHOTS[s.id];
      return sh ? `> **Screenshot capture specification (not a real screenshot): ${sh.title}.** Software: ${sh.software}. Steps: ${sh.steps.join(" | ")}. Callouts: ${sh.callouts.join(" | ")}. Success: ${sh.success}` : "";
    })
    .join("\n");
  const refs = cites.order.map((k, i) => `${i + 1}. ${SOURCE_MAP[k] ? vancouver(SOURCE_MAP[k]) : `Unregistered source ${k}`}`).join("\n");
  const doc = `# ${hit.volume.roman}.${hit.chapter.no} ${hit.chapter.title}\n\n${body}\n\n## References\n\n${refs}\n`;
  return new NextResponse(doc, { headers: { "content-type": "text/markdown; charset=utf-8", "content-disposition": `attachment; filename="${slug}.md"` } });
}
