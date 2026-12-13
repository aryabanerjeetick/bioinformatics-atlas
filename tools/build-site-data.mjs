import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => readFileSync(path.join(root, relative), "utf8");

function evaluateModule(relative, replacements, returnedNames) {
  let source = read(relative);
  for (const [pattern, replacement] of replacements) {
    source = source.replace(pattern, replacement);
  }
  return new Function(`${source}\nreturn { ${returnedNames.join(", ")} };`)();
}

const volumes = evaluateModule("src/data/volumes.ts", [
  [/export type Chapter = \{[\s\S]*?\};\s*/, ""],
  [/export type Volume = \{[\s\S]*?\};\s*/, ""],
  [/export const LEVELS: \{ n: number; name: string; desc: string \}\[\] =/, "const LEVELS ="],
  [/type Raw = \[string, number\];/, ""],
  [/function vol\(no: number, roman: string, title: string, tagline: string, scope: string\[\], prereq: number\[\], chs: Raw\[\]\): Volume \{/, "function vol(no, roman, title, tagline, scope, prereq, chs) {"],
  [/export const VOLUMES: Volume\[\] =/, "const VOLUMES ="],
  [/export const PROPOSED_EXTRA_VOLUMES =/, "const PROPOSED_EXTRA_VOLUMES ="],
  [/export const TOTAL_CHAPTERS =/, "const TOTAL_CHAPTERS ="],
  [/export function findChapter\(slug: string\) \{/, "function findChapter(slug) {"],
], ["LEVELS", "VOLUMES", "PROPOSED_EXTRA_VOLUMES", "TOTAL_CHAPTERS"]);

const directory = evaluateModule("src/data/directory.ts", [
  [/export type Entry = \{[\s\S]*?\};\s*/, ""],
  [/export const DIRECTORY: Entry\[\] =/, "const DIRECTORY ="],
], ["DIRECTORY"]);

const glossary = evaluateModule("src/data/glossary.ts", [
  [/export const GLOSSARY: \{ term: string; abbr\?: string; def: string \}\[\] =/, "const GLOSSARY ="],
], ["GLOSSARY"]);

const written = evaluateModule("src/data/written.ts", [
  [/export type WrittenMeta = \{[\s\S]*?\};\s*/, ""],
  [/export const WRITTEN: Record<string, WrittenMeta> =/, "const WRITTEN ="],
], ["WRITTEN"]);

const template = evaluateModule("src/data/template.ts", [
  [/export const CHAPTER_TEMPLATE =/, "const CHAPTER_TEMPLATE ="],
  [/export const VISUAL_PLAN: \{ cat: string; items: string; status: string \}\[\] =/, "const VISUAL_PLAN ="],
  [/export const PHASES: \{ n: number; name: string; status: string \}\[\] =/, "const PHASES ="],
  [/export const BOUNDARIES =/, "const BOUNDARIES ="],
], ["CHAPTER_TEMPLATE", "VISUAL_PLAN", "PHASES", "BOUNDARIES"]);

const shots = evaluateModule("src/data/shots.ts", [
  [/export type Shot = \{[\s\S]*?\};\s*/, ""],
  [/export const SHOTS: Record<string, Shot> =/, "const SHOTS ="],
], ["SHOTS"]);

const sources = evaluateModule("src/data/sources.ts", [
  [/export type Source = \{[\s\S]*?\};\s*/, ""],
  [/const s = \([\s\S]*?\): Source => \(\{ id, authors, title, journal, year, vol, pages, doi, kind, verified: true \}\);/, 'const s = (id, authors, title, journal, year, vol, pages, doi, kind = "primary") => ({ id, authors, title, journal, year, vol, pages, doi, kind, verified: true });'],
  [/export const SOURCES: Source\[\] =/, "const SOURCES ="],
  [/export const SOURCE_MAP: Record<string, Source> =/, "const SOURCE_MAP ="],
  [/export function vancouver\(x: Source\): string \{/, "function vancouver(x) {"],
  [/export const RESEARCH_CUTOFF =/, "const RESEARCH_CUTOFF ="],
  [/export const SOFTWARE_VERSIONS: \{ name: string; version: string; checked: string; note: string \}\[\] =/, "const SOFTWARE_VERSIONS ="],
], ["SOURCES", "RESEARCH_CUTOFF", "SOFTWARE_VERSIONS"]);

function figureMetadata(source) {
  const start = source.indexOf("export const FIGURES");
  const end = source.indexOf("/* ------------------------------------------------------------------ prerequisite map", start);
  const body = source.slice(start, end);
  const keys = [...body.matchAll(/^\s*(?:"([\w-]+)"|([\w-]+)):\s*\{/gm)];
  return keys.map((hit, index) => {
    const key = hit[1] ?? hit[2];
    const entryStart = hit.index + hit[0].length;
    const entryEnd = keys[index + 1]?.index ?? body.indexOf("\n};", entryStart);
    const entry = body.slice(entryStart, entryEnd);
    const fields = {};
    for (const field of ["title", "caption", "alt", "source"]) {
      const match = entry.match(new RegExp(`(?:^|\\n)\\s*${field}:\\s*("(?:\\\\.|[^"\\\\])*")`));
      if (match) fields[field] = JSON.parse(match[1]);
    }
    return { id: key, ...fields };
  });
}

const figures = [
  ...figureMetadata(read("src/components/figures.tsx")),
  ...JSON.parse(read("src/data/lesson-figures.json")),
];
const content = Object.fromEntries(
  readdirSync(path.join(root, "content"))
    .filter((name) => /^v\d+-c\d+\.md$/.test(name))
    .sort()
    .map((name) => [name.replace(/\.md$/, ""), read(path.join("content", name))]),
);

const excludedMapHeadings = /^(?:learning objectives|why this topic matters|beginner-friendly(?:\b|$)|introduction$|summary$|key points$|take(?: the)? lesson forward$|glossary$|further reading$|complete references$|references$|practical exercises$|exercises(?:\b|$)|worked(?:\b|$)|lesson notes(?:\b|$)|study workflow notes$|workflow notes$|quality control(?:\b|$)|quality checks?(?:\b|$)|common errors?(?:\b|$)|common misunderstandings$|applications$|applications and limitations$|scope, stated plainly$)/i;
function chapterMapHeadings(markdown, fallbackTitle) {
  const headings = [...markdown.matchAll(/^##\s+(.+)$/gm)]
    .map((match) => match[1].replace(/\s+#+\s*$/, "").trim())
    .filter((heading) => !excludedMapHeadings.test(heading));
  let selected = headings;
  if (selected.length < 3) {
    const subheadings = [...markdown.matchAll(/^###\s+(.+)$/gm)]
      .map((match) => match[1].replace(/\s+#+\s*$/, "").trim())
      .filter((heading) => !excludedMapHeadings.test(heading));
    selected = [...new Set([...selected, ...subheadings])];
  }
  if (!selected.length) selected = [fallbackTitle];
  if (selected.length > 6) {
    const last = selected.length - 1;
    selected = Array.from({ length: 6 }, (_, index) => selected[Math.round(index * last / 5)]);
  }
  return selected;
}
const chapterTitles = new Map(volumes.VOLUMES.flatMap((volume) => volume.chapters.map((chapter) => [chapter.slug, chapter.title])));
figures.push(...Object.entries(content).map(([slug, markdown]) => {
  const title = chapterTitles.get(slug) ?? slug;
  const nodes = chapterMapHeadings(markdown, title);
  return {
    id: `${slug}-study-map`,
    title: `Lesson map: ${title}`,
    caption: "The numbered panels follow this lesson’s section order. Preview the route here, then use the headings and examples below to work through each idea.",
    alt: `Ordered visual map of the lesson sections: ${nodes.map((node, index) => `${index + 1}. ${node}`).join("; ")}.`,
    source: "Original lesson map generated from the chapter’s section headings.",
    template: "roadmap",
    nodes,
  };
}));

const data = {
  ...volumes,
  ...directory,
  ...glossary,
  ...written,
  ...template,
  ...shots,
  ...sources,
  figures,
  content,
};

const output = `/* Generated from the original textbook sources by tools/build-site-data.mjs. */\nwindow.BIOINFO_ATLAS = ${JSON.stringify(data)};\n`;
writeFileSync(path.join(root, "site-data.js"), output, "utf8");
console.log(`Bundled ${Object.keys(content).length} chapters, ${volumes.VOLUMES.length} volumes, ${sources.SOURCES.length} sources, ${figures.length} figures.`);
