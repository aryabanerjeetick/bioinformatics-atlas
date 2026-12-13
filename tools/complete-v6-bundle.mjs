import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => readFileSync(path.join(root, name), "utf8");
const write = (name, value) => writeFileSync(path.join(root, name), value, "utf8");

const lessons = [
  { n: 1, title: "Genome sequencing technologies", flow: ["Define biological question", "Choose read length + chemistry", "Prepare matched library", "Sequence + retain metadata", "Check yield, quality + coverage"], columns: [["Short reads", "High base accuracy", "High throughput", "Repeats may be ambiguous"], ["Long reads", "Span repeats + isoforms", "Resolve haplotypes", "Chemistry-specific errors"], ["Study design", "Estimate coverage", "Check DNA quality", "Record library + basecaller"]] },
  { n: 2, title: "Genome assembly", flow: ["QC reads + estimate genome", "Choose assembler + ploidy", "Build graph / overlaps", "Resolve repeats + haplotypes", "Polish + retain graph"], columns: [["de Bruijn", "K-mer graph", "Short-read oriented", "K controls connectivity"], ["Overlap-layout", "Read overlaps", "Long-read oriented", "Long spans resolve repeats"], ["Evidence", "Coverage", "Paired links", "Read support + graph"]] },
  { n: 3, title: "Assembly quality and annotation", flow: ["Check assembly size", "Measure contiguity", "Assess completeness", "Map reads + screen mixture", "Annotate with evidence"], columns: [["Contiguity", "N50 / L50", "Scaffold gaps", "Not correctness"], ["Completeness", "BUSCO lineage", "K-mer spectra", "Read mapping"], ["Annotation", "Gene models", "RNA / protein hints", "Versioned functions"]] },
  { n: 4, title: "Read mapping and variant calling", flow: ["Validate FASTQ + reference", "Align reads", "Inspect mapping evidence", "Call + normalize alleles", "Filter + review candidates"], columns: [["Base quality", "Nucleotide confidence", "Per base", "Read-level"], ["Mapping quality", "Placement confidence", "Per read", "Reference-level"], ["Variant evidence", "Depth + allele balance", "Caller assumptions", "Assembly + coordinates"]] },
  { n: 5, title: "Bulk RNA-seq counts", flow: ["Design + sample sheet", "Read QC", "Align or quantify", "Count features", "Inspect sample QC"], columns: [["Alignment", "STAR / HISAT2", "Splice-aware", "Feature counting"], ["Quantification", "Salmon", "Transcript estimates", "Import uncertainty"], ["Required context", "Strandedness", "Reference + annotation", "Raw counts for model"]] },
  { n: 6, title: "Differential gene expression", flow: ["Define contrast + replicates", "Check design rank", "Normalize counts", "Fit NB model", "Report LFC + FDR"], columns: [["Design", "Biological units", "Batch overlap", "Planned contrast"], ["Model", "Mean + dispersion", "Log2 fold change", "Standard error"], ["Interpret", "Adjusted p-value", "Effect size", "Sample-level checks"]] },
  { n: 7, title: "Single-cell RNA-seq", flow: ["Barcode reads", "Count UMIs", "QC cells + doublets", "Embed + cluster", "Annotate + model donors"], columns: [["Measurement", "Cell barcode", "UMI molecule count", "Sparse matrix"], ["QC", "Genes + UMIs", "Mito fraction", "Doublets + ambient RNA"], ["Inference", "Donor replicate", "Pseudobulk", "Composition differs from DE"]] },
  { n: 8, title: "Nuclei and spatial transcriptomics", flow: ["Prepare nuclei / tissue", "Capture RNA + coordinates", "Check image registration", "Map regions + cell mixture", "Model samples + validate"], columns: [["Nuclei", "Intronic RNA", "Frozen tissue access", "Different depth / QC"], ["Spatial spots", "Coordinates retained", "Often multiple cells", "Image-linked counts"], ["Interpretation", "Deconvolution", "Spatial dependence", "Independent tissue samples"]] },
  { n: 9, title: "Small RNA and lncRNA", flow: ["Match library to RNA class", "Trim adapters", "Map with ambiguity", "Count defined features", "Validate regulatory hypothesis"], columns: [["Small RNA", "Short inserts", "Adapter ligation bias", "Family multi-mapping"], ["microRNA", "Hairpin processing", "Argonaute guide", "Predicted target ≠ proof"], ["lncRNA", "Strand-aware reads", "Isoform evidence", "Novel model uncertainty"]] },
  { n: 10, title: "Alternative splicing and fusions", flow: ["Check library + annotation", "Align / quantify isoforms", "Count junction evidence", "Model event + replicate", "Inspect breakpoint reads"], columns: [["Splicing", "Junction reads", "PSI proportion", "Isoform-specific effect"], ["Fusion support", "Split reads", "Discordant pairs", "Unique mapping"], ["Artifacts", "Paralogs / repeats", "Read-through", "Orthogonal validation"]] },
  { n: 11, title: "ChIP-seq", flow: ["Select target + matched input", "QC library + align", "Call narrow / broad peaks", "Check replicate agreement", "Annotate with evidence"], columns: [["Assay", "Antibody enrichment", "Input background", "Protocol dependence"], ["Peak shape", "Narrow TF signal", "Broad histone domain", "Caller mode matters"], ["Interpretation", "Peak is interval", "Nearest gene is clue", "Function needs support"]] },
  { n: 12, title: "ATAC-seq", flow: ["Prepare nuclei + Tn5", "Sequence paired fragments", "Check insert profile", "Call accessible regions", "Model + validate links"], columns: [["Short fragments", "Nucleosome-free", "Open chromatin", "Insert bias possible"], ["Long fragments", "Nucleosome-spanning", "Periodic size pattern", "Protocol dependent"], ["Secondary inference", "Motif enrichment", "Footprinting", "Peak-to-gene links"]] },
  { n: 13, title: "DNA methylation", flow: ["Choose assay + tissue", "Measure conversion / probe QC", "Retain m + u evidence", "Model CpG / region", "Annotate + interpret context"], columns: [["Sequencing", "Bisulfite conversion", "Read depth", "Per-site counts"], ["Arrays", "Probe intensities", "Detection QC", "Platform annotation"], ["Interpretation", "Cell mixture", "CpG context", "Association ≠ cause"]] },
  { n: 14, title: "Integrated multi-omics", flow: ["Define joint question", "Align biological units", "QC each modality", "Choose integration level", "Validate across samples"], columns: [["Early integration", "Join features", "Scale modalities", "High-dimensional bias"], ["Intermediate", "Shared latent factors", "Keep modality signals", "Inspect batch loadings"], ["Late integration", "Combine evidence", "Audit each result", "Can miss interactions"]] },
];

