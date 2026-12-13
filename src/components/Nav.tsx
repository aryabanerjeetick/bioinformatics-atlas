import Link from "next/link";

const links = [
  ["/architecture", "Architecture"],
  ["/volumes/11", "Docking (Vol XI)"],
  ["/coverage", "Coverage register"],
  ["/sources", "Source register"],
  ["/instalments", "Instalments"],
  ["/directory", "Software & DB directory"],
  ["/glossary", "Glossary"],
];

export default function Nav() {
  return (
    <nav className="sticky top-0 z-30 border-b border-indigo-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2.5">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-indigo-800">
          🧬 BioInformatics Atlas
        </Link>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
          {links.map(([h, l]) => (
            <Link key={h} href={h} className="hover:text-indigo-700 hover:underline">
              {l}
            </Link>
          ))}
        </div>
        <form action="/search" className="ml-auto">
          <input
            name="q"
            placeholder="Search chapters, glossary, code…"
            className="w-56 rounded-md border border-slate-300 px-3 py-1 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </form>
      </div>
    </nav>
  );
}
