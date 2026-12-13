import { asc, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { instalments, topics } from "@/db/schema";
import { VOLUMES } from "@/data/volumes";
import { WRITTEN } from "@/data/written";
import { FIGURES } from "@/components/figures";
import { SOURCES } from "@/data/sources";

export async function ensureSeed() {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(topics);
  if (n === 0) {
    const rows = VOLUMES.flatMap((v) =>
      v.chapters.map((c) => {
        const w = WRITTEN[c.slug];
        return {
          slug: c.slug,
          volumeNo: v.no,
          chapterNo: c.no,
          name: c.title,
          level: c.level,
          subtopics: w?.subtopics ?? "",
          status: w?.status ?? "not_started",
          practical: w?.practical ?? false,
          figures: w?.figures ?? false,
          refsVerified: !!w,
          exercises: w?.exercises ?? false,
          qc: w?.qc ?? false,
          gaps: w?.gaps ?? "Chapter not yet written.",
        };
      }),
    );
    for (let i = 0; i < rows.length; i += 100) {
      await db.insert(topics).values(rows.slice(i, i + 100)).onConflictDoNothing();
    }
  }
  const [{ k }] = await db.select({ k: sql<number>`count(*)::int` }).from(instalments);
  if (k === 0) {
    await db.insert(instalments).values({
      title: "Instalment 1 — Phase 1 architecture, Phase 2 source register, first full chapters",
      volumeNo: 12,
      chapterNo: 6,
      sectionCompleted:
        "Master architecture (20 volumes, " +
        VOLUMES.reduce((a, v) => a + v.chapters.length, 0) +
        " chapters). Full chapter drafts: Vol I ch1; Vol II ch9; Vol V ch3; Vol IX ch7; Vol X ch4; Vol XI ch1, 2, 4, 5, 6, 7; Vol XII ch6 (draft, commands not yet executed).",
      nextSection:
        "Vol XI ch3 (search algorithms and scoring functions), then Vol XI ch8–18 (flexible, blind/allosteric, covalent/metal/fragment, protein–protein, peptide/antibody, nucleic acids, carbohydrates/lipids, ML docking, special cases, host–pathogen, capstone). Then Vol XII ch1–5, 7. Then Volumes I–IV in order.",
      figuresCompleted: `${Object.keys(FIGURES).length} computed or conceptual SVG figures plus 6 screenshot capture specifications. No real screenshots captured yet.`,
      referencesVerified: `${SOURCES.length} sources; every DOI resolved against Crossref on 2026-12-11.`,
      outstanding:
        "Real screenshots; execution of GROMACS/PyMOL/ChimeraX/PLIP commands; independent scientific review; DOCX/PDF typesetting pipeline; remaining ~" +
        (VOLUMES.reduce((a, v) => a + v.chapters.length, 0) - Object.keys(WRITTEN).length) +
        " chapters.",
    });
  }
}

export async function allTopics() {
  await ensureSeed();
  return db.select().from(topics).orderBy(asc(topics.volumeNo), asc(topics.chapterNo));
}

export async function statusCounts() {
  await ensureSeed();
  return db
    .select({ status: topics.status, n: sql<number>`count(*)::int` })
    .from(topics)
    .groupBy(topics.status);
}

export async function allInstalments() {
  await ensureSeed();
  return db.select().from(instalments).orderBy(desc(instalments.id));
}