const figures = JSON.parse(read("src/data/lesson-figures.json"));
const newFigures = [];
for (const lesson of lessons) {
  const id = `v6-c${lesson.n}`;
  const flowId = `${id}-flow`;
  const mapId = `${id}-map`;
  if (!figures.some((x) => x.id === flowId)) newFigures.push({
    id: flowId,
    title: `${lesson.title}: analysis workflow`,
    caption: `A topic-specific route from study question to quality review for ${lesson.title.toLowerCase()}. Each stage has assumptions that should be recorded.`,
    alt: `Workflow for ${lesson.title}: ${lesson.flow.join("; ")}.`,
    source: "Original topic-specific teaching diagram; schematic, not a dataset result.",
    template: "flow",
    nodes: lesson.flow,
  });
  if (!figures.some((x) => x.id === mapId)) newFigures.push({
    id: mapId,
    title: `${lesson.title}: concepts and interpretation checks`,
    caption: `A comparison of measurement, analysis and interpretation concepts that must remain distinct when studying ${lesson.title.toLowerCase()}.`,
    alt: `Three comparison columns for ${lesson.title}: ${lesson.columns.map((x) => `${x[0]}—${x.slice(1).join(", ")}`).join("; ")}.`,
    source: "Original topic-specific teaching diagram; schematic, not a dataset result.",
    template: "columns",
    columns: lesson.columns.map(([title, ...items]) => ({ title, items })),
  });
}
write("src/data/lesson-figures.json", `${JSON.stringify([...figures, ...newFigures], null, 2)}\n`);

