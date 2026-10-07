import { NextResponse } from "next/server";
import { getMusicProviderManager } from "../../../lib/music/providerRegistry";
import type { SongCoverRequest } from "../../../lib/music/types";

export async function POST(request: Request) {
  try {
    const body = await request.json() as SongCoverRequest & { providerId?: string };
    if (!body.title?.trim() || !body.lyrics?.trim() || !body.style?.trim()) {
      return NextResponse.json({ error: "Title, lyrics, and style are required." }, { status: 400 });
    }
    if (!body.sourceAudioDataUrl && !body.sourceAudioUrl) {
      return NextResponse.json({ error: "Source audio is required for a cover." }, { status: 400 });
    }
    const task = await getMusicProviderManager().coverSong(body.providerId ?? "kie", body);
    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error("Music cover request failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Cover generation failed." }, { status: 500 });
  }
}
