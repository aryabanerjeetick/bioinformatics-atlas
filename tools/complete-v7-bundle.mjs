import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(path.join(root, p), "utf8");
const write = (p, v) => writeFileSync(path.join(root, p), v, "utf8");

const lessons = [
  [1, "Microbial genome analysis", ["Confirm isolate identity", "QC reads + check mixture", "Assemble + evaluate", "Annotate + compare strains", "Review phenotype evidence"], [["Reads", "Purity + depth", "Short / long", "Controls"], ["Genome", "Assembly graph", "Completeness", "Contamination"], ["Claim", "Gene ≠ phenotype", "Reference context", "Validation"]]],
  [2, "16S and ITS amplicon analysis", ["Choose marker + primers", "Trim + inspect reads", "Denoise to ASVs", "Assign region-matched taxonomy", "Compare samples + controls"], [["16S", "Bacteria + archaea", "Region limits", "Copy-number bias"], ["ITS", "Fungal marker", "Length variation", "Primer effects"], ["Features", "ASV sequence", "Not a species", "Reference release"]]],
  [3, "Alpha and beta diversity", ["Define feature table", "Choose diversity metric", "Calculate + visualize", "Test with study design", "Report dispersion + limits"], [["Alpha", "Within sample", "Richness", "Evenness"], ["Beta", "Between samples", "Abundance / presence", "Phylogeny optional"], ["Inference", "PERMANOVA", "Dispersion check", "Restricted permutations"]]],
  [4, "Shotgun metagenomics", ["QC + remove host", "Classify reads", "Profile gene families", "Normalize by question", "Model + interpret"], [["Taxonomy", "Reference database", "Rank confidence", "Unclassified reads"], ["Function", "Gene potential", "Pathway inference", "Not activity"], ["Design", "Controls", "Compositionality", "Biological replication"]]],
  [5, "MAG assembly and binning", ["QC community reads", "Assemble contigs", "Map + estimate coverage", "Bin + refine", "Assess MAG quality"], [["Assembly", "Mixed species", "Repeats + strains", "Co-assembly choice"], ["Binning", "Coverage", "Sequence composition", "Marker genes"], ["MAG", "Completeness", "Contamination", "Not cultured isolate"]]],
  [6, "Metatranscriptomics and multi-omics", ["Synchronize sample time", "Extract each modality", "Run modality QC", "Normalize separately", "Integrate + validate"], [["RNA", "Expression snapshot", "RNA stability", "rRNA depletion"], ["Protein", "Peptide matches", "Database dependence", "Missingness"], ["Metabolite", "Chemical features", "Standards + blanks", "Identity confidence"]]],
  [7, "Strain analysis", ["Select close references", "Map + define callable core", "Filter recombination", "Compare SNPs + genes", "Integrate epidemiology"], [["Species", "Broad taxon", "Often conserved", "Marker resolution"], ["Strain", "Core variation", "Accessory genes", "Mixtures possible"], ["Transmission", "Genomic distance", "Sampling gaps", "Not direction alone"]]],
  [8, "Resistome and virulence", ["Check isolate quality", "Choose curated database", "Search genes + mutations", "Inspect hit context", "Compare phenotype"], [["AMR hit", "Identity", "Coverage", "Allele + integrity"], ["Virulence", "Gene repertoire", "Operon context", "Host dependence"], ["Phenotype", "Susceptibility test", "Breakpoint standard", "Not inferred alone"]]],
  [9, "Mobile genetic elements", ["Assemble + inspect graph", "Detect replicons + mobility genes", "Validate junctions", "Link element to host", "Test transfer hypothesis"], [["Plasmid", "Replication", "Maintenance", "Conjugation genes"], ["Other elements", "Transposon", "Integron", "Phage"], ["Transfer", "Gene tree conflict", "Context + timing", "Experiment needed"]]],
  [10, "Phage genomics", ["Define sample + contamination", "Assemble candidate contigs", "Check viral hallmarks", "Annotate mosaic genes", "Treat host prediction cautiously"], [["Lifestyle", "Lytic", "Temperate", "Prophage clues"], ["Genome", "Modular evolution", "Hypothetical proteins", "Completeness"], ["Host", "CRISPR match", "Sequence similarity", "Plaque test"]]],
  [11, "Pathogen surveillance", ["Define outbreak question", "Run consistent pipeline", "Build genome comparison", "Overlay epidemiology", "Check thresholds + privacy"], [["Relatedness", "Core SNPs", "Allele scheme", "Whole genome"], ["Context", "Dates", "Location", "Exposure"], ["Inference", "Cluster ≠ transmission", "Unsampled cases", "Sensitivity analysis"]]],
  [12, "Microbiome networks", ["Define nodes + association", "Filter sparse features", "Model composition + covariates", "Test edge stability", "Validate mechanisms"], [["Data", "Relative abundance", "Zeros", "Confounding"], ["Network", "Nodes", "Edges", "Method-dependent"], ["Evidence", "Replication", "Perturbation", "Causal test"]]],
  [13, "Microbiome applications", ["Define application decision", "Choose representative samples", "Match assay to question", "Validate independently", "Report action limits"], [["Health", "Pathogen", "Resistance", "Epidemiology"], ["Agri / food", "Crop + animal", "Safety", "Sampling plan"], ["Environment / biotech", "Community", "Production", "Process QC"]]],
  [14, "AMR capstone", ["Track isolates + phenotype", "QC + assemble genomes", "Call resistance evidence", "Compare core + plasmids", "Reconcile + report"], [["Sample evidence", "Metadata", "Read QC", "Identity"], ["Genome evidence", "Assembly", "AMR database", "Distance"], ["Conclusion", "Phenotype", "Limits", "Reproducibility"]]],
];

