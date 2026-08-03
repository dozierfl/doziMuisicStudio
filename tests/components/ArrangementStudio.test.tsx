import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ArrangementStudio from "../../app/components/ArrangementStudio";

const content = `Arrangement Overview
Warm R&B production that grows into the final chorus.

Intro
4 bars\nEnergy: 3\nWarm felt piano, no drums.

Energy Curve
Intro: 3
Verse 1: 5
Chorus: 8
Final Chorus: 10

Mix Prep
Target LUFS: -14\nLead vocal always dominant.`;

describe("ArrangementStudio", () => {
  it("requires a completed concept, lyric, and chord chain", () => {
    render(<ArrangementStudio hasSong={false} content="" versions={[]} currentVersionId={null} isLoading={false} onGenerate={() => undefined} onSelectVersion={() => undefined} />);
    expect(screen.getByRole("button", { name: "Generate Arrangement" })).toBeDisabled();
  });

  it("renders the energy curve and sends refinements", () => {
    const onGenerate = vi.fn();
    render(<ArrangementStudio hasSong content={content} versions={[{ id: 1, label: "Original", content }]} currentVersionId={1} isLoading={false} onGenerate={onGenerate} onSelectVersion={() => undefined} />);

    expect(screen.getByLabelText("Arrangement energy curve")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Production direction"), { target: { value: "r-and-b" } });
    fireEvent.click(screen.getByRole("button", { name: "Bigger Chorus" }));
    expect(onGenerate).toHaveBeenCalledWith("r-and-b", "Bigger Chorus");
  });
});