for (const { n } of lessons) {
  const name = `content/v6-c${n}.md`;
  let md = read(name);
  md = md.replace(/\{\{fig:v6-c\d+-(?:flow|map)\}\}/g, "{{fig:v6-c" + n + "-flow}}");
  const firstFigure = `{{fig:v6-c${n}-flow}}`;
  if (!md.includes("{{fig:v6-c" + n + "-map}}")) md = md.replace(firstFigure, `${firstFigure}\n\n{{fig:v6-c${n}-map}}`);
  write(name, md);
}

const subtopics = [
  "Illumina short reads; PacBio HiFi and Oxford Nanopore long reads; paired-end; coverage; error profiles; library/run metadata",
  "De Bruijn and overlap graphs; k-mer selection; repeat resolution; haplotypes; short/long/hybrid assemblers; graph retention",
  "N50/L50; QUAST; BUSCO; k-mer and read support; contamination; structural and functional annotation; evidence provenance",
  "SAM/BAM; CIGAR; mapping versus base quality; short/long read aligners; SNVs/indels/SVs; VCF; normalization and QC",
  "Bulk RNA-seq design; FastQC; STAR/HISAT2 or Salmon; strandedness; feature counts; annotation; library QC",
  "Negative-binomial counts; design matrices; dispersion; size factors; log2 fold change; Wald test; BH FDR; batch and diagnostics",
  "Cell barcode; UMI; QC; doublets; ambient RNA; variable genes; PCA/neighbours/UMAP; clustering; markers; donor-aware pseudobulk",
  "Nuclei versus cells; intronic reads; spatial arrays and imaging; coordinate provenance; deconvolution; spatial statistics; cell communication limits",
  "Small-RNA library bias; miRNA processing and targets; read mapping; lncRNA assembly, strand and coding-potential uncertainty; validation",
  "Splice junctions; isoforms; PSI; event testing; split and discordant reads; fusion artifacts; genome browser review and validation",
  "ChIP immunoprecipitation; input control; antibody; narrow/broad peaks; MACS3; replicate concordance; peak-to-gene evidence",
  "Tn5 insertion; fragment-size classes; accessibility peaks; ATAC QC; motif and footprint assumptions; differential accessibility",
  "Bisulfite sequencing; 5mC/5hmC limits; beta fraction; arrays; QC; cell composition; regional inference and context",
  "Early/intermediate/late integration; matched samples; modality-specific scale; missingness; latent factors; validation and leakage",
];
const metadata = lessons.map(({ n, title }, i) => `  "v6-c${n}": { status: "covered_theoretically", practical: false, figures: true, exercises: true, qc: true, subtopics: ${JSON.stringify(subtopics[i])}, gaps: ${JSON.stringify(`Workflow and examples are instructional and were not executed in this revision; add a versioned public dataset practical and independent expert review for ${title.toLowerCase()}.`)} },`).join("\n");
let written = read("src/data/written.ts");
written = written.replace("export const WRITTEN: Record<string, WrittenMeta> = {\n", `export const WRITTEN: Record<string, WrittenMeta> = {\n${metadata}\n`);
write("src/data/written.ts", written);

let template = read("src/data/template.ts");
template = template.replace("183 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures and 34 Volume V sequence-analysis figures).", "211 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures and 28 Volume VI genomics figures).");
template = template.replace("94 chapters drafted in full, including complete Volumes I–V (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics). The other outlined volumes are still being developed.", "108 chapters drafted in full, including complete Volumes I–VI (Foundations; Mathematics and Statistics; Computers and Programming; Biological Databases; Sequence Bioinformatics; Genomics, Transcriptomics and Epigenomics) and nine additional manuscripts. Other outlined volumes are still being developed.");
template = template.replace("Volume III–V command, database and sequence-analysis examples are instructional and have not been executed here;", "Volume III–VI command, database, sequence-analysis and genomics examples are instructional and have not been executed here;");
write("src/data/template.ts", template);

console.log(`Added ${newFigures.length} volume VI figures and documented ${lessons.length} complete chapters.`);
