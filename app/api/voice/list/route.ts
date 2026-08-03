import { NextResponse } from "next/server";
import { getVoiceProviders } from "../../../lib/voice/providerRegistry";

export async function GET() {
  const providers = getVoiceProviders();
  const voices = (await Promise.all(providers.map((provider) => provider.listVoices()))).flat();
  return NextResponse.json({ success: true, providers: providers.map(({ id, name, isDemo }) => ({ id, name, isDemo })), voices });
}
