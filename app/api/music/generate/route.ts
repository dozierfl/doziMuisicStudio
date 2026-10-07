import { NextResponse } from "next/server";
import { getMusicProviderManager } from "../../../lib/music/providerRegistry";
import type { SongGenerationRequest } from "../../../lib/music/types";

export async function POST(request: Request) {
  try {
    const body = await request.json() as SongGenerationRequest & { providerId?: string };
    if (!body.title?.trim() || !body.lyrics?.trim() || !body.style?.trim()) {
      return NextResponse.json({ error: "Title, lyrics, and style are required." }, { status: 400 });
    }
    const task = await getMusicProviderManager().generateSong(body.providerId ?? "kie", body);
    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error("Music generation request failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Song generation failed." }, { status: 500 });
  }
}
