import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");
const lessons = [
  [1, "Computational drug-discovery pipeline", ["Validate disease target", "Find + confirm chemical hits", "Optimize balanced lead", "Assess ADME + safety", "Translate to candidate"], [["Target", "Causality", "Tractability", "Safety"], ["Hit / lead", "Assay evidence", "SAR", "Selectivity"], ["Candidate", "Exposure", "Toxicology", "Manufacturing"]]],
  [2, "Target identification + validation", ["Integrate human evidence", "Form mechanism hypothesis", "Perturb relevant models", "Measure target engagement", "Assess tractability + safety"], [["Evidence", "Genetics", "Expression", "Pathway"], ["Validation", "Knockout / knockdown", "Rescue", "Chemical probe"], ["Decision", "Direction", "Tissue", "Therapeutic window"]]],
  [3, "Druggability and binding sites", ["Assess modality", "Find + rank pockets", "Compare conformations", "Check ligand evidence", "Validate selectivity + access"], [["Target", "Class", "Localization", "Assay"], ["Pocket", "Shape", "Chemistry", "Dynamics"], ["Evidence", "Fragment hit", "Known ligands", "Safety"]]],
  [4, "Structure-based drug design", ["Select quality structure", "Map ligand contacts", "Define design hypothesis", "Rank analogues", "Synthesize + measure"], [["Structure", "Assembly", "Local quality", "Water / cofactor"], ["Design", "Pocket fill", "H-bond", "Desolvation"], ["Validation", "Binding", "Function", "Selectivity"]]],
  [5, "Ligand-based drug design", ["Curate assay-matched ligands", "Build similarity / QSAR model", "Split by scaffold", "Rank novel chemistry", "Test prospectively"], [["Data", "Structure", "Assay", "Units"], ["Method", "Similarity", "Pharmacophore", "QSAR"], ["Validation", "Scaffold split", "Domain", "Prospective test"]]],
  [6, "High-throughput virtual screening", ["Standardize library", "Run fast cascade", "Refine top compounds", "Cluster + counter-screen", "Test diverse subset"], [["Input", "Library source", "Stereochemistry", "Property filters"], ["Screen", "Fingerprint", "Docking", "Rescoring"], ["Output", "Enrichment", "Scaffold diversity", "Assay hit rate"]]],
  [7, "Fragment-based discovery", ["Select fragment library", "Screen biophysically", "Confirm weak hits", "Use structure to grow / link", "Optimize full profile"], [["Fragment", "Small", "Weak affinity", "Efficient contacts"], ["Screen", "X-ray", "NMR", "SPR / thermal shift"], ["Design", "Grow", "Link", "Merge"]]],
  [8, "De novo and generative design", ["Define constraints", "Generate molecules", "Validate chemical graphs", "Assess novelty + synthesis", "Run prospective assays"], [["Model", "Autoregressive", "Graph", "Diffusion"], ["Objective", "Potency proxy", "Properties", "Multi-objective trade-off"], ["Validation", "Novelty", "Synthesizability", "Experiment"]]],
  [9, "Hit-to-lead + polypharmacology", ["Assemble SAR + ADME", "Design matched analogues", "Measure target panels", "Relate potency to exposure", "Choose balanced lead"], [["Potency", "Biochemical", "Cellular", "Assay context"], ["Selectivity", "Target family", "Off-targets", "Free exposure"], ["Polypharmacology", "Intentional targets", "Pathway effect", "Safety"]]],
  [10, "Resistance prediction", ["Define resistance mechanism", "Analyze sequence + structure", "Model evolution / pathways", "Test mutant phenotypes", "Monitor longitudinally"], [["Mechanism", "Target mutation", "Efflux / uptake", "Bypass"], ["Prediction", "Structure", "Genomics", "Evolution"], ["Validation", "Isogenic model", "Drug response", "Population context"]]],
  [11, "Repurposing + combinations", ["Define indication hypothesis", "Nominate existing drugs", "Check exposure + safety", "Run dose matrix", "Validate target + phenotype"], [["Repurpose", "Known drug", "New indication", "Evidence"], ["Combination", "Dose matrix", "Bliss / Loewe", "Antagonism"], ["Translation", "Tissue exposure", "Interaction", "Safety"]]],
  [12, "Free-energy lead optimization", ["Choose related ligand pair", "Map shared atoms", "Build solvent + complex legs", "Check sampling + cycles", "Compare prospective assays"], [["RBFE", "Ligand A→B", "Complex leg", "Solvent leg"], ["Diagnostics", "Lambda overlap", "Replica", "Cycle closure"], ["Decision", "ΔΔG", "Uncertainty", "Prospective test"]]],
  [13, "Experimental validation + translation", ["Confirm binding", "Establish target engagement", "Test cellular phenotype", "Measure exposure + safety", "Document evidence gate"], [["Molecular", "Binding", "Kinetics", "Orthogonal assay"], ["Cellular", "Engagement", "Biomarker", "Rescue"], ["Translation", "PK", "Safety", "Development"]]],
  [14, "Drug-repurposing capstone", ["Define disease mechanism", "Gather multi-source evidence", "Rank transparent candidates", "Test exposure + target", "Report bounded conclusion"], [["Disease", "Tissue", "Phenotype", "Mechanism"], ["Candidate", "Target evidence", "Chemical data", "Clinical exposure"], ["Conclusion", "Hypothesis", "Experiment", "Not clinical advice"]]],
];
const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v13-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: decision workflow`, caption: `A topic-specific path through ${title.toLowerCase()}, connecting computational evidence to experiments.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original drug-discovery teaching diagram; schematic, not clinical or experimental data.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: evidence and trade-offs`, caption: `A comparison of evidence layers and trade-offs relevant to ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original drug-discovery teaching diagram; schematic, not clinical or experimental data.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);
for (const [n] of lessons) {
  const file = `content/v13-c${n}.md`, id = `v13-c${n}`;
  let md = read(file);
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}
const topics = [
  "Target validation; HTS/virtual/fragment hits; SAR; lead optimization; ADME; safety; candidate translation",
  "Human genetics; expression; causal evidence; target direction; perturbation/rescue; biological models; Open Targets",
  "Target tractability; pocket geometry; orthosteric/allosteric/cryptic sites; fragments; modality; selectivity and safety",
  "Structure quality; contacts; water; docking; analogue design; desolvation; assay validation",
  "Ligand curation; similarity; pharmacophores; QSAR; scaffold splits; uncertainty; prospective design",
  "Library preparation; hierarchical HTVS; receptor/ligand states; enrichment; clustering; hit rate; reproducibility",
  "Fragment size/efficiency; crystallography/NMR/SPR; orthogonal confirmation; growing/linking/merging; medicinal chemistry",
  "Autoregressive/graph/diffusion generation; objective design; chemical validity; novelty; synthesis; prospective testing",
  "Matched SAR; target panels; selectivity; free exposure; off-target prediction; intentional polypharmacology; safety",
  "Target mutation; efflux; bypass; sequence/structure/evolution; resistance phenotype; longitudinal monitoring",
  "Repurposing evidence; target-disease signatures; exposure; dose-matrix combinations; synergy null models; translation",
  "RBFE thermodynamic cycle; atom mapping; lambda windows; network cycles; uncertainty; OpenFE; prospective validation",
  "Binding; target engagement; orthogonal assays; genetic rescue; PK; tissue exposure; safety and translation",
  "Repurposing capstone; disease mechanism; target evidence; chemical data; exposure; experimental validation; claim boundaries",
];
const meta = lessons.map(([n, title], i) => `  "v13-c${n}": { status: "covered_theoretically", practical: false, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(topics[i])}, gaps: ${JSON.stringify(`Workflow and candidate examples are instructional and were not executed on a real drug-discovery dataset; add a prospective benchmark or assay-linked practical and independent expert review for ${title.toLowerCase()}.`)} },`).join("\n");
let written = read("src/data/written.ts");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);
let template = read("src/data/template.ts");
template = template.replace("383 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures, 24 Volume X chemoinformatics figures, 28 Volume XI docking figures and 38 Volume XII molecular-dynamics figures).", "411 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures, 24 Volume X chemoinformatics figures, 28 Volume XI docking figures, 38 Volume XII molecular-dynamics figures and 28 Volume XIII drug-discovery figures).");
template = template.replace("191 chapters drafted in full, including complete Volumes I–XII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery; Molecular Docking; Molecular Dynamics) and nine additional manuscripts. Other outlined volumes are still being developed.", "205 chapters drafted in full, including complete Volumes I–XIII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery; Molecular Docking; Molecular Dynamics; Advanced Computational Drug Discovery) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–XII command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural, chemoinformatics, docking and most molecular-dynamics examples are instructional and have not been executed here;", "Volume III–XIII command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural, chemoinformatics, docking, molecular-dynamics and drug-discovery examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume XIII diagrams and documented ${lessons.length} chapters.`);
