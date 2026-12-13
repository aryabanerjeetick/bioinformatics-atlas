import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");
const lessons = [
  [2, "Docking tools and selection", ["Define molecule + question", "Choose engine + license", "Prepare matching inputs", "Benchmark relevant class", "Report assumptions"], [["Small molecule", "Vina", "GNINA", "Flexible ligand"], ["Macromolecular", "HADDOCK", "ClusPro", "Interface restraints"], ["Decision", "System type", "Input support", "Validation evidence"]]],
  [3, "Search and scoring", ["Sample ligand pose space", "Refine candidates", "Score interactions", "Cluster repeated runs", "Validate pose + ranking separately"], [["Search", "Monte Carlo", "Genetic algorithm", "Conformational space"], ["Score", "Empirical", "Force field", "Machine learning"], ["Validation", "Redocking", "Enrichment", "Affinity assay"]]],
  [4, "Receptor and ligand preparation", ["Verify biological structure", "Choose protonation + waters", "Prepare ligand states", "Check atom types + geometry", "Save provenance"], [["Receptor", "Altlocs", "Metals / cofactors", "Missing atoms"], ["Ligand", "Stereo", "Tautomer", "Protonation"], ["Validation", "Charge", "Strain", "Format" ]]],
  [8, "Flexible and ensemble docking", ["Collect target conformations", "Choose flexible residues", "Dock to ensemble", "Cluster by state", "Validate held-out ligands"], [["Receptor", "Rigid", "Side-chain flexible", "Ensemble"], ["State", "Apo / holo", "Conformational cost", "Population"], ["Check", "Pose recovery", "Cross-docking", "Reproducibility"]]],
  [9, "Blind and allosteric docking", ["Define pocket search space", "Collect conformational ensemble", "Search all candidate sites", "Compare controls + scores", "Validate binding + function"], [["Blind", "Unknown site", "Large search", "Selection bias"], ["Cryptic", "State-dependent pocket", "Ensemble sampling", "Rare conformer"], ["Allosteric", "Remote binding", "Coupling hypothesis", "Functional assay"]]],
  [10, "Covalent, metal and fragment docking", ["Identify chemistry class", "Choose specialized scoring", "Prepare reaction / coordination", "Inspect pose geometry", "Validate chemistry experimentally"], [["Covalent", "Reactive residue", "Warhead geometry", "Kinetics"], ["Metal", "Coordination number", "Bond angle", "Oxidation state"], ["Fragment", "Weak binder", "Pose uncertainty", "Biophysical screen"]]],
  [11, "Protein–protein docking", ["Prepare biological assemblies", "Add evidence-based restraints", "Sample rigid-body poses", "Cluster + refine", "Test binding"], [["HADDOCK", "Information-driven", "Restraints", "Flexible refinement"], ["ClusPro / ZDOCK", "Global sampling", "Rigid-body", "Cluster ranking"], ["Validation", "Interface evidence", "Negative controls", "Binding assay"]]],
  [12, "Peptide and antibody docking", ["Verify sequence + construct", "Model flexible peptide / CDRs", "Define candidate epitope", "Check native accessibility", "Test specificity + function"], [["Peptide", "Torsion freedom", "Bound conformation", "PTM"], ["Antibody", "CDR loops", "Numbering", "Paratope"], ["Antigen", "Glycan shield", "Oligomer", "Competition"]]],
  [13, "Nucleic-acid docking", ["Validate nucleic-acid structure", "Preserve ions + modifications", "Use specialized sampling", "Inspect base/backbone contacts", "Validate binding + function"], [["DNA", "Sequence shape", "Groove", "Protein recognition"], ["RNA", "Folding", "Modified bases", "Tertiary contacts"], ["Small molecule", "Stacking", "Ions + water", "Electrostatic bias"]]],
  [14, "Glycan, lipid and membrane docking", ["Define chemical environment", "Prepare membrane / glycan", "Sample flexible linkages", "Score specialized contacts", "Validate in context"], [["Glycan", "Branching", "Linkage stereo", "Water"], ["Lipid", "Acyl chains", "Membrane access", "Composition"], ["Membrane protein", "Orientation", "Bilayer", "Cofactors"]]],
  [15, "ML docking and rescoring", ["Define ML task", "Control benchmark leakage", "Run learned + baseline methods", "Measure task-specific metrics", "Analyze domain shift"], [["Pose generation", "Diffusion", "Coordinates", "Pose RMSD"], ["Rescoring", "CNN", "Pose ranking", "Enrichment"], ["Affinity", "Regression", "Assay endpoint", "External test"]]],
  [16, "Macrocycle, water and cofactor docking", ["Enumerate chemical states", "Prepare ring / waters / cofactor", "Run specialized search", "Compare component states", "Validate occupancy"], [["Macrocycle", "Ring closure", "Coupled torsions", "Conformer ensemble"], ["Water", "Bridge", "Displacement", "Occupancy"], ["Complex", "Cofactor", "Multi-ligand", "Stoichiometry"]]],
  [17, "Host–pathogen and enzyme–substrate docking", ["Define biological context", "Prepare full partner / enzyme", "Model interface or reaction geometry", "Inspect cofactors + membrane", "Validate functional outcome"], [["Host–pathogen", "Domain context", "Glycosylation", "Membrane"], ["Enzyme", "Reactive atom", "Catalytic residues", "Transition state"], ["Evidence", "Docking hypothesis", "Mutagenesis", "Activity / infection test"]]],
  [18, "Docking benchmark capstone", ["Predefine benchmark", "Prevent target / ligand leakage", "Prepare identical inputs", "Score pose + rank separately", "Report scope + failures"], [["Pose recovery", "Symmetry-aware RMSD", "Success threshold", "Reference quality"], ["Ranking", "ROC / PR", "Enrichment", "Measured activity"], ["Generalization", "Scaffold split", "Target family split", "Applicability domain"]]],
];
const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v11-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: modeling workflow`, caption: `A task-specific route through ${title.toLowerCase()}, with preparation and validation checkpoints.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original topic-specific docking diagram; schematic, not a modeled complex.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: assumptions and evidence`, caption: `A comparison of docking task types and evidence needed to interpret ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original topic-specific docking diagram; schematic, not a modeled complex.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);
for (const [n] of lessons) {
  const file = `content/v11-c${n}.md`, id = `v11-c${n}`;
  let md = read(file);
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}
const topics = [
  "Tool selection by system; licensing; scoring/search capabilities; required inputs; benchmark domain; runtime considerations",
  "Stochastic/global/local search; empirical, force-field, knowledge-based and ML scores; score units; pose versus affinity validation",
  "Receptor state; alternate locations; protonation; waters/metals/cofactors; ligand tautomers/conformers; charge and format QC",
  "Flexible side chains; induced fit; ensemble docking; state populations; pose clustering; held-out validation",
  "Blind docking; allosteric and cryptic pockets; ensemble conformations; selection bias; functional validation",
  "Covalent docking; reactive geometry; metal coordination; fragment weak binding; specialized scoring; biochemical validation",
  "HADDOCK, ClusPro, HDOCK, ZDOCK, LightDock; interface restraints; clusters; biological assembly; binding validation",
  "Peptide flexibility; antibody CDRs; numbering; epitope accessibility; glycans; affinity and functional specificity",
  "Protein–DNA/RNA; RNA–ligand; nucleic-acid folds; ions; modifications; sequence/shape recognition; specific validation",
  "Glycan stereochemistry; lipid flexibility; membrane proteins; bilayer orientation; water/cofactors; specialized methods",
  "GNINA, DiffDock and related ML; pose generation versus rescoring/affinity; leakage; scaffold and target splits; external tests",
  "Macrocycles; ring closure; explicit waters; cofactors; pharmacophore constraints; multi-ligand stoichiometry and occupancy",
  "Host–pathogen interface; enzyme–substrate geometry; catalysis; membrane/glycan context; QM/MM limits; functional assays",
  "Benchmark design; target/ligand leakage; pose RMSD; ROC/PR/enrichment; repeated seeds; scope and failure analysis",
];
const meta = lessons.map(([n, title], i) => {
  const status = n === 4 ? "practical_completed" : "covered_theoretically";
  const practical = n === 4 ? "true" : "false";
  const gap = n === 4 ? "CLI workflow executed end-to-end; added conceptual diagrams. Metal/cofactor-specific preparation and pKa-tool practicals remain pending; real screenshots are pending." : `Examples are instructional and were not executed in this revision; add a validated benchmark or coordinate-derived practical and expert review for ${title.toLowerCase()}.`;
  return `  "v11-c${n}": { status: "${status}", practical: ${practical}, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(topics[i])}, gaps: ${JSON.stringify(gap)} },`;
}).join("\n");
let written = read("src/data/written.ts");
written = written.replace(/\n  "v11-c2": \{[^\n]*\},/, "\n").replace(/\n  "v11-c4": \{[^\n]*\},/, "\n");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);
let template = read("src/data/template.ts");
template = template.replace("317 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures and 24 Volume X chemoinformatics figures).", "345 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures, 24 Volume X chemoinformatics figures and 28 Volume XI docking figures).");
template = template.replace("160 chapters drafted in full, including complete Volumes I–X (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery) and nine additional manuscripts. Other outlined volumes are still being developed.", "172 chapters drafted in full, including complete Volumes I–XI (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery; Molecular Docking) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–X command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural and chemoinformatics examples are instructional and have not been executed here;", "Volume III–XI command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural, chemoinformatics and specialized docking examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume XI diagrams and documented ${lessons.length} topics, including visuals for existing c2/c4.`);
