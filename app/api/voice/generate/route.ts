import { NextResponse } from "next/server";
import { getVoiceProvider } from "../../../lib/voice/providerRegistry";
import { DEFAULT_VOCAL_SETTINGS, type VocalSection, type VocalSettings } from "../../../types/voice";

const SECTIONS: VocalSection[] = ["full-song", "verse", "chorus", "bridge", "outro"];
const SETTING_KEYS: Array<keyof VocalSettings> = ["expression", "emotion", "aggressiveness", "breathiness", "pitchStability", "vibrato", "timing", "dynamics", "pronunciation"];

function isSettings(value: unknown): value is VocalSettings {
  if (!value || typeof value !== "object") return false;
  return SETTING_KEYS.every((key) => typeof (value as Record<string, unknown>)[key] === "number" && Number((value as Record<string, unknown>)[key]) >= 0 && Number((value as Record<string, unknown>)[key]) <= 100);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; } catch { return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 }); }
  const voiceId = typeof body.voiceId === "string" ? body.voiceId.trim() : "";
  const lyrics = typeof body.lyrics === "string" ? body.lyrics.trim() : "";
  const arrangement = typeof body.arrangement === "string" ? body.arrangement.trim() : "";
  const section = body.section as VocalSection;
  if (!voiceId || !lyrics || !arrangement) return NextResponse.json({ success: false, error: "voiceId, lyrics, and arrangement are required." }, { status: 400 });
  if (!SECTIONS.includes(section)) return NextResponse.json({ success: false, error: "section is not supported." }, { status: 400 });
  const settings = body.settings ?? DEFAULT_VOCAL_SETTINGS;
  if (!isSettings(settings)) return NextResponse.json({ success: false, error: "Every vocal setting must be between 0 and 100." }, { status: 400 });
  try {
    const provider = getVoiceProvider(typeof body.providerId === "string" ? body.providerId : undefined);
    const sourceAudioDataUrl = typeof body.sourceAudioDataUrl === "string" ? body.sourceAudioDataUrl : undefined;
    const audio = await provider.generateVocals({ voiceId, lyrics, arrangement, section, settings, sourceAudioDataUrl });
    return NextResponse.json({ success: true, audio, demo: provider.isDemo });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Voice generation failed." }, { status: 502 });
  }
}
