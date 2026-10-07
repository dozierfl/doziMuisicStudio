import { describe, expect, it, vi } from "vitest";

import { KieMusicProvider } from "../../app/lib/music/kieProvider";
import { MusicProviderManager } from "../../app/lib/music/MusicProviderManager";
import type { MusicProvider } from "../../app/lib/music/types";

describe("KieMusicProvider", () => {
  it("submits custom lyrics and production direction to Kie.ai", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { taskId: "task-123" } }), { status: 200 }));
    const provider = new KieMusicProvider("secret", fetcher);
    const task = await provider.generateSong({ title: "Neon Home", lyrics: "[Verse]\nCome home", style: "warm soul", instrumental: false, model: "V6", vocalGender: "f" });
    expect(task).toEqual({ taskId: "task-123", providerId: "kie", status: "queued" });
    const [, options] = fetcher.mock.calls[0];
    expect(JSON.parse(String(options.body))).toMatchObject({ model: "ai-music-api/generate", input: { title: "Neon Home", prompt: "[Verse]\nCome home", style: "warm soul", custom_mode: true, instrumental: false, model: "V6", vocal_gender: "f" } });
  });

  it("normalizes completed tracks from the asynchronous task response", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { status: "SUCCESS", resultJson: JSON.stringify({ response: { sunoData: [{ id: "audio-1", title: "Neon Home", audio_url: "https://cdn.example/song.mp3", duration: 201 }] } }) } }), { status: 200 }));
    const status = await new KieMusicProvider("secret", fetcher).getTaskStatus("task-123");
    expect(status.status).toBe("complete");
    expect(status.tracks?.[0]).toMatchObject({ id: "audio-1", title: "Neon Home", audioUrl: "https://cdn.example/song.mp3", durationSeconds: 201 });
  });
});

describe("MusicProviderManager", () => {
  it("keeps vendor selection outside the rest of the application", () => {
    const provider = { id: "future", name: "Future Provider", configured: true, capabilities: ["generate"], generateSong: vi.fn(), coverSong: vi.fn(), getTaskStatus: vi.fn() } as MusicProvider;
    const manager = new MusicProviderManager().register(provider);
    expect(manager.listProviders()).toEqual([{ id: "future", name: "Future Provider", configured: true, capabilities: ["generate"] }]);
  });
});
