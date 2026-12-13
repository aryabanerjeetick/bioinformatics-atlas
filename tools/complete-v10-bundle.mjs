import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");
const lessons = [
  [1, "Medicinal chemistry", ["Define target + assay", "Confirm compound identity", "Measure potency + selectivity", "Track ADME + safety", "Optimize balanced profile"], [["Binding", "Shape", "Charge", "Solvent"], ["Activity", "Kd / Ki", "IC50", "Assay context"], ["Developability", "Solubility", "Exposure", "Safety"]]],
  [2, "Molecular representations", ["Choose structure source", "Parse graph + stereo", "Generate coordinates if needed", "Export format", "Round-trip validate"], [["SMILES", "Connectivity", "Stereochemistry", "Line notation"], ["SMARTS", "Substructure query", "Pattern", "Not molecule record"], ["SDF / MOL2", "Atoms + bonds", "Coordinates", "Properties vary"]]],
  [3, "Fingerprints and descriptors", ["Standardize molecules", "Compute features", "Select metric", "Search or cluster", "Validate retrieval"], [["Descriptor", "Scalar feature", "Physchem", "Scale"], ["Fingerprint", "Structural bits", "Morgan / path", "Parameters"], ["Similarity", "Intersection", "Tanimoto", "Representation-dependent"]]],
  [4, "Drug-likeness with RDKit", ["Parse compound set", "Calculate descriptors", "Apply declared filters", "Inspect alerts + outliers", "Report property space"], [["Properties", "MW", "TPSA", "LogP"], ["Filters", "Lipinski", "Veber", "Heuristics"], ["Interpret", "QED", "PAINS alerts", "Not drug approval"]]],
  [5, "Chemical state and conformers", ["Confirm stereo + salt", "Enumerate tautomers", "Predict protonation", "Generate conformers", "Test state sensitivity"], [["Stereo", "Chiral center", "E/Z", "Fixed identity"], ["Protonation", "pH + pKa", "Charge", "Environment shift"], ["Conformer", "Rotatable bonds", "Ring state", "Ensemble"]]],
  [6, "Chemical libraries and scaffolds", ["Standardize structures", "Remove duplicates", "Calculate diversity", "Cluster by scaffold", "Select representative panel"], [["Library", "Identity", "Source", "Purity"], ["Diversity", "Fingerprints", "Scaffolds", "Clustering"], ["Selection", "Coverage", "Bias", "Reproducible seed"]]],
  [7, "Pharmacophore modeling", ["Assemble active + inactive set", "Generate conformers", "Derive features", "Set tolerances", "Validate enrichment"], [["Feature", "Donor / acceptor", "Aromatic", "Hydrophobic"], ["Source", "Ligand-based", "Structure-based", "Excluded volume"], ["Validation", "Actives", "Inactives", "Held-out set"]]],
  [8, "QSAR and 3D-QSAR", ["Curate endpoint data", "Calculate features", "Split by scaffold", "Fit + tune without leakage", "External test + applicability"], [["Endpoint", "IC50 / Ki", "Units", "Assay"], ["Model", "2D features", "3D fields", "Conformer dependence"], ["Validation", "Scaffold split", "External set", "Domain"]]],
  [9, "Ligand-based virtual screening", ["Curate reference ligands", "Choose representation", "Screen database", "Rank + diversify", "Test prospective hits"], [["Similarity", "Fingerprint", "Tanimoto", "Near-neighbor"], ["Pharmacophore", "3D feature match", "Conformer set", "Tolerance"], ["Performance", "ROC", "PR", "Enrichment"]]],
  [10, "SAR and lead optimization", ["Build assay-matched SAR", "Identify chemical hypothesis", "Design analogues", "Measure potency + ADME", "Select balanced profile"], [["SAR", "Matched pair", "Activity cliff", "Replicates"], ["Trade-off", "Potency", "Selectivity", "Exposure"], ["Decision", "Pareto frontier", "Uncertainty", "Weights"]]],
  [11, "ADME and pharmacokinetics", ["Confirm chemical state", "Predict ADME properties", "Measure in vitro", "Model exposure", "Compare species + formulation"], [["ADME", "Absorption", "Distribution", "Metabolism / excretion"], ["PK", "Clearance", "Vd", "Half-life"], ["Evidence", "Predicted", "In vitro", "In vivo"]]],
  [12, "Toxicity and chemical liabilities", ["Check structure + metabolites", "Review model domain", "Prioritize hazard", "Run relevant assays", "Interpret with exposure"], [["Mechanism", "Reactive metabolite", "Off-target", "Genotoxicity"], ["Prediction", "Structural alert", "Model score", "Uncertainty"], ["Validation", "CYP", "hERG / cytotoxicity", "Dose context"]]],
];
const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v10-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: analysis workflow`, caption: `A topic-specific process for ${title.toLowerCase()}, from chemical identity through validation.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a chemical structure or experimental result.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: representations and decisions`, caption: `A comparison of representations and decision points relevant to ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a chemical structure or experimental result.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);
for (const [n] of lessons) {
  const file = `content/v10-c${n}.md`, id = `v10-c${n}`;
  let md = read(file);
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}
const topics = [
  "Binding affinity versus potency; IC50/Ki context; SAR; selectivity; physicochemical trade-offs; assay controls",
  "SMILES, SMARTS, MOL/SDF/MOL2; stereochemistry; graph semantics; coordinates; format conversion validation",
  "Descriptors; Morgan/path/MACCS fingerprints; Tanimoto equation; substructure search; standardization and thresholds",
  "RDKit descriptors; MW/logP/TPSA/HBD/HBA; Lipinski/Veber/QED; PAINS; heuristics and filters",
  "Stereochemistry; tautomerism; Henderson–Hasselbalch; pKa; conformer ensembles; state sensitivity",
  "Chemical library curation; salts/duplicates; Bemis–Murcko scaffold; fingerprint diversity; selection bias",
  "Ligand- and structure-based pharmacophores; donor/acceptor/aromatic features; excluded volumes; tolerances; validation",
  "QSAR endpoints; pIC50; 2D/3D descriptors; scaffold splits; leakage; external testing; applicability domain",
  "Similarity, pharmacophore, shape and QSAR screening; ROC/PR/enrichment; scaffold novelty; prospective confirmation",
  "Assay-matched SAR; matched molecular pairs; activity cliffs; ADME; Pareto trade-offs; lead selection",
  "Absorption, distribution, metabolism, excretion; pKa/permeability; clearance; volume; half-life; species limitations",
  "Toxicity mechanisms; structural alerts; reactive metabolites; predictor domain; CYP/hERG/cytotoxicity assays; exposure context",
];
const meta = lessons.map(([n, title], i) => {
  const status = n === 4 ? "practical_completed" : "covered_theoretically";
  const practical = n === 4 ? "true" : "false";
  const gap = n === 4 ? "Executed RDKit property workflow retained; add a plotted property-space figure and independent expert review." : `Examples are instructional in this revision; add a versioned chemical dataset practical and independent expert review for ${title.toLowerCase()}.`;
  return `  "v10-c${n}": { status: "${status}", practical: ${practical}, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(topics[i])}, gaps: ${JSON.stringify(gap)} },`;
}).join("\n");
let written = read("src/data/written.ts");
written = written.replace(/\n  "v10-c4": \{[^\n]*\},/, "\n");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);
let template = read("src/data/template.ts");
template = template.replace("293 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures and 30 Volume IX structural figures).", "317 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures and 24 Volume X chemoinformatics figures).");
template = template.replace("149 chapters drafted in full, including complete Volumes I–IX (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics) and nine additional manuscripts. Other outlined volumes are still being developed.", "160 chapters drafted in full, including complete Volumes I–X (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–IX command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology and new structural examples are instructional and have not been executed here;", "Volume III–X command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural and chemoinformatics examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume X diagrams and documented ${lessons.length} chapters.`);
