import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDirectory = path.join(root, "content");
const files = readdirSync(contentDirectory).filter((name) => /^v\d+-c\d+\.md$/.test(name));
const newlineFor = (value) => value.includes("\r\n") ? "\r\n" : "\n";
let inserted = 0;
const missingObjectives = [];

for (const name of files) {
  const slug = name.replace(/\.md$/, "");
  const token = `{{fig:${slug}-study-map}}`;
  const filePath = path.join(contentDirectory, name);
  const source = readFileSync(filePath, "utf8");
  if (source.includes(token)) continue;
  const objectives = /^## Learning objectives\s*$/m.exec(source);
  if (!objectives) {
    missingObjectives.push(slug);
    continue;
  }
  const tailStart = objectives.index + objectives[0].length;
  const tail = source.slice(tailStart);
  const nextSection = /\r?\n##\s+/.exec(tail);
  const insertAt = nextSection ? tailStart + nextSection.index : source.length;
  const newline = newlineFor(source);
  const updated = `${source.slice(0, insertAt)}${newline}${newline}${token}${newline}${source.slice(insertAt)}`;
  writeFileSync(filePath, updated, "utf8");
  inserted++;
}

console.log(`Inserted ${inserted} chapter maps into ${files.length} lessons.`);
if (missingObjectives.length) {
  console.error(`Missing Learning objectives heading in: ${missingObjectives.join(", ")}`);
  process.exitCode = 1;
}
