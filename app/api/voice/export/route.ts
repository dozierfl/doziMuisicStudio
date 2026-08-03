import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json() as Record<string, unknown>;
  if (!body.version || typeof body.version !== "object") return NextResponse.json({ success: false, error: "version is required." }, { status: 400 });
  return NextResponse.json({ success: true, metadata: body.version });
}
