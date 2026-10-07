import { NextResponse } from "next/server";
import { getMusicProviderManager } from "../../../lib/music/providerRegistry";

export async function GET() {
  return NextResponse.json({ providers: getMusicProviderManager().listProviders() });
}
