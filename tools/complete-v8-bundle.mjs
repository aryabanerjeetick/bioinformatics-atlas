import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");
const lessons = [
  [1, "Mass spectrometry and LC-MS/MS", ["Prepare + separate peptides", "Ionize + measure MS1", "Select precursors", "Fragment + measure MS2", "Identify with controlled evidence"], [["Ion", "m/z", "Charge", "Mass"], ["Acquisition", "DDA", "DIA", "Targeted"], ["QC", "Resolution", "Mass accuracy", "Co-isolation"]]],
  [2, "Protein identification", ["Build FASTA + search space", "Generate theoretical spectra", "Score spectrum matches", "Control FDR", "Infer peptide + protein groups"], [["Search", "Enzyme", "Modifications", "Mass tolerance"], ["Statistics", "Target-decoy", "PSM FDR", "Protein FDR"], ["Inference", "Unique peptides", "Shared peptides", "Protein groups"]]],
  [3, "Protein quantification", ["Design biological replicates", "Acquire labelled / label-free", "Extract peptide signals", "Normalize + model", "Review peptide support"], [["Label-free", "Across runs", "Missingness", "DIA or DDA"], ["Isobaric", "Reporter ions", "Multiplex", "Ratio compression"], ["Model", "Sample is replicate", "Peptides nested", "FDR + uncertainty"]]],
  [4, "Phosphoproteomics and ubiquitinomics", ["Preserve dynamic state", "Enrich modified peptides", "Search + control FDR", "Localize modification site", "Normalize to parent protein"], [["Phospho", "Ser / Thr / Tyr", "IMAC / TiO2", "Localization"], ["Ubiquitin", "K-GG remnant", "Chain context", "Enrichment"], ["Interpret", "Occupancy", "Parent abundance", "Activity needs validation"]]],
  [5, "Metabolomics and lipidomics", ["Quench + extract", "Acquire LC-MS / NMR", "Detect features", "Identify with standards", "Model + pathway context"], [["Feature", "m/z", "Retention time", "Intensity"], ["Identity", "MS/MS", "Standard", "Confidence level"], ["Lipid", "Class", "Chain composition", "Isomer ambiguity"]]],
  [6, "Glycomics and fluxomics", ["Define structural / flux question", "Measure glycans or tracer", "Acquire spectra + time points", "Fit structure / flux model", "Assess identifiability"], [["Glycan", "Composition", "Branching", "Linkage"], ["Tracer", "Isotopologues", "Mass balance", "Time series"], ["Claim", "Structure confidence", "Flux interval", "Pool ≠ rate"]]],
  [7, "Pathway enrichment", ["Define hit list or ranking", "Map stable identifiers", "Choose background", "Test + adjust multiplicity", "Review member genes"], [["Over-representation", "Selected list", "Hypergeometric", "Universe matters"], ["Ranked test", "Full ranking", "Enrichment score", "Leading edge"], ["Interpretation", "Overlap", "Database release", "Not causal activation"]]],
  [8, "PPI networks and topology", ["Define node + edge type", "Retrieve sourced evidence", "Filter context", "Calculate topology", "Validate predicted links"], [["Edges", "Physical", "Genetic", "Co-expression"], ["Topology", "Degree", "Betweenness", "Clustering"], ["Bias", "Publication", "Threshold", "Context"]]],
  [9, "Systems biology models", ["Define system boundary", "Choose model form", "Specify rules + parameters", "Fit + inspect residuals", "Predict unseen condition"], [["ODE", "Continuous change", "Rates", "Time"], ["Boolean", "On / off", "Regulatory logic", "Qualitative"], ["Validation", "Identifiability", "Sensitivity", "Independent test"]]],
  [10, "Genome-scale metabolic modeling", ["Load + audit reconstruction", "Set exchange bounds", "Solve mass balance", "Run FVA / perturbations", "Validate experimentally"], [["Mass balance", "S matrix", "Flux vector", "S·v = 0"], ["Optimization", "Bounds", "Objective", "Alternate optima"], ["Assumptions", "Steady state", "Medium", "Growth proxy"]]],
  [11, "Multi-omics integration", ["Match biological units", "QC each modality", "Map IDs + missingness", "Choose integration target", "Validate held-out samples"], [["Early", "Join features", "Scale", "Dominance risk"], ["Intermediate", "Latent factors", "Shared signals", "Batch audit"], ["Late", "Combine effects", "Trace evidence", "Auditability"]]],
  [12, "Transcriptome–proteome capstone", ["Pair sample metadata", "Analyze RNA counts", "Identify + quantify proteins", "Map IDs + compare effects", "Validate cross-layer claims"], [["RNA", "Count model", "Annotation", "Time"], ["Protein", "Peptide evidence", "Missingness", "FDR"], ["Integration", "Concordant", "Discordant", "Not measured"]]],
];
const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v8-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: analysis workflow`, caption: `A stepwise route through ${title.toLowerCase()}, including measurement, quality review and interpretation.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a dataset result.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: evidence and assumptions`, caption: `Comparison of concepts and assumptions that shape ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a dataset result.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);
for (const [n] of lessons) {
  const file = `content/v8-c${n}.md`, id = `v8-c${n}`;
  let md = read(file);
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}
const topics = [
  "Electrospray; m/z and charge; precursor and fragment ions; b/y ions; LC; DDA/DIA/targeted acquisition; resolution; QC",
  "Database search; digestion; modifications; mass tolerance; target-decoy; PSM/peptide/protein FDR; protein groups",
  "Label-free versus isobaric quantification; match-between-runs; DIA; reporter-ion interference; peptide-to-protein summaries; normalization",
  "Phosphopeptide enrichment; site localization; K-GG remnant; ubiquitin chains; site-level FDR; parent-protein adjustment",
  "LC-MS/NMR; features and chemical identities; standards; pooled QC; missingness; lipid composition and isomers; pathway annotation",
  "Glycan composition versus structure; glycopeptides; isotope tracers; flux balance; identifiability; pool size versus flux",
  "ORA; hypergeometric test; ranked GSEA; background; IDs; leading edge; FDR; annotation bias",
  "PPI edge types; degree; betweenness; clustering; evidence sources; graph thresholds; database and publication bias",
  "ODE, Boolean, stochastic and constraint models; equations; fitting; identifiability; sensitivity; independent validation",
  "Stoichiometric matrix; S·v=0; reaction bounds; objective; FBA; FVA; media; gene deletion; model validation",
  "Early/intermediate/late integration; matched samples; modality scaling; missingness; latent factors; validation leakage",
  "Matched RNA and proteomics; count models; spectra FDR; gene-protein mapping; concordance; missingness; orthogonal validation",
];
const meta = lessons.map(([n, title], i) => `  "v8-c${n}": { status: "covered_theoretically", practical: false, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(topics[i])}, gaps: ${JSON.stringify(`Examples are instructional and were not executed on a study dataset in this revision; add a versioned data practical and independent expert review for ${title.toLowerCase()}.`)} },`).join("\n");
let written = read("src/data/written.ts");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);
let template = read("src/data/template.ts");
template = template.replace("239 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures and 28 Volume VII microbiome figures).", "263 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures and 24 Volume VIII proteomics/systems figures).");
template = template.replace("122 chapters drafted in full, including complete Volumes I–VII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics) and nine additional manuscripts. Other outlined volumes are still being developed.", "134 chapters drafted in full, including complete Volumes I–VIII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–VII command, database, sequence-analysis, genomics and microbiome examples are instructional and have not been executed here;", "Volume III–VIII command, database, sequence-analysis, genomics, microbiome, proteomics and systems-biology examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume VIII diagrams and documented ${lessons.length} chapters.`);
