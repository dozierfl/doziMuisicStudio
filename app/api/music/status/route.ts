import { NextResponse } from "next/server";
import { getMusicProviderManager } from "../../../lib/music/providerRegistry";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const providerId = url.searchParams.get("providerId") ?? "kie";
    const taskId = url.searchParams.get("taskId")?.trim();
    if (!taskId) return NextResponse.json({ error: "taskId is required." }, { status: 400 });
    const task = await getMusicProviderManager().getTaskStatus(providerId, taskId);
    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error("Music status request failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not read task status." }, { status: 500 });
  }
}
