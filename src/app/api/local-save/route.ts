import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const OVERRIDES_DIR = path.join(process.cwd(), "src", "data", "overrides");

function safeId(id: string) {
  return id.replace(/[^a-zA-Z0-9_-]/g, "");
}

export async function GET(req: NextRequest) {
  const stateId = safeId(req.nextUrl.searchParams.get("stateId") || "");
  if (!stateId) return NextResponse.json({ error: "Missing stateId" }, { status: 400 });

  try {
    const filePath = path.join(OVERRIDES_DIR, `${stateId}.json`);
    const raw = await fs.readFile(filePath, "utf-8");
    return NextResponse.json({ exists: true, data: JSON.parse(raw) });
  } catch {
    return NextResponse.json({ exists: false, data: null });
  }
}

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Local save is dev-only" }, { status: 403 });
  }
  const { stateId, data } = await req.json();
  const id = safeId(stateId || "");
  if (!id || !data) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  await fs.mkdir(OVERRIDES_DIR, { recursive: true });
  const filePath = path.join(OVERRIDES_DIR, `${id}.json`);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  return NextResponse.json({ saved: true, path: `src/data/overrides/${id}.json` });
}

export async function DELETE(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Local delete is dev-only" }, { status: 403 });
  }
  const stateId = safeId(req.nextUrl.searchParams.get("stateId") || "");
  if (!stateId) return NextResponse.json({ error: "Missing stateId" }, { status: 400 });

  try {
    await fs.unlink(path.join(OVERRIDES_DIR, `${stateId}.json`));
  } catch {
    // ignore if file doesn't exist
  }
  return NextResponse.json({ deleted: true });
}
