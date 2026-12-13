/**
 * Screenshot capture specifications.
 * The platform cannot launch desktop GUI applications, so genuine screenshots are NOT fabricated.
 * Each entry tells the author (or the reader) exactly what to capture so the figure can be replaced
 * by a real screenshot taken from the stated software version.
 */
export type Shot = {
  id: string;
  title: string;
  software: string;
  versionNote: string;
  os: string;
  steps: string[];
  callouts: string[];
  success: string;
};

export const SHOTS: Record<string, Shot> = {
  "rcsb-1hsg": {
    id: "rcsb-1hsg",
    title: "RCSB PDB entry page for 1HSG",
    software: "Web browser at https://www.rcsb.org/structure/1HSG",
    versionNote: "Website changes continuously; record the capture date.",
    os: "Any",
    steps: ["Open https://www.rcsb.org and type 1HSG in the search box; press Enter.", "Scroll so that the title, resolution, R-free, ligand list and 'Download Files' menu are visible."],
    callouts: ["1: Experimental method and resolution", "2: Ligand entry (MK1)", "3: Download Files → PDB Format / PDBx-mmCIF", "4: Validation slider image (wwPDB validation summary)"],
    success: "Resolution and R-free values are visible; the ligand MK1 (indinavir) is listed under 'Small Molecules'.",
  },
  "pymol-pocket": {
    id: "pymol-pocket",
    title: "PyMOL: binding pocket with ligand and surrounding residues",
    software: "PyMOL (record exact version via Help → About)",
    versionNote: "Menus differ slightly between PyMOL 2.x builds.",
    os: "Windows 10/11, macOS or Linux",
    steps: ["File → Open… load 1HSG.pdb.", "Type: select lig, resn MK1", "Type: select pocket, byres (all within 5 of lig) and not lig", "Type: show sticks, lig or pocket; show cartoon, polymer; zoom lig", "Type: dist hb, lig, pocket, mode=2 to draw polar contacts."],
    callouts: ["1: Command line (bottom)", "2: Object panel (right) showing lig / pocket", "3: Yellow dashed lines = polar contacts", "4: Residue labels from: label pocket and name CA, resn+resi"],
    success: "Indinavir shown in sticks inside the cartoon dimer interface, with dashed polar contacts to the catalytic Asp residues.",
  },
  "adt-grid": {
    id: "adt-grid",
    title: "AutoDockTools: Grid Box dialog around the pocket",
    software: "AutoDockTools from MGLTools",
    versionNote: "Legacy GUI; record the exact MGLTools build.",
    os: "Windows, Linux (macOS builds are less reliable on recent versions)",
    steps: ["Grid → Macromolecule → Choose… and select the prepared receptor.", "Grid → Grid Box…", "Enter centre x/y/z and number of points; spacing 0.375 Å (AutoDock4) or sizes in Å for Vina."],
    callouts: ["1: Grid Options dialog", "2: Centre fields", "3: Box drawn as green lines around the ligand site", "4: File → Close saving current"],
    success: "The box encloses the pocket with a margin of roughly 4–8 Å around the reference ligand and does not extend far into bulk solvent.",
  },
  "chimerax-hbonds": {
    id: "chimerax-hbonds",
    title: "ChimeraX: hydrogen bonds between docked ligand and receptor",
    software: "UCSF ChimeraX (record version via Help → About)",
    versionNote: "Commands below are stable across recent daily builds; verify with the in-app help.",
    os: "Windows, macOS, Linux",
    steps: ["open receptor.pdb; open docked_pose.pdb", "hbonds #2 restrict #1 reveal true color magenta", "show #1 & (#2 :<5) atoms; view #2"],
    callouts: ["1: Command line", "2: Model panel #1 receptor / #2 ligand", "3: Magenta pseudo-bonds = H-bonds", "4: Log panel listing donor/acceptor distances"],
    success: "The Log lists each hydrogen bond with distance in Å; the same contacts are visible as pseudo-bonds.",
  },
  "ds-2d": {
    id: "ds-2d",
    title: "BIOVIA Discovery Studio Visualizer: 2D ligand interaction diagram",
    software: "BIOVIA Discovery Studio Visualizer",
    versionNote: "Free download requires accepting BIOVIA licence terms; menu names vary by release.",
    os: "Windows, Linux",
    steps: ["File → Open the complex PDB.", "Define the ligand as a selection (Hierarchy panel → right-click ligand → Define).", "Receptor-Ligand Interactions → Show 2D Diagram (Ligand Interactions toolbar)."],
    callouts: ["1: Hierarchy panel", "2: Receptor-Ligand Interactions menu", "3: Legend: conventional H-bond, π–π, alkyl, van der Waals"],
    success: "A 2D diagram with residue labels and an interaction-type legend opens in a new window.",
  },
  "gmx-pdb2gmx": {
    id: "gmx-pdb2gmx",
    title: "Terminal: successful pdb2gmx run",
    software: "GROMACS (record `gmx --version`)",
    versionNote: "Interactive force-field menu text differs between versions; capture your own.",
    os: "Linux, macOS or Windows via WSL2",
    steps: ["gmx pdb2gmx -f 1AKI_clean.pdb -o 1AKI_processed.gro -water spce -ignh", "Choose the force-field number from the list when prompted."],
    callouts: ["1: Force-field menu", "2: Total charge line", "3: 'GROMACS reminds you:' footer without 'Fatal error'"],
    success: "Files 1AKI_processed.gro, topol.top and posre.itp exist and the net charge is reported (lysozyme: +8 e).",
  },
};
