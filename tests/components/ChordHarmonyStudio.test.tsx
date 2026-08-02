import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ChordHarmonyStudio from "../../app/components/ChordHarmonyStudio";
import type { CreativeAssetVersion } from "../../app/types/songProject";

const chordContent = `Key
G Major

Verse
| Gmaj7 | Em7 | Cadd9 | D13 |

Why It Works
The verse balances warmth and forward motion.`;

const versions: CreativeAssetVersion[] = [
  {
    id: 1,
    label: "R&B · Advanced",
    content: chordContent,
  },
];

describe("ChordHarmonyStudio", () => {
  it("requires both a concept and lyrics", () => {
    render(
      <ChordHarmonyStudio
        hasConcept
        hasLyrics={false}
        chordContent=""
        versions={[]}
        currentVersionId={null}
        isLoading={false}
        onGenerate={() => undefined}
        onSelectVersion={() => undefined}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Generate Chords" }),
    ).toBeDisabled();
    expect(screen.getByText(/concept and lyrics before/i)).toBeInTheDocument();
  });

  it("generates with the selected complexity and style", () => {
    const onGenerate = vi.fn();

    render(
      <ChordHarmonyStudio
        hasConcept
        hasLyrics
        chordContent={chordContent}
        versions={versions}
        currentVersionId={1}
        isLoading={false}
        onGenerate={onGenerate}
        onSelectVersion={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "Advanced" }));
    fireEvent.change(screen.getByLabelText("Harmonic style"), {
      target: { value: "r-and-b" },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Generate New Chord Version",
      }),
    );

    expect(onGenerate).toHaveBeenCalledWith("advanced", "r-and-b");
    expect(
      screen.getByText("| Gmaj7 | Em7 | Cadd9 | D13 |"),
    ).toBeInTheDocument();
  });
});
