import { NextResponse } from "next/server";
import { getVoiceProviderManager } from "../../../lib/voice/providerRegistry";

export async function GET() {
  const manager = getVoiceProviderManager();
  const providers = manager.listProviders();
  const voices = await manager.listVoices();
  return NextResponse.json({ success: true, providers: providers.map(({ id, name, isDemo }) => ({ id, name, isDemo })), voices });
}