const figures = JSON.parse(read("src/data/lesson-figures.json"));
const add = [];
for (const [n, title, flow, cols] of lessons) {
  const prefix = `v7-c${n}`;
  add.push({ id: `${prefix}-flow`, title: `${title}: analysis workflow`, caption: `A stepwise route through ${title.toLowerCase()}, from study design to quality review.`, alt: `Workflow for ${title}: ${flow.join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a data result.", template: "flow", nodes: flow });
  add.push({ id: `${prefix}-map`, title: `${title}: evidence and interpretation`, caption: `Comparison of evidence layers that must remain distinct when interpreting ${title.toLowerCase()}.`, alt: `Three comparison columns for ${title}: ${cols.map((c) => `${c[0]}: ${c.slice(1).join(", ")}`).join("; ")}.`, source: "Original topic-specific teaching diagram; schematic, not a data result.", template: "columns", columns: cols.map(([title, ...items]) => ({ title, items })) });
}
const merged = [...figures];
for (const f of add) if (!merged.some((x) => x.id === f.id)) merged.push(f);
write("src/data/lesson-figures.json", `${JSON.stringify(merged, null, 2)}\n`);

for (const [n] of lessons) {
  const file = `content/v7-c${n}.md`;
  let md = read(file);
  const id = `v7-c${n}`;
  if (!md.includes(`{{fig:${id}-flow}}`)) md = md.replace("## Learning objectives", `{{fig:${id}-flow}}\n\n## Learning objectives`);
  if (!md.includes(`{{fig:${id}-map}}`)) md = md.replace(`{{fig:${id}-flow}}`, `{{fig:${id}-flow}}\n\n{{fig:${id}-map}}`);
  write(file, md);
}

const subtopics = [
  "Isolate purity; short/long/hybrid assembly; read QC; completeness and contamination; genome annotation; AMR genotype versus phenotype",
  "16S and ITS; primer bias; ASVs and denoising; chimeras; reference-trained taxonomy; controls and limits of relative abundance",
  "Richness; Shannon and Simpson; Bray–Curtis, Jaccard, UniFrac; ordination; PERMANOVA; dispersion; permutation design",
  "Host removal; read classification; reference databases; gene-family/pathway profiling; normalization; composition; DNA potential versus activity",
  "Community assembly; contig coverage; binning; MAG completeness and contamination; GTDB taxonomy; gene linkage and pathway completeness",
  "Matched sample timing; metatranscriptome; peptide-spectrum evidence; metabolite confidence; modality-specific QC and integration",
  "Reference-based SNPs; callable core; recombination; accessory genome; strain mixtures; phylogeny and transmission caveats",
  "AMR genes and mutations; identity/coverage; curated databases; gene integrity; virulence context; genotype–susceptibility comparison",
  "Plasmids; transposons; integrons; phage; mobility genes; assembly graph; host linkage; horizontal-transfer evidence",
  "Lytic and temperate phages; genome assembly; viral hallmark genes; mosaic annotation; host prediction; experimental host range",
  "Pathogen QC; SNP and allele comparisons; thresholds; epidemiology integration; genomic clusters; privacy and sampling limits",
  "Compositionality; sparse associations; confounding; network estimation; edge stability; host–microbe causal validation",
  "Infection, agriculture, food, environment and biotechnology; sampling design; assay selection; orthogonal validation; application boundaries",
  "AMR capstone; isolate metadata; assembly QC; AMRFinderPlus; genome distance; plasmid context; phenotype reconciliation and reporting",
];
const meta = lessons.map(([n, title], i) => `  "v7-c${n}": { status: "covered_theoretically", practical: false, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(subtopics[i])}, gaps: ${JSON.stringify(`The capstone and workflow examples are instructional and were not executed on real samples; add a versioned dataset practical and independent expert review for ${title.toLowerCase()}.`)} },`).join("\n");
let written = read("src/data/written.ts");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${meta}\n`);
write("src/data/written.ts", written);

let template = read("src/data/template.ts");
template = template.replace("211 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures and 28 Volume VI genomics figures).", "239 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures and 28 Volume VII microbiome figures).");
template = template.replace("108 chapters drafted in full, including complete Volumes I–VI (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics) and nine additional manuscripts. Other outlined volumes are still being developed.", "122 chapters drafted in full, including complete Volumes I–VII (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics; Microbiome, Metagenomics and Microbial Bioinformatics) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–VI command, database, sequence-analysis and genomics examples are instructional and have not been executed here;", "Volume III–VII command, database, sequence-analysis, genomics and microbiome examples are instructional and have not been executed here;");
write("src/data/template.ts", template);
console.log(`Added ${add.length} volume VII diagrams and documented ${lessons.length} chapters.`);
