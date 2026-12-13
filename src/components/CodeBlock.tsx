"use client";

import { useRef, useState, type ReactNode } from "react";

export default function CodeBlock({ children, lang }: { children: ReactNode; lang?: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  async function copy() {
    const text = ref.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="codeblock">
      <div className="codebar">
        <span>{lang || "text"}</span>
        <button type="button" onClick={copy} aria-label="Copy code to clipboard">
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre ref={ref}>{children}</pre>
    </div>
  );
}
