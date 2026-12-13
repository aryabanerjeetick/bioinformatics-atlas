/**
 * SOURCE REGISTER (Phase 2).
 * Every DOI below was resolved against the Crossref REST API on 2026-12-11 and the
 * title, first author, journal, volume, issue and pages were compared with the entry.
 * Print-issue years are used (Crossref sometimes lists the earlier online date).
 */
export type Source = {
  id: string;
  authors: string;
  title: string;
  journal?: string;
  year: number;
  vol?: string;
  pages?: string;
  doi?: string;
  url?: string;
  kind: "primary" | "review" | "software" | "database" | "benchmark" | "guideline";
  verified: boolean;
};

const s = (
  id: string,
  authors: string,
  title: string,
  journal: string,
  year: number,
  vol: string,
  pages: string,
  doi: string,
  kind: Source["kind"] = "primary",
): Source => ({ id, authors, title, journal, year, vol, pages, doi, kind, verified: true });

export const SOURCES: Source[] = [
  // ---- Docking methods and software
  s("trott2010", "Trott O, Olson AJ", "AutoDock Vina: improving the speed and accuracy of docking with a new scoring function, efficient optimization, and multithreading", "J Comput Chem", 2010, "31(2)", "455-461", "10.1002/jcc.21334", "software"),
  s("eberhardt2021", "Eberhardt J, Santos-Martins D, Tillack AF, Forli S", "AutoDock Vina 1.2.0: new docking methods, expanded force field, and Python bindings", "J Chem Inf Model", 2021, "61(8)", "3891-3898", "10.1021/acs.jcim.1c00203", "software"),
  s("morris2009", "Morris GM, Huey R, Lindstrom W, Sanner MF, Belew RK, Goodsell DS, et al", "AutoDock4 and AutoDockTools4: automated docking with selective receptor flexibility", "J Comput Chem", 2009, "30(16)", "2785-2791", "10.1002/jcc.21256", "software"),
  s("santosmartins2021", "Santos-Martins D, Solis-Vasquez L, Tillack AF, Sanner MF, Koch A, Forli S", "Accelerating AutoDock4 with GPUs and gradient-based local search", "J Chem Theory Comput", 2021, "17(2)", "1060-1073", "10.1021/acs.jctc.0c01006", "software"),
  s("meeko", "Santos-Martins D, et al", "Meeko: molecule parametrization and software interoperability for docking and beyond", "J Chem Inf Model", 2025, "65(24)", "13045-13050", "10.1021/acs.jcim.5c02271", "software"),
  s("koes2013", "Koes DR, Baumgartner MP, Camacho CJ", "Lessons learned in empirical scoring with smina from the CSAR 2011 benchmarking exercise", "J Chem Inf Model", 2013, "53(8)", "1893-1904", "10.1021/ci300604z", "software"),
  s("mcnutt2021", "McNutt AT, Francoeur P, Aggarwal R, Masuda T, Meli R, Ragoza M, et al", "GNINA 1.0: molecular docking with deep learning", "J Cheminform", 2021, "13", "43", "10.1186/s13321-021-00522-2", "software"),
  s("friesner2004", "Friesner RA, Banks JL, Murphy RB, Halgren TA, Klicic JJ, Mainz DT, et al", "Glide: a new approach for rapid, accurate docking and scoring. 1. Method and assessment of docking accuracy", "J Med Chem", 2004, "47(7)", "1739-1749", "10.1021/jm0306430", "software"),
  s("jones1997", "Jones G, Willett P, Glen RC, Leach AR, Taylor R", "Development and validation of a genetic algorithm for flexible docking", "J Mol Biol", 1997, "267(3)", "727-748", "10.1006/jmbi.1996.0897", "software"),
  s("allen2015", "Allen WJ, Balius TE, Mukherjee S, Brozell SR, Moustakas DT, Lang PT, et al", "DOCK 6: impact of new features and current docking performance", "J Comput Chem", 2015, "36(15)", "1132-1156", "10.1002/jcc.23905", "software"),
  s("korb2009", "Korb O, Stützle T, Exner TE", "Empirical scoring functions for advanced protein-ligand docking with PLANTS", "J Chem Inf Model", 2009, "49(1)", "84-96", "10.1021/ci800298z", "software"),
  s("ruizcarmona2014", "Ruiz-Carmona S, Alvarez-Garcia D, Foloppe N, Garmendia-Doval AB, Juhos S, Schmidtke P, et al", "rDock: a fast, versatile and open source program for docking ligands to proteins and nucleic acids", "PLoS Comput Biol", 2014, "10(4)", "e1003571", "10.1371/journal.pcbi.1003571", "software"),
  s("vanzundert2016", "van Zundert GCP, Rodrigues JPGLM, Trellet M, Schmitz C, Kastritis PL, Karaca E, et al", "The HADDOCK2.2 web server: user-friendly integrative modeling of biomolecular complexes", "J Mol Biol", 2016, "428(4)", "720-725", "10.1016/j.jmb.2015.09.014", "software"),
  s("kozakov2017", "Kozakov D, Hall DR, Xia B, Porter KA, Padhorny D, Yueh C, et al", "The ClusPro web server for protein-protein docking", "Nat Protoc", 2017, "12(2)", "255-278", "10.1038/nprot.2016.169", "software"),
  s("yan2020", "Yan Y, Tao H, He J, Huang SY", "The HDOCK server for integrated protein-protein docking", "Nat Protoc", 2020, "15(5)", "1829-1852", "10.1038/s41596-020-0312-x", "software"),
  s("pierce2014", "Pierce BG, Wiehe K, Hwang H, Kim BH, Vreven T, Weng Z", "ZDOCK server: interactive docking prediction of protein-protein complexes and symmetric multimers", "Bioinformatics", 2014, "30(12)", "1771-1773", "10.1093/bioinformatics/btu097", "software"),
  s("jimenez2018", "Jiménez-García B, Roel-Touris J, Romero-Durana M, Vidal M, Jiménez-González D, Fernández-Recio J", "LightDock: a new multi-scale approach to protein-protein docking", "Bioinformatics", 2018, "34(1)", "49-55", "10.1093/bioinformatics/btx555", "software"),
  s("oboyle2011", "O'Boyle NM, Banck M, James CA, Morley C, Vandermeersch T, Hutchison GR", "Open Babel: an open chemical toolbox", "J Cheminform", 2011, "3", "33", "10.1186/1758-2946-3-33", "software"),
  // ---- Docking evaluation
  s("warren2006", "Warren GL, Andrews CW, Capelli AM, Clarke B, LaLonde J, Lambert MH, et al", "A critical assessment of docking programs and scoring functions", "J Med Chem", 2006, "49(20)", "5912-5931", "10.1021/jm050362n", "benchmark"),
  s("truchon2007", "Truchon JF, Bayly CI", "Evaluating virtual screening methods: good and bad metrics for the \"early recognition\" problem", "J Chem Inf Model", 2007, "47(2)", "488-508", "10.1021/ci600426e", "benchmark"),
  s("mysinger2012", "Mysinger MM, Carchia M, Irwin JJ, Shoichet BK", "Directory of Useful Decoys, Enhanced (DUD-E): better ligands and decoys for better benchmarking", "J Med Chem", 2012, "55(14)", "6582-6594", "10.1021/jm300687e", "benchmark"),
  s("su2019", "Su M, Yang Q, Du Y, Feng G, Liu Z, Li Y, et al", "Comparative assessment of scoring functions: the CASF-2016 update", "J Chem Inf Model", 2019, "59(2)", "895-913", "10.1021/acs.jcim.8b00545", "benchmark"),
  s("buttenschoen2024", "Buttenschoen M, Morris GM, Deane CM", "PoseBusters: AI-based docking methods fail to generate physically valid poses or generalise to novel sequences", "Chem Sci", 2024, "15(9)", "3130-3139", "10.1039/D3SC04185A", "benchmark"),
  s("gilson2007", "Gilson MK, Zhou HX", "Calculation of protein-ligand binding affinities", "Annu Rev Biophys Biomol Struct", 2007, "36", "21-42", "10.1146/annurev.biophys.36.040306.132550", "review"),
  s("pantsar2018", "Pantsar T, Poso A", "Binding affinity via docking: fact and fiction", "Molecules", 2018, "23(8)", "1899", "10.3390/molecules23081899", "review"),
  s("kabsch1976", "Kabsch W", "A solution for the best rotation to relate two sets of vectors", "Acta Crystallogr A", 1976, "32(5)", "922-923", "10.1107/S0567739476001873"),
  s("wallace1995", "Wallace AC, Laskowski RA, Thornton JM", "LIGPLOT: a program to generate schematic diagrams of protein-ligand interactions", "Protein Eng", 1995, "8(2)", "127-134", "10.1093/protein/8.2.127", "software"),
  s("laskowski2011", "Laskowski RA, Swindells MB", "LigPlot+: multiple ligand-protein interaction diagrams for drug discovery", "J Chem Inf Model", 2011, "51(10)", "2778-2786", "10.1021/ci200227u", "software"),
  s("adasme2021", "Adasme MF, Linnemann KL, Bolz SN, Kaiser F, Salentin S, Haupt VJ, et al", "PLIP 2021: expanding the scope of the protein-ligand interaction profiler to DNA and RNA", "Nucleic Acids Res", 2021, "49(W1)", "W530-W534", "10.1093/nar/gkab294", "software"),
  s("pettersen2021", "Pettersen EF, Goddard TD, Huang CC, Meng EC, Couch GS, Croll TI, et al", "UCSF ChimeraX: structure visualization for researchers, educators, and developers", "Protein Sci", 2021, "30(1)", "70-82", "10.1002/pro.3943", "software"),
  // ---- Structure
  s("berman2000", "Berman HM, Westbrook J, Feng Z, Gilliland G, Bhat TN, Weissig H, et al", "The Protein Data Bank", "Nucleic Acids Res", 2000, "28(1)", "235-242", "10.1093/nar/28.1.235", "database"),
  s("wwpdb2019", "wwPDB consortium", "Protein Data Bank: the single global archive for 3D macromolecular structure data", "Nucleic Acids Res", 2019, "47(D1)", "D520-D528", "10.1093/nar/gky949", "database"),
  s("williams2018", "Williams CJ, Headd JJ, Moriarty NW, Prisant MG, Videau LL, Deis LN, et al", "MolProbity: more and better reference data for improved all-atom structure validation", "Protein Sci", 2018, "27(1)", "293-315", "10.1002/pro.3330", "software"),
  s("gore2017", "Gore S, Sanz García E, Hendrickx PMS, Gutmanas A, Westbrook JD, Yang H, et al", "Validation of structures in the Protein Data Bank", "Structure", 2017, "25(12)", "1916-1927", "10.1016/j.str.2017.10.009", "review"),
  s("brunger1992", "Brünger AT", "Free R value: a novel statistical quantity for assessing the accuracy of crystal structures", "Nature", 1992, "355(6359)", "472-475", "10.1038/355472a0"),
  s("ramachandran1963", "Ramachandran GN, Ramakrishnan C, Sasisekharan V", "Stereochemistry of polypeptide chain configurations", "J Mol Biol", 1963, "7", "95-99", "10.1016/S0022-2836(63)80023-6"),
  s("jumper2021", "Jumper J, Evans R, Pritzel A, Green T, Figurnov M, Tunyasuvunakool K, et al", "Highly accurate protein structure prediction with AlphaFold", "Nature", 2021, "596(7873)", "583-589", "10.1038/s41586-021-03819-2"),
  s("varadi2024", "Varadi M, Bertoni D, Magana P, Paramval U, Pidruchna I, Radhakrishnan M, et al", "AlphaFold Protein Structure Database in 2024: providing structure coverage for over 214 million protein sequences", "Nucleic Acids Res", 2024, "52(D1)", "D368-D375", "10.1093/nar/gkad1011", "database"),
  s("abramson2024", "Abramson J, Adler J, Dunger J, Evans R, Green T, Pritzel A, et al", "Accurate structure prediction of biomolecular interactions with AlphaFold 3", "Nature", 2024, "630(8016)", "493-500", "10.1038/s41586-024-07487-w"),
  // ---- Sequence and statistics
  s("crick1970", "Crick F", "Central dogma of molecular biology", "Nature", 1970, "227(5258)", "561-563", "10.1038/227561a0"),
  s("luscombe2001", "Luscombe NM, Greenbaum D, Gerstein M", "What is bioinformatics? A proposed definition and overview of the field", "Methods Inf Med", 2001, "40(4)", "346-358", "10.1055/s-0038-1634431", "review"),
  s("hogeweg2011", "Hogeweg P", "The roots of bioinformatics in theoretical biology", "PLoS Comput Biol", 2011, "7(3)", "e1002021", "10.1371/journal.pcbi.1002021", "review"),
  s("needleman1970", "Needleman SB, Wunsch CD", "A general method applicable to the search for similarities in the amino acid sequence of two proteins", "J Mol Biol", 1970, "48(3)", "443-453", "10.1016/0022-2836(70)90057-4"),
  s("smith1981", "Smith TF, Waterman MS", "Identification of common molecular subsequences", "J Mol Biol", 1981, "147(1)", "195-197", "10.1016/0022-2836(81)90087-5"),
  s("altschul1990", "Altschul SF, Gish W, Miller W, Myers EW, Lipman DJ", "Basic local alignment search tool", "J Mol Biol", 1990, "215(3)", "403-410", "10.1016/S0022-2836(05)80360-2", "software"),
  s("henikoff1992", "Henikoff S, Henikoff JG", "Amino acid substitution matrices from protein blocks", "Proc Natl Acad Sci U S A", 1992, "89(22)", "10915-10919", "10.1073/pnas.89.22.10915"),
  s("benjamini1995", "Benjamini Y, Hochberg Y", "Controlling the false discovery rate: a practical and powerful approach to multiple testing", "J R Stat Soc Series B", 1995, "57(1)", "289-300", "10.1111/j.2517-6161.1995.tb02031.x"),
  s("benjamini2001", "Benjamini Y, Yekutieli D", "The control of the false discovery rate in multiple testing under dependency", "Ann Stat", 2001, "29(4)", "1165-1188", "10.1214/aos/1013699998"),
  s("storey2003", "Storey JD, Tibshirani R", "Statistical significance for genomewide studies", "Proc Natl Acad Sci U S A", 2003, "100(16)", "9440-9445", "10.1073/pnas.1530509100"),
  s("wasserstein2016", "Wasserstein RL, Lazar NA", "The ASA statement on p-values: context, process, and purpose", "Am Stat", 2016, "70(2)", "129-133", "10.1080/00031305.2016.1154108", "guideline"),
  // ---- Molecular dynamics
  s("abraham2015", "Abraham MJ, Murtola T, Schulz R, Páll S, Smith JC, Hess B, et al", "GROMACS: high performance molecular simulations through multi-level parallelism from laptops to supercomputers", "SoftwareX", 2015, "1-2", "19-25", "10.1016/j.softx.2015.06.001", "software"),
  s("lemkul2019", "Lemkul JA", "From proteins to perturbed Hamiltonians: a suite of tutorials for the GROMACS-2018 molecular simulation package [article v1.0]", "Living J Comput Mol Sci", 2018, "1(1)", "5068", "10.33011/livecoms.1.1.5068", "software"),
  s("essmann1995", "Essmann U, Perera L, Berkowitz ML, Darden T, Lee H, Pedersen LG", "A smooth particle mesh Ewald method", "J Chem Phys", 1995, "103(19)", "8577-8593", "10.1063/1.470117"),
  s("hess1997", "Hess B, Bekker H, Berendsen HJC, Fraaije JGEM", "LINCS: a linear constraint solver for molecular simulations", "J Comput Chem", 1997, "18(12)", "1463-1472", "10.1002/(SICI)1096-987X(199709)18:12<1463::AID-JCC4>3.0.CO;2-H"),
  s("bussi2007", "Bussi G, Donadio D, Parrinello M", "Canonical sampling through velocity rescaling", "J Chem Phys", 2007, "126(1)", "014101", "10.1063/1.2408420"),
  s("parrinello1981", "Parrinello M, Rahman A", "Polymorphic transitions in single crystals: a new molecular dynamics method", "J Appl Phys", 1981, "52(12)", "7182-7190", "10.1063/1.328693"),
  s("huang2017", "Huang J, Rauscher S, Nawrocki G, Ran T, Feig M, de Groot BL, et al", "CHARMM36m: an improved force field for folded and intrinsically disordered proteins", "Nat Methods", 2017, "14(1)", "71-73", "10.1038/nmeth.4067"),
  s("maier2015", "Maier JA, Martinez C, Kasavajhala K, Wickstrom L, Hauser KE, Simmerling C", "ff14SB: improving the accuracy of protein side chain and backbone parameters from ff99SB", "J Chem Theory Comput", 2015, "11(8)", "3696-3713", "10.1021/acs.jctc.5b00255"),
  s("jorgensen1983", "Jorgensen WL, Chandrasekhar J, Madura JD, Impey RW, Klein ML", "Comparison of simple potential functions for simulating liquid water", "J Chem Phys", 1983, "79(2)", "926-935", "10.1063/1.445869"),
  s("berendsen1987", "Berendsen HJC, Grigera JR, Straatsma TP", "The missing term in effective pair potentials", "J Phys Chem", 1987, "91(24)", "6269-6271", "10.1021/j100308a038"),
  s("wang2004", "Wang J, Wolf RM, Caldwell JW, Kollman PA, Case DA", "Development and testing of a general amber force field", "J Comput Chem", 2004, "25(9)", "1157-1174", "10.1002/jcc.20035"),
  s("vanommeslaeghe2010", "Vanommeslaeghe K, Hatcher E, Acharya C, Kundu S, Zhong S, Shim J, et al", "CHARMM general force field: a force field for drug-like molecules compatible with the CHARMM all-atom additive biological force fields", "J Comput Chem", 2010, "31(4)", "671-690", "10.1002/jcc.21367"),
  s("lindorff2010", "Lindorff-Larsen K, Piana S, Palmo K, Maragakis P, Klepeis JL, Dror RO, et al", "Improved side-chain torsion potentials for the Amber ff99SB protein force field", "Proteins", 2010, "78(8)", "1950-1958", "10.1002/prot.22711"),
  s("michaud2011", "Michaud-Agrawal N, Denning EJ, Woolf TB, Beckstein O", "MDAnalysis: a toolkit for the analysis of molecular dynamics simulations", "J Comput Chem", 2011, "32(10)", "2319-2327", "10.1002/jcc.21787", "software"),
  // ---- Cheminformatics
  s("lipinski1997", "Lipinski CA, Lombardo F, Dominy BW, Feeney PJ", "Experimental and computational approaches to estimate solubility and permeability in drug discovery and development settings", "Adv Drug Deliv Rev", 1997, "23(1-3)", "3-25", "10.1016/S0169-409X(96)00423-1"),
  s("veber2002", "Veber DF, Johnson SR, Cheng HY, Smith BR, Ward KW, Kopple KD", "Molecular properties that influence the oral bioavailability of drug candidates", "J Med Chem", 2002, "45(12)", "2615-2623", "10.1021/jm020017n"),
  s("weininger1988", "Weininger D", "SMILES, a chemical language and information system. 1. Introduction to methodology and encoding rules", "J Chem Inf Comput Sci", 1988, "28(1)", "31-36", "10.1021/ci00057a005"),
  s("bemis1996", "Bemis GW, Murcko MA", "The properties of known drugs. 1. Molecular frameworks", "J Med Chem", 1996, "39(15)", "2887-2893", "10.1021/jm9602928"),
  s("bickerton2012", "Bickerton GR, Paolini GV, Besnard J, Muresan S, Hopkins AL", "Quantifying the chemical beauty of drugs", "Nat Chem", 2012, "4(2)", "90-98", "10.1038/nchem.1243"),
  s("baell2010", "Baell JB, Holloway GA", "New substructure filters for removal of pan assay interference compounds (PAINS) from screening libraries and for their exclusion in bioassays", "J Med Chem", 2010, "53(7)", "2719-2740", "10.1021/jm901137j"),
  s("ertl2000", "Ertl P, Rohde B, Selzer P", "Fast calculation of molecular polar surface area as a sum of fragment-based contributions and its application to the prediction of drug transport properties", "J Med Chem", 2000, "43(20)", "3714-3717", "10.1021/jm000942e"),
  s("wildman1999", "Wildman SA, Crippen GM", "Prediction of physicochemical parameters by atomic contributions", "J Chem Inf Comput Sci", 1999, "39(5)", "868-873", "10.1021/ci990307l"),
  s("rogers2010", "Rogers D, Hahn M", "Extended-connectivity fingerprints", "J Chem Inf Model", 2010, "50(5)", "742-754", "10.1021/ci100050t"),
];

