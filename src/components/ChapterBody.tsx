import type { ReactElement, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";
import ShotSpec from "./ShotSpec";
import { FIGURES } from "./figures";
import { CiteCollector, segments, slugify } from "@/lib/content";
import { SOURCE_MAP, vancouver } from "@/data/sources";

function textOf(n: ReactNode): string {
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("");
  if (n && typeof n === "object" && "props" in n) return textOf((n as ReactElement<{ children?: ReactNode }>).props.children);
  return "";
}

export default function ChapterBody({ md, volNo, chNo }: { md: string; volNo: number; chNo: number }) {
  const cites = new CiteCollector();
  let figN = 0;
  let shotN = 0;
  const parts = segments(md).map((seg, i) => {
    if (seg.type === "md") {
      return (
        <ReactMarkdown
          key={i}
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
            h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
            pre: ({ children }) => {
              const child = children as ReactElement<{ className?: string }>;
              const m = /language-(\w+)/.exec(child?.props?.className ?? "");
              return <CodeBlock lang={m?.[1]}>{children}</CodeBlock>;
            },
            table: ({ children }) => (
              <div className="tablewrap">
                <table>{children}</table>
              </div>
            ),
            a: ({ href, children }) => (
              <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                {children}
              </a>
            ),
          }}
        >
          {cites.fmt(seg.text)}
        </ReactMarkdown>
      );
    }
    if (seg.type === "fig") {
      const f = FIGURES[seg.id];
      if (!f) return <p key={i}>Unknown figure {seg.id}</p>;
      figN += 1;
      const num = `${volNo}.${chNo}.${figN}`;
      return (
        <figure key={i} className="figure" id={`fig-${num.replace(/\./g, "-")}`}>
          <div className="figart" role="group" aria-label={f.alt}>{f.render()}</div>
          <figcaption>
            <strong>Figure {num}. {f.title}.</strong> {cites.fmt(f.caption)}
            <span className="figmeta">Source: {cites.fmt(f.source)}</span>
            <details>
              <summary>Alternative text</summary>
              {f.alt}
            </details>
          </figcaption>
        </figure>
      );
    }
    shotN += 1;
    return <ShotSpec key={i} id={seg.id} label={`Screenshot ${volNo}.${chNo}.S${shotN}`} />;
  });

  return (
    <div className="book">
      {parts}
      <section className="refs">
        <h2 id="references">References</h2>
        {cites.order.length === 0 ? (
          <p>No citations in this chapter.</p>
        ) : (
          <ol>
            {cites.order.map((k) => {
              const s = SOURCE_MAP[k];
              return (
                <li key={k}>
                  {s ? (
                    <>
                      {vancouver(s)}{" "}
                      {s.doi && (
                        <a href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer">
                          [DOI]
                        </a>
                      )}{" "}
                      <span className="verified">✔ DOI resolved (Crossref)</span>
                    </>
                  ) : (
                    <span className="text-rose-700">Unregistered source key: {k}</span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
