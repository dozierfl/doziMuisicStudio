import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import RefinementPanel from "../../app/components/RefinementPanel";

const options = [
  {
    label: "More Emotional",
    instruction: "Make the concept more emotional.",
  },
  {
    label: "Bigger Chorus",
    instruction: "Create a bigger chorus.",
  },
];

describe("RefinementPanel", () => {
  it("renders all refinement options", () => {
    render(
      <RefinementPanel
        options={options}
        isLoading={false}
        revisionType=""
        onRevision={() => undefined}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "More Emotional",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Bigger Chorus",
      }),
    ).toBeInTheDocument();
  });

  it("calls the revision handler with the selected option", () => {
    const onRevision = vi.fn();

    render(
      <RefinementPanel
        options={options}
        isLoading={false}
        revisionType=""
        onRevision={onRevision}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Bigger Chorus",
      }),
    );

    expect(onRevision).toHaveBeenCalledWith(
      "Bigger Chorus",
      "Create a bigger chorus.",
    );
  });

  it("shows Revising on the active refinement", () => {
    render(
      <RefinementPanel
        options={options}
        isLoading
        revisionType="Create a bigger chorus."
        onRevision={() => undefined}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Revising...",
      }),
    ).toBeDisabled();
  });
});
