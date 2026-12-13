import { NextResponse } from "next/server";
import { db } from "@/db";
import { instalments } from "@/db/schema";
import { allInstalments } from "@/lib/register";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await allInstalments());
}

const str = (v: unknown, max = 3000) => (typeof v === "string" ? v.slice(0, max) : "");
const int = (v: unknown) => (typeof v === "number" && Number.isInteger(v) ? v : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : null);

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || !str(b.title).trim()) return NextResponse.json({ error: "title required" }, { status: 400 });
  const [row] = await db
    .insert(instalments)
    .values({
      title: str(b.title, 300),
      volumeNo: int(b.volumeNo),
      chapterNo: int(b.chapterNo),
      sectionCompleted: str(b.sectionCompleted),
      nextSection: str(b.nextSection),
      figuresCompleted: str(b.figuresCompleted),
      referencesVerified: str(b.referencesVerified),
      outstanding: str(b.outstanding),
    })
    .returning();
  return NextResponse.json(row, { status: 201 });
}
