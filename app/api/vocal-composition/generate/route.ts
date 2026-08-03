import { NextResponse } from "next/server";
import { composeVocals } from "../../../lib/vocal-composition/engine";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; } catch { return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 }); }
  const lyrics = typeof body.lyrics === "string" ? body.lyrics.trim() : ""; const chords = typeof body.chords === "string" ? body.chords.trim() : ""; const arrangement = typeof body.arrangement === "string" ? body.arrangement.trim() : "";
  if (!lyrics || !chords || !arrangement) return NextResponse.json({ success: false, error: "lyrics, chords, and arrangement are required." }, { status: 400 });
  return NextResponse.json({ success: true, composition: composeVocals({ title: typeof body.title === "string" ? body.title : undefined, lyrics, chords, arrangement }) });
}
