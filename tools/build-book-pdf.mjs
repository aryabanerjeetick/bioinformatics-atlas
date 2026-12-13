import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pdfDirectory = path.join(root, "downloads");
const pdfPath = path.join(pdfDirectory, "BioInformatics-Atlas-Complete.pdf");
const edgeCandidates = [
  process.env["PROGRAMFILES(X86)"] && path.join(process.env["PROGRAMFILES(X86)"], "Microsoft", "Edge", "Application", "msedge.exe"),
  process.env.ProgramFiles && path.join(process.env.ProgramFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
  process.env.ProgramFiles && path.join(process.env.ProgramFiles, "Google", "Chrome", "Application", "chrome.exe"),
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].filter(Boolean);
const browser = edgeCandidates.find((candidate) => existsSync(candidate));

if (!browser) {
  throw new Error("Microsoft Edge or Google Chrome is required to rebuild the PDF. Open #/print-book in another browser and use Print → Save as PDF instead.");
}

mkdirSync(pdfDirectory, { recursive: true });
const profilePath = mkdtempSync(path.join(os.tmpdir(), "atlas-pdf-profile-"));
const pageUrl = `${pathToFileURL(path.join(root, "index.html")).href}#/print-book`;

try {
  execFileSync(browser, [
    "--headless=new",
    "--disable-gpu",
    "--disable-extensions",
    "--no-first-run",
    "--no-default-browser-check",
    "--no-pdf-header-footer",
    `--user-data-dir=${profilePath}`,
    "--virtual-time-budget=30000",
    `--print-to-pdf=${pdfPath}`,
    pageUrl,
  ], { stdio: "inherit", timeout: 600000, windowsHide: true });
} finally {
  const safeProfile = path.resolve(profilePath);
  const safeTempRoot = `${path.resolve(os.tmpdir())}${path.sep}`;
  if (!safeProfile.startsWith(safeTempRoot) || !path.basename(safeProfile).startsWith("atlas-pdf-profile-")) {
    throw new Error("Refusing to remove an unexpected browser profile path.");
  }
  rmSync(safeProfile, { recursive: true, force: true });
}

const result = statSync(pdfPath);
if (result.size < 100_000) throw new Error(`PDF output looks incomplete (${result.size} bytes).`);
console.log(`Created ${path.relative(root, pdfPath)} (${(result.size / (1024 * 1024)).toFixed(1)} MB).`);
