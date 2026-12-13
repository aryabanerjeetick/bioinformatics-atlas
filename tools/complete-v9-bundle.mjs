import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");
const lessons = [
  [1, "Protein structure hierarchy", ["Read amino-acid sequence", "Identify local secondary structure", "Organize domains into fold", "Determine oligomeric assembly", "Interpret dynamic states"], [["Primary", "Sequence", "Residue chemistry", "N to C"], ["Tertiary", "Domains", "Fold", "Interactions"], ["Quaternary", "Multiple chains", "Biological assembly", "Not crystal contacts"]]],
  [2, "Secondary structures, domains and folds", ["Assign helices + sheets", "Identify recurring motifs", "Map domain boundaries", "Classify fold", "Transfer function cautiously"], [["Secondary", "Helix", "Beta sheet", "Loop"], ["Domain", "Compact unit", "Evolutionary module", "Architecture"], ["Motif / fold", "Short pattern", "Whole topology", "Function context"]]],
  [3, "Experimental structure methods", ["Choose method + sample", "Collect physical signal", "Reconstruct density / restraints", "Build + refine model", "Validate local regions"], [["X-ray", "Diffraction", "Electron density", "R-free"], ["Cryo-EM", "Particle images", "Global + local resolution", "Map fit"], ["NMR", "Restraints", "Solution ensemble", "Dynamics"]]],
  [4, "PDB and mmCIF", ["Retrieve archive file", "Read entity + chain IDs", "Map residue numbering", "Inspect ligands + alternates", "Validate conversions"], [["PDB", "Fixed-width", "Legacy limits", "ATOM records"], ["mmCIF", "Named categories", "Large assemblies", "Rich metadata"], ["Mapping", "Author ID", "Archive label", "Missing coordinates"]]],
  [5, "Structure visualization", ["Verify assembly + chain", "Choose representations", "Select ligand / residues", "Measure + color", "Save scene + provenance"], [["Cartoon", "Fold topology", "Chain identity", "Overview"], ["Sticks", "Ligand atoms", "Side chains", "Contacts"], ["Surface", "Shape", "Solvent exposure", "Model-dependent maps"]]],
  [6, "Structural alignment", ["Map equivalent chains", "Choose atom set", "Fit rotation + translation", "Measure RMSD / TM", "Inspect coverage + local fit"], [["Global", "Whole chain", "Large-domain movement", "Overall fit"], ["Local", "Conserved core", "Motif / pocket", "Coverage may be small"], ["Metrics", "RMSD", "TM-score", "GDT"]]],
  [8, "Homology modeling", ["Find homologous template", "Build target-template alignment", "Generate models", "Optimize loops", "Validate local structure"], [["Template", "Identity", "Coverage", "Experimental quality"], ["Alignment", "Residue mapping", "Gaps", "Conserved motifs"], ["Model", "Spatial restraints", "Loop uncertainty", "Not experimental"]]],
  [9, "Threading and local modeling", ["Identify uncertainty type", "Search folds / fragments", "Model loops + side chains", "Refine with constraints", "Check independent evidence"], [["Threading", "Remote fold", "Environment fit", "Candidate topology"], ["Loop", "Flexible region", "Multiple candidates", "Conformation"], ["Refinement", "Local geometry", "Energy function", "Cannot prove correctness"]]],
  [10, "Structure predictors and complexes", ["Verify sequence + isoform", "Select database / predictor", "Read pLDDT + PAE", "Inspect interface confidence", "Plan validation"], [["pLDDT", "Local geometry", "Residue confidence", "Not experimental"], ["PAE", "Relative placement", "Domain orientation", "Interface context"], ["Complex", "Stoichiometry", "Interface score", "Not affinity"]]],
  [11, "Protein design", ["Define measurable objective", "Choose design strategy", "Generate candidate diversity", "Screen sequence + structure", "Build + test experimentally"], [["Rational", "Mechanism", "Structure knowledge", "Targeted variants"], ["Evolution", "Library", "Selection", "Assay"], ["Generative", "Model proposals", "Calibration", "Experiment required"]]],
  [12, "Molecular surfaces and electrostatics", ["Prepare coordinates + protons", "Choose radii + charges", "Calculate surface / potential", "Render with legend", "Test condition sensitivity"], [["Surface", "Solvent probe", "Accessible area", "Probe size"], ["Potential", "Protonation", "Charge model", "Ionic screening"], ["Display", "Color scale", "Units", "Assumption record"]]],
  [13, "Binding and allosteric sites", ["Select biologically relevant structures", "Detect candidate pockets", "Compare conformational ensemble", "Rank chemical context", "Validate binding + function"], [["Orthosteric", "Active site", "Ligand geometry", "Known function"], ["Cryptic", "State dependent", "Conformational change", "Ensemble needed"], ["Allosteric", "Remote site", "Dynamic coupling", "Function test"]]],
  [14, "Stability and mutation analysis", ["Map exact residue", "Inspect local environment", "Select predictor + sign", "Compare alternatives", "Measure stability + function"], [["Thermodynamics", "ΔG fold", "ΔΔG", "Sign convention"], ["Context", "Core / interface", "Ligand state", "pH + temperature"], ["Validation", "Thermal stability", "Solubility", "Activity separate"]]],
  [15, "Disease variant structure interpretation", ["Normalize genomic variant", "Map transcript + protein", "Inspect structure confidence", "Combine independent evidence", "Report bounded hypothesis"], [["Variant", "Genome build", "Transcript", "Protein consequence"], ["Structure", "Residue contacts", "Conservation", "Model confidence"], ["Classification", "Population", "Functional data", "Not structure alone"]]],
  [16, "Pathogenic mutation capstone", ["Harmonize variant identifiers", "Retrieve matching structure", "Map residue + confidence", "Propose mechanism", "Plan assay + review"], [["Data", "Assembly", "Transcript", "Isoform"], ["Model", "Experimental / predicted", "Local confidence", "Assembly state"], ["Conclusion", "Observation", "Inference", "Clinical review"]]],
];
const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v9-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: analysis workflow`, caption: `A topic-specific path through ${title.toLowerCase()}, with evidence checks at each stage.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a coordinate-derived image.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: concepts and evidence`, caption: `A comparison of structural concepts and evidence types relevant to ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a coordinate-derived image.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);
for (const [n] of lessons) {
  const file = `content/v9-c${n}.md`, id = `v9-c${n}`;
  let md = read(file);
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}
const topics = [
  "Primary through quaternary structure; side-chain chemistry; secondary elements; domains; biological assembly; conformational ensemble",
  "Alpha helices; beta sheets; motifs; domain architecture; folds; SCOPe/CATH; profile evidence and functional transfer",
  "X-ray diffraction; cryo-EM; NMR; phases; local resolution; restraints; method-specific validation",
  "PDB fixed-width format; PDBx/mmCIF categories; chain/entity; author/archive IDs; alternate conformations; assembly metadata",
  "PyMOL/ChimeraX/Chimera/Discovery Studio; selectors; cartoons/sticks/surfaces; contact interpretation; reproducible scenes",
  "Rigid superposition; Kabsch; RMSD; TM-score; GDT; global/local alignment; coverage and residue mapping",
  "MODELLER comparative modeling; template selection; sequence alignment; spatial restraints; loops; model validation",
  "Threading; fold recognition; de novo; loop and side-chain modeling; uncertainty-specific refinement",
  "pLDDT; PAE; monomer and complex prediction; interface confidence; model provenance; experimental validation",
  "Rational design; mutagenesis; directed evolution; inverse folding; generative design; assay-centered validation",
  "Solvent-accessible and molecular surfaces; electrostatics; Coulomb relation; protonation; ionic strength; APBS/PDB2PQR assumptions",
  "Pocket geometry; cryptic sites; allostery; conformational ensembles; detection tools; binding and functional validation",
  "ΔG folding; ΔΔG sign; stability predictors; local environment; pH/temperature; stability versus activity assays",
  "Variant normalization; transcript mapping; residue contacts; confidence; population and functional evidence; clinical limits",
  "Variant capstone; transcript/protein mapping; structure quality; hypothesis; functional assay; evidence and review",
];
const meta = lessons.map(([n, title], i) => `  "v9-c${n}": { status: "covered_theoretically", practical: false, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(topics[i])}, gaps: ${JSON.stringify(`Worked workflows are instructional in this revision; add reproducible coordinate-derived exercises and independent expert review for ${title.toLowerCase()}.`)} },`).join("\n");
let written = read("src/data/written.ts");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);
let template = read("src/data/template.ts");
template = template.replace("263 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures and 24 Volume VIII proteomics/systems figures).", "293 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures and 30 Volume IX structural figures).");
template = template.replace("134 chapters drafted in full, including complete Volumes I–VIII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology) and nine additional manuscripts. Other outlined volumes are still being developed.", "149 chapters drafted in full, including complete Volumes I–IX (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–VIII command, database, sequence-analysis, genomics, microbiome, proteomics and systems-biology examples are instructional and have not been executed here;", "Volume III–IX command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology and new structural examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume IX diagrams and documented ${lessons.length} new chapters.`);