export const SOURCE_MAP: Record<string, Source> = Object.fromEntries(SOURCES.map((x) => [x.id, x]));

export function vancouver(x: Source): string {
  const tail = x.doi ? ` doi:${x.doi}` : x.url ? ` Available from: ${x.url}` : "";
  const loc = x.vol ? `;${x.vol}${x.pages ? `:${x.pages}` : ""}` : "";
  return `${x.authors}. ${x.title}. ${x.journal ?? ""}. ${x.year}${loc}.${tail}`.replace(" .", ".");
}

export const RESEARCH_CUTOFF = "2026-12-11";

/** Software versions checked from PyPI / GitHub release feeds on the research cutoff date. */
export const SOFTWARE_VERSIONS: { name: string; version: string; checked: string; note: string }[] = [
  { name: "AutoDock Vina (PyPI package `vina`)", version: "1.2.7", checked: RESEARCH_CUTOFF, note: "PyPI release; standalone binaries are on the AutoDock-Vina GitHub releases page." },
  { name: "Meeko", version: "0.8.0", checked: RESEARCH_CUTOFF, note: "PyPI and GitHub README; CLI scripts mk_prepare_ligand.py, mk_prepare_receptor.py, mk_export.py." },
  { name: "GNINA", version: "v1.3.3", checked: RESEARCH_CUTOFF, note: "GitHub latest release tag." },
  { name: "RDKit", version: "2026.09.3", checked: RESEARCH_CUTOFF, note: "PyPI / GitHub (CalVer: year.month.patch)." },
  { name: "spyrmsd", version: "0.9.0", checked: RESEARCH_CUTOFF, note: "PyPI." },
  { name: "ProDy", version: "2.6.1", checked: RESEARCH_CUTOFF, note: "PyPI." },
  { name: "GROMACS", version: "2026 series listed on manual site", checked: RESEARCH_CUTOFF, note: "Tutorials use options stable across 2021–2026; consult the release notes of your installed version." },
];
