import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/** Master topic coverage register: one row per chapter (Phase 1 requirement). */
export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 32 }).notNull().unique(),
  volumeNo: integer("volume_no").notNull(),
  chapterNo: integer("chapter_no").notNull(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),
  subtopics: text("subtopics").notNull().default(""),
  status: varchar("status", { length: 32 }).notNull().default("not_started"),
  practical: boolean("practical").notNull().default(false),
  figures: boolean("figures").notNull().default(false),
  refsVerified: boolean("refs_verified").notNull().default(false),
  exercises: boolean("exercises").notNull().default(false),
  qc: boolean("qc").notNull().default(false),
  gaps: text("gaps").notNull().default(""),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/** Instalment log: exact stopping point after each writing session (Phase 3 requirement). */
export const instalments = pgTable("instalments", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  title: text("title").notNull(),
  volumeNo: integer("volume_no"),
  chapterNo: integer("chapter_no"),
  sectionCompleted: text("section_completed").notNull().default(""),
  nextSection: text("next_section").notNull().default(""),
  figuresCompleted: text("figures_completed").notNull().default(""),
  referencesVerified: text("references_verified").notNull().default(""),
  outstanding: text("outstanding").notNull().default(""),
});

export const STATUSES = [
  { key: "not_started", label: "Not yet covered" },
  { key: "in_progress", label: "In progress" },
  { key: "covered_theoretically", label: "Covered theoretically" },
  { key: "practical_completed", label: "Practical tutorial completed" },
  { key: "scientifically_reviewed", label: "Scientifically reviewed" },
  { key: "finalised", label: "Finalised" },
] as const;
