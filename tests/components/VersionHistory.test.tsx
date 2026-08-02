import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import VersionHistory from "../../app/components/VersionHistory";
import type { CreativeAssetVersion } from "../../app/types/songProject";

const versions: CreativeAssetVersion[] = [
  {
    id: 1,
    label: "Original",
    content: "Original response",
  },
  {
    id: 2,
    label: "Bigger Chorus",
    content: "Revised response",
  },
];

describe("VersionHistory", () => {
  it("renders every saved version", () => {
    render(
      <VersionHistory
        versions={versions}
        activeVersionId={1}
        isLoading={false}
        onSelectVersion={() => undefined}
      />,
    );

    expect(screen.getByText("Original")).toBeInTheDocument();
    expect(screen.getByText("Bigger Chorus")).toBeInTheDocument();
    expect(screen.getByText("2 versions")).toBeInTheDocument();
  });

  it("identifies the active version", () => {
    render(
      <VersionHistory
        versions={versions}
        activeVersionId={2}
        isLoading={false}
        onSelectVersion={() => undefined}
      />,
    );

    expect(screen.getByText("Currently viewing")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /Version 2 Bigger Chorus Currently viewing/i,
      }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onSelectVersion when a version is selected", () => {
    const onSelectVersion = vi.fn();

    render(
      <VersionHistory
        versions={versions}
        activeVersionId={1}
        isLoading={false}
        onSelectVersion={onSelectVersion}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Version 2 Bigger Chorus/i,
      }),
    );

    expect(onSelectVersion).toHaveBeenCalledWith(versions[1]);
  });
});
