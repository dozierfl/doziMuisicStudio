import { describe, expect, it } from "vitest";
import { composeVocals, splitSyllables } from "../../app/lib/vocal-composition/engine";

describe("Vocal Composition Engine", () => {
  it("aligns lyric syllables to pitches and timing", () => {
    const composition = composeVocals({ lyrics: "Verse 1\nI found your picture\n\nChorus\nWe can light a fire in the dark", chords: "Key\nG Major", arrangement: "Tempo: 92 BPM" });
    expect(composition.key).toBe("G Major");
    expect(composition.tempo).toBe(92);
    expect(composition.parts.find((part) => part.role === "lead")?.notes[0]).toMatchObject({ lyric: "i", startBeat: 0, midiNote: expect.any(Number), noteName: expect.any(String) });
    expect(composition.parts.find((part) => part.role === "harmony-high")?.notes.length).toBeGreaterThan(0);
    expect(composition.guideAudioDataUrl).toMatch(/^data:audio\/wav;base64,UklGR/);
  });

  it("splits common words into singable units", () => {
    expect(splitSyllables("fire").length).toBeGreaterThan(0);
    expect(splitSyllables("emotion").length).toBeGreaterThan(1);
  });
});
