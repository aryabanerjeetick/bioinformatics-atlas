import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { topics } from "@/db/schema";

const STATUS_KEYS = ["not_started", "in_progress", "covered_theoretically", "practical_completed", "scientifically_reviewed", "finalised"];
const FLAGS = ["practical", "figures", "refsVerified", "exercises", "qc"] as const;

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "invalid json" }, { status: 400 });

  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.status === "string") {
    if (!STATUS_KEYS.includes(body.status)) return NextResponse.json({ error: "bad status" }, { status: 400 });
    set.status = body.status;
  }
  for (const f of FLAGS) if (typeof body[f] === "boolean") set[f] = body[f];
  if (typeof body.gaps === "string") set.gaps = body.gaps.slice(0, 2000);

  const res = await db.update(topics).set(set).where(eq(topics.id, n)).returning({ id: topics.id });
  if (!res.length) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
