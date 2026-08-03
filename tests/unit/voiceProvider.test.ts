import { describe, expect, it } from "vitest";
import { demoVoiceProvider } from "../../app/lib/voice/demoProvider";
import { DEFAULT_VOCAL_SETTINGS } from "../../app/types/voice";

describe("demoVoiceProvider", () => {
  it("exposes normalized voice profiles", async () => {
    const voices = await demoVoiceProvider.listVoices();
    expect(voices).toHaveLength(6);
    expect(voices.find((voice) => voice.id === "rnb-female")).toMatchObject({ providerId: "dozi-demo", vocalRange: "Alto" });
  });

  it("generates a valid WAV payload through the provider contract", async () => {
    const result = await demoVoiceProvider.generateVoice({ voiceId: "soul-female", lyrics: "A short line", arrangement: "Verse", section: "verse", settings: DEFAULT_VOCAL_SETTINGS });
    expect(result.mimeType).toBe("audio/wav");
    expect(Buffer.from(result.audioBase64, "base64").subarray(0, 4).toString()).toBe("RIFF");
  });
});
