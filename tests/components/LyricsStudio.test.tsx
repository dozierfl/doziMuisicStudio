import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import LyricsStudio from "../../app/components/LyricsStudio";
import type { CreativeAssetVersion } from "../../app/types/songProject";

const lyrics = `Song Title
Echoes of Nolan

Verse 1
I found your picture by the doorway

Chorus
We can light a fire in the dark`;

const versions: CreativeAssetVersion[] = [
  {
    id: 1,
    label: "Original",
    content: lyrics,
  },
];

describe("LyricsStudio", () => {
  it("requires a concept before generating lyrics", () => {
    render(
      <LyricsStudio
        hasConcept={false}
        lyricsContent=""
        versions={[]}
        currentVersionId={null}
        isLoading={false}
        onGenerate={() => undefined}
        onSelectVersion={() => undefined}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Generate Lyrics" }),
    ).toBeDisabled();
    expect(
      screen.getByText(/Generate a song concept before opening/i),
    ).toBeInTheDocument();
  });

  it("renders lyric sections and generates another version", () => {
    const onGenerate = vi.fn();

    render(
      <LyricsStudio
        hasConcept
        lyricsContent={lyrics}
        versions={versions}
        currentVersionId={1}
        isLoading={false}
        onGenerate={onGenerate}
        onSelectVersion={() => undefined}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Verse 1" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("I found your picture by the doorway"),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Generate New Lyrics Version",
      }),
    );

    expect(onGenerate).toHaveBeenCalledOnce();
  });
});
