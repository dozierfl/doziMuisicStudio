import { NextResponse } from "next/server";
import { getVoiceProviderManager } from "../../../lib/voice/providerRegistry";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const providerId = searchParams.get("providerId");
  const jobId = searchParams.get("jobId");
  if (!providerId || !jobId) return NextResponse.json({ success: false, error: "providerId and jobId are required." }, { status: 400 });
  try { return NextResponse.json({ success: true, generation: await getVoiceProviderManager().getGenerationStatus(providerId, jobId) }); }
  catch (error) { return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Could not fetch generation status." }, { status: 502 }); }
}
