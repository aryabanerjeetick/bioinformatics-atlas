import { DIRECTORY } from "@/data/directory";

export const metadata = { title: "Software and database directory — BioInformatics Atlas" };

export default function Directory() {
  const groups: [string, typeof DIRECTORY][] = [
    ["Software", DIRECTORY.filter((d) => d.kind === "software")],
    ["Web servers", DIRECTORY.filter((d) => d.kind === "server")],
    ["Databases", DIRECTORY.filter((d) => d.kind === "database")],
  ];
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-slate-900">Software and database directory</h1>
      <p className="mt-2 max-w-3xl text-slate-700">
        {DIRECTORY.length} entries so far. “Access” is a coarse class and licences change: read the current licence on the official site before institutional or commercial use.
        Entries are added as chapters that use them are written.
      </p>
      {groups.map(([name, list]) => (
        <section key={name} className="mt-8">
          <h2 className="text-xl font-bold">{name} <span className="text-sm font-normal text-slate-500">({list.length})</span></h2>
          <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-indigo-50 text-left"><tr><th className="p-2">Name</th><th className="p-2">Area</th><th className="p-2">Access</th><th className="p-2">Notes</th></tr></thead>
              <tbody>
                {list.map((d) => (
                  <tr key={d.name} className="border-t align-top">
                    <td className="p-2 font-semibold"><a href={d.url} target="_blank" rel="noreferrer" className="text-indigo-700 hover:underline">{d.name}</a></td>
                    <td className="p-2">{d.area}</td>
                    <td className="p-2">{d.access}</td>
                    <td className="p-2 text-slate-600">{d.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
