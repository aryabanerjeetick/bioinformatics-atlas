export const CHAPTER_TEMPLATE = [
  "Chapter title", "Learning objectives", "Why the topic matters", "Beginner-friendly introduction", "Scientific foundations",
  "Detailed molecular or computational mechanism", "Mathematical principles", "Important equations, fully explained", "Types and classifications",
  "Software and database resources", "Hardware and operating-system requirements", "Installation instructions", "Required input files", "Accepted input formats",
  "Complete practical workflow", "Detailed graphical-interface instructions", "Detailed command-line instructions", "Annotated screenshots (real, or capture specification)",
  "Expected intermediate outputs", "Final output interpretation", "Quality-control procedures", "Common errors and their solutions", "Scientific limitations",
  "Advanced applications", "Pharmaceutical and biotechnology applications", "Case studies", "Practical exercises", "Worked solutions", "Summary", "Glossary", "Further reading", "Complete references",
];

export const VISUAL_PLAN: { cat: string; items: string; status: string }[] = [
  { cat: "A. Scientific diagrams", items: "DNA/RNA/protein schematics, pathways, algorithms, command-line, database and sequence-analysis concepts", status: "974 SVG figures built (13 original diagrams, 28 topic-specific Volume I figures, 38 Volume II figures, 40 Volume III figures, 30 Volume IV database figures, 34 Volume V sequence-analysis figures, 28 Volume VI genomics figures, 28 Volume VII microbiome figures, 24 Volume VIII proteomics/systems figures, 30 Volume IX structural figures, 24 Volume X chemoinformatics figures, 28 Volume XI docking figures, 38 Volume XII molecular-dynamics figures, 28 Volume XIII drug-discovery figures and 213 Volume XIV–XX teaching diagrams plus 350 deep-teaching diagrams for concise earlier lessons)." },
  { cat: "B. Software screenshots", items: "NCBI, UniProt, PDB, PyMOL, ChimeraX, Discovery Studio Visualizer, AutoDockTools, GROMACS terminal, RStudio, Jupyter, BLAST, IGV, Galaxy", status: "6 capture specifications written. No screenshots fabricated; real captures pending a desktop capture session." },
  { cat: "C. Step-by-step visual tutorials", items: "Sequential panels: start → menu → selection → parameters → run → intermediate → final → QC", status: "All Volumes XIV–XX lessons include three custom topic-specific SVG teaching diagrams; every other manuscript also contains at least one linked figure. Real software screenshot capture specifications remain clearly labelled." },
  { cat: "D. Molecular visualisations", items: "Pockets, ligands, residues, H-bonds, electrostatic surfaces, secondary structure", status: "Requires real PDB-derived renders (PyMOL/ChimeraX). Planned for 1HSG and 1AKI." },
  { cat: "E. Data visualisations", items: "Alignments, trees, volcano, heatmaps, PCA, ROC/PR, RMSD/RMSF, Rg, free-energy surfaces, networks", status: "ROC, BH, NW, RMSD/RMSF (synthetic, labelled) built. Real-data plots will accompany each executed tutorial." },
];

export const PHASES: { n: number; name: string; status: string }[] = [
  { n: 1, name: "Master architecture", status: "Complete for this instalment (this site: 20 volumes, chapter outlines, prerequisite map, coverage register, additional-volume proposals)." },
  { n: 2, name: "Research and verification", status: "In progress. 70+ sources with Crossref-resolved DOIs; software versions checked on the cutoff date. Chapter-specific research continues with each instalment." },
  { n: 3, name: "Chapter development", status: "Complete for all 276 outlined chapters across Volumes I–XX. Each outline topic has a full manuscript; Volumes XIV–XX now include dedicated lesson text, worked reasoning, troubleshooting and topic-specific visual teaching. The coverage register records which practical examples are instructional and which have actually been executed." },
  { n: 4, name: "Figure and practical validation", status: "Partly done. The Vina/RDKit/gemmi/Biopython workflows were executed in earlier chapters. Volume III–XX command, database, sequence-analysis, genomics, microbiome, proteomics, systems-biology, structural, chemoinformatics, docking, molecular-dynamics, drug-discovery, immunoinformatics, machine-learning, clinical, biotechnology, industry-workflow and frontier examples are instructional and have not been executed here; GROMACS, PyMOL, ChimeraX, PLIP and EMBOSS validations remain pending." },
  { n: 5, name: "Scientific audit", status: "Not started. No chapter is labelled 'scientifically reviewed' until an independent expert has signed off." },
  { n: 6, name: "Final publication (DOCX/PDF)", status: "Not started. Chapters can be exported as Markdown now (convertible to DOCX/PDF with pandoc) and printed to PDF from the browser." },
];

export const BOUNDARIES = [
  "Experimental wet-lab protocols are summarised only where needed to understand the data; they are not laboratory manuals.",
  "Commercial software (Glide, GOLD, Desmond, Schrödinger suite, BIOVIA) is described from public documentation; hands-on steps for licence-restricted GUIs are given as outlines until reproduced on a licensed installation.",
  "Clinical chapters describe research methods; they do not provide medical advice and distinguish predictions from clinically validated findings.",
  "Fast-moving areas (AI structure prediction, foundation models, quantum computing) are labelled by validation status and will be re-checked at each revision.",
  "Real screenshots cannot be generated by an AI model; every placeholder is labelled as a capture specification.",
];
