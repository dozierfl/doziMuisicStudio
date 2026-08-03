import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import VoiceStudio from "../../app/components/VoiceStudio";

const voice = { id: "soul-female", providerId: "dozi-demo", name: "Soul Female", gender: "Female", genre: ["Soul"], vocalRange: "Mezzo-soprano", energy: 7, brightness: 6, warmth: 9, notes: "Warm and expressive.", previewAvailable: true };

afterEach(() => vi.restoreAllMocks());

describe("VoiceStudio", () => {
  it("loads voices and sends section performance controls", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ voices: [voice] }) }));
    const onGenerate = vi.fn();
    render(<VoiceStudio hasLyrics hasArrangement lyrics="Chorus\nWe can light a fire" chords="Key\nG Major" arrangement="Tempo: 88 BPM" asset={{ currentVersionId: null, versions: [] }} isLoading={false} onGenerate={onGenerate} onSelect={() => undefined} onUpdate={() => undefined} onDelete={() => undefined} />);
    await waitFor(() => expect(screen.getByRole("button", { name: /Soul Female/ })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Generate section"), { target: { value: "chorus" } });
    fireEvent.change(screen.getByLabelText("Emotion"), { target: { value: "88" } });
    fireEvent.click(screen.getByRole("button", { name: "Generate Vocal" }));
    expect(onGenerate).toHaveBeenCalledWith(voice, "chorus", expect.objectContaining({ emotion: 88 }), undefined);
  });
});
