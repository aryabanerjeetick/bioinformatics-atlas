import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "BioInformatics Atlas — a 20-volume textbook in progress",
  description:
    "Master architecture, coverage register, verified source register and fully written chapters of a multi-volume textbook on bioinformatics, structural bioinformatics, molecular docking and molecular dynamics.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-7xl px-4 pb-10 pt-4 text-xs text-slate-500">
          Research cutoff 2026-12-11. Figures marked “conceptual” or “synthetic” are illustrations, not data or real screenshots.
          Computational predictions described here are not experimental evidence.
        </footer>
      </body>
    </html>
  );
}
