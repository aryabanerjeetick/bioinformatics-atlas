import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");
const lessons = [
  [1, "Molecular dynamics principles", ["Define molecular system", "Calculate forces from potential", "Integrate Newton equations", "Control ensemble", "Validate stability + sampling"], [["Force field", "Potential energy", "Forces", "Chemical approximation"], ["Integrator", "Timestep", "Constraints", "Numerical stability"], ["Sampling", "Ensemble", "Replica", "Convergence"]]],
  [2, "Force fields", ["Assign chemical state", "Select compatible family", "Parameterize nonstandard molecules", "Check topology + energy", "Validate intended regime"], [["Bonded", "Bond", "Angle", "Torsion"], ["Nonbonded", "Lennard-Jones", "Electrostatics", "Fixed charges"], ["Coverage", "Protein", "Ligand", "Cofactor / metal"]]],
  [3, "PBC, cutoffs and PME", ["Choose box + padding", "Define short-range cutoff", "Build neighbor list", "Compute PME electrostatics", "Check image contacts"], [["PBC", "Repeated boxes", "Minimum image", "Self-image risk"], ["Cutoff", "Short range", "Neighbor list", "Smoothing"], ["PME", "Real space", "Reciprocal mesh", "Long range"]]],
  [4, "Thermostats and barostats", ["Minimize clashes", "Set target temperature", "Relax volume + density", "Monitor ensemble", "Check stable time series"], [["Thermostat", "Temperature", "Kinetic energy", "NVT"], ["Barostat", "Pressure", "Box dimensions", "NPT"], ["Caution", "Fluctuations", "Coupling", "Ensemble correctness"]]],
  [5, "Solvation and equilibration", ["Validate chemistry", "Choose water + ions", "Minimize", "Heat + equilibrate", "Check logs before production"], [["Solvent", "Water model", "Padding", "Bulk conditions"], ["Ions", "Neutralize", "Salt concentration", "Ion placement"], ["Relaxation", "Restraints", "NVT", "NPT"]]],
  [7, "Protein–ligand MD", ["Validate ligand graph", "Generate compatible parameters", "Build solvated complex", "Equilibrate + replicate", "Analyze pose under model"], [["Parameter", "Charge", "Torsion", "Stereochemistry"], ["System", "Protein", "Ligand", "Cofactor + waters"], ["Evidence", "Pose retention", "Replica", "Not affinity"]]],
  [8, "AMBER workflow", ["Build topology + coordinates", "Solvate + add ions", "Minimize", "Heat + equilibrate", "Run + analyze replicas"], [["Topology", "Connectivity", "Charges", "Parameters"], ["Coordinate", "Positions", "Velocities", "Restart"], ["Analysis", "CPPTRAJ", "PBC imaging", "Metrics"]]],
  [9, "NAMD and CHARMM", ["Prepare PSF + coordinates", "Load compatible parameters", "Set PBC + PME", "Equilibrate + production", "Validate restarts + analysis"], [["PSF", "Topology", "Atom types", "Connectivity"], ["PDB / XSC", "Coordinates", "Periodic cell", "Restart"], ["Engine", "NAMD", "CHARMM", "Compatibility"]]],
  [10, "OpenMM", ["Load Topology", "Create System + forces", "Choose Integrator", "Equilibrate + report", "Save reproducible state"], [["Topology", "Atoms + residues", "Bonds", "Organization"], ["System", "Masses", "Forces", "Parameters"], ["Context", "Integrator", "Platform", "State"]]],
  [11, "Desmond workflow", ["Prepare biological structure", "Parameterize ligands", "Solvate + ionize", "Run staged dynamics", "Archive settings + outputs"], [["Access", "Current license", "Installed version", "Institution"], ["Setup", "Structure review", "Force field", "Membrane / solvent"], ["Provenance", "GUI / script", "Seeds", "Logs"]]],
  [12, "Membrane-protein simulations", ["Orient protein", "Select bilayer composition", "Embed + solvate", "Equilibrate membrane", "Analyze lipid coupling"], [["Membrane", "Leaflet", "Composition", "Cholesterol"], ["Protein", "Orientation", "Tilt", "Oligomer"], ["QC", "Thickness", "Area / lipid", "Hydration"]]],
  [13, "Nucleic-acid simulations", ["Verify sequence + fold", "Parameterize modifications", "Add water + ions", "Equilibrate + simulate", "Check base/backbone geometry"], [["Chemistry", "DNA / RNA", "2′ OH", "Modified bases"], ["Environment", "Mg²⁺", "Salt", "Water"], ["Analysis", "Base pairs", "Stacking", "Torsions"]]],
  [14, "Complex simulations", ["Build correct assembly", "Parameterize all components", "Restrain + equilibrate interface", "Run independent replicas", "Compare contacts + uncertainty"], [["Complex", "Stoichiometry", "Missing loops", "Cofactors"], ["Interface", "Contacts", "Water", "RMSD"], ["Inference", "Persistence", "Replicas", "Not affinity"]]],
  [15, "Trajectory analysis", ["Correct periodic imaging", "Choose fit atoms", "Calculate observables", "Plot distributions", "Compare replicas + uncertainty"], [["Structure", "RMSD", "RMSF", "Rg / SASA"], ["Interactions", "Hydrogen bond", "Contacts", "Water bridge"], ["Collective", "PCA", "Clustering", "Sampling"]]],
  [16, "Enhanced sampling", ["Define rare event", "Choose collective variable", "Select sampling method", "Check overlap / transitions", "Reweight + validate"], [["Windows", "Umbrella", "PMF", "Overlap"], ["Bias", "Metadynamics", "OPES", "Reweighting"], ["Replicas", "REMD", "Adaptive", "Steered"]]],
  [17, "Coarse-grained simulations", ["Choose target scale", "Map atoms to beads", "Select CG force field", "Simulate large system", "Backmap + validate"], [["Mapping", "Atoms to beads", "Resolution", "Lost detail"], ["Force field", "Martini", "Effective potential", "Parameter version"], ["Interpretation", "Large scales", "Rescaled kinetics", "Backmapping"]]],
  [18, "Constant-pH MD and QM/MM", ["Define protonation / reaction question", "Choose state or QM region", "Sample coupled states", "Check convergence", "Compare experiment"], [["Constant pH", "Titration", "State changes", "pKa shift"], ["QM/MM", "Reactive center", "QM region", "MM environment"], ["Uncertainty", "Boundary", "Sampling", "Reference"]]],
  [19, "Free-energy methods", ["Define states + thermodynamic cycle", "Map atoms + windows", "Sample intermediate lambda", "Check overlap + hysteresis", "Estimate uncertainty"], [["FEP", "Energy perturbation", "Exponential average", "Overlap"], ["TI", "dH/dλ", "Integrate", "Windows"], ["End point", "MM-PBSA", "MM-GBSA", "Approximate"]]],
  [20, "100 ns simulation capstone", ["Validate complex + parameters", "Solvate + equilibrate", "Run replicated production", "Analyze predeclared metrics", "Report supported conclusion"], [["Preparation", "Structure", "Ligand", "Force field"], ["Production", "100 ns", "Checkpoints", "Replica seeds"], ["Conclusion", "Pose persistence", "Uncertainty", "Not binding free energy"]]],
];
const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v12-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: simulation workflow`, caption: `A topic-specific workflow for ${title.toLowerCase()}, from system definition through validation.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original molecular-simulation teaching diagram; schematic, not trajectory data.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: model choices and checks`, caption: `A comparison of model components and quality checks relevant to ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original molecular-simulation teaching diagram; schematic, not trajectory data.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);
for (const [n] of lessons) {
  const file = `content/v12-c${n}.md`, id = `v12-c${n}`;
  let md = read(file);
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}
const topics = [
  "Newtonian equations; potential-energy gradient; Verlet; timestep; constraints; ensembles; equilibration and sampling",
  "Bonded and nonbonded terms; AMBER/CHARMM/OPLS/GROMOS; water/ion compatibility; ligand and cofactor coverage",
  "Periodic images; minimum image; cutoff; neighbor list; PME; box padding; net charge",
  "Temperature/kinetic energy; NVT; pressure; NPT; thermostat and barostat ensembles; fluctuations and staged equilibration",
  "Water models; ions; neutralization; salt; energy minimization; NVT/NPT; restraints and troubleshooting",
  "Protein–ligand topology; GAFF/CGenFF/OpenFF; chemical state; parameter penalties; pose persistence versus affinity",
  "AMBER prmtop/inpcrd; tleap; minimization; staged heat/equilibration; production; CPPTRAJ; replica reproducibility",
  "NAMD; CHARMM PSF and coordinates; PME; cell parameters; restarts; system compatibility and validation",
  "OpenMM Topology/System/Context; Python workflow; integrator; platform; force-field coverage; serialization and provenance",
  "Desmond access/licensing; structure preparation; force field; solvation; staged dynamics; trajectory archive and analysis",
  "Membrane orientation; lipid composition; CHARMM-GUI; bilayer equilibration; semi-isotropic pressure; lipid-protein analysis",
  "DNA/RNA structures; nucleic acid force fields; ions; modifications; base-pair/backbone geometry; replicas",
  "Protein complexes; peptides; cofactors; interface restraints; RMSD/contact persistence; affinity limitations",
  "RMSD/RMSF; Rg; SASA; hydrogen bonds; PCA; clustering; PBC correction; autocorrelation and replica statistics",
  "Umbrella sampling; metadynamics; OPES; REMD; steered MD; adaptive sampling; collective variables and reweighting",
  "Coarse-grained mapping; Martini; effective potentials; large assemblies; altered kinetics; backmapping",
  "Constant pH; coupled titration; QM/MM region; protonation and reaction sampling; boundaries and validation",
  "FEP; TI; lambda windows; BAR/MBAR; relative binding cycles; MM-PBSA/MM-GBSA assumptions and uncertainty",
  "100 ns lysozyme complex workflow; input QC; ligand topology; staged equilibration; replicas; trajectory analysis; limits",
];
const meta = lessons.map(([n, title], i) => `  "v12-c${n}": { status: "covered_theoretically", practical: false, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(topics[i])}, gaps: ${JSON.stringify(`Workflow examples are instructional and were not executed in this revision; add a versioned simulation dataset, engine-specific reproducibility exercise and independent expert review for ${title.toLowerCase()}.`)} },`).join("\n");
let written = read("src/data/written.ts");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);
let template = read("src/data/template.ts");
template = template.replace("345 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures, 24 Volume X chemoinformatics figures and 28 Volume XI docking figures).", "383 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures, 24 Volume X chemoinformatics figures, 28 Volume XI docking figures and 38 Volume XII molecular-dynamics figures).");
template = template.replace("172 chapters drafted in full, including complete Volumes I–XI (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery; Molecular Docking) and nine additional manuscripts. Other outlined volumes are still being developed.", "191 chapters drafted in full, including complete Volumes I–XII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics; Proteomics, Metabolomics and Systems Biology; Structural Bioinformatics; Chemoinformatics and Ligand-Based Drug Discovery; Molecular Docking; Molecular Dynamics) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–XI command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural, chemoinformatics and specialized docking examples are instructional and have not been executed here;", "Volume III–XII command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural, chemoinformatics, docking and most molecular-dynamics examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume XII diagrams and documented ${lessons.length} new chapters.`);
