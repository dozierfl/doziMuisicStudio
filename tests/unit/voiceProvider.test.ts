import { describe, expect, it } from "vitest";
import { demoVoiceProvider } from "../../app/lib/voice/demoProvider";
import { DEFAULT_VOCAL_SETTINGS } from "../../app/types/voice";
import { VoiceProviderManager } from "../../app/lib/voice/VoiceProviderManager";

describe("demoVoiceProvider", () => {
  it("exposes normalized voice profiles", async () => {
    const voices = await demoVoiceProvider.listVoices();
    expect(voices).toHaveLength(6);
    expect(voices.find((voice) => voice.id === "rnb-female")).toMatchObject({ providerId: "dozi-demo", vocalRange: "Alto" });
  });

  it("generates a valid WAV payload through the provider contract", async () => {
    const result = await demoVoiceProvider.generateVocals({ voiceId: "soul-female", lyrics: "A short line", arrangement: "Verse", section: "verse", settings: DEFAULT_VOCAL_SETTINGS });
    expect(result.mimeType).toBe("audio/wav");
    expect(Buffer.from(result.audioBase64, "base64").subarray(0, 4).toString()).toBe("RIFF");
  });

  it("routes operations through the provider manager", async () => {
    const manager = new VoiceProviderManager().register(demoVoiceProvider);
    expect(manager.get("dozi-demo")).toBe(demoVoiceProvider);
    expect(await manager.listVoices()).toHaveLength(6);
    await expect(manager.getGenerationStatus("dozi-demo", "job-1")).resolves.toMatchObject({ jobId: "job-1", status: "success" });
    expect(() => manager.get("missing")).toThrow(/not configured/i);
  });
});
