import { describe, expect, it } from "vitest";

import { createGenerationPrompts } from "../../app/api/generate-song/generationPrompts";

describe("createGenerationPrompts", () => {
  it("preserves the existing concept generation contract", () => {
    const prompts = createGenerationPrompts({
      generationType: "concept",
      songIdea: "A reflective soul song.",
    });

    expect(prompts.artifactName).toBe("song concept");
    expect(prompts.requiredHeadings).toContain("Production Notes");
    expect(prompts.userPrompt).toContain("A reflective soul song.");
  });

  it("builds concept revision prompts", () => {
    const prompts = createGenerationPrompts({
      generationType: "concept",
      songIdea: "A reflective soul song.",
      currentConcept: "The current concept",
      revisionInstruction: "Make the chorus bigger",
    });

    expect(prompts.userPrompt).toContain("CURRENT SONG CONCEPT");
    expect(prompts.userPrompt).toContain("Make the chorus bigger");
  });

  it("builds lyrics prompts from the approved concept", () => {
    const prompts = createGenerationPrompts({
      generationType: "lyrics",
      songIdea: "A reflective soul song.",
      currentConcept: "A father reconnects with his daughter.",
    });

    expect(prompts.artifactName).toBe("lyrics");
    expect(prompts.requiredHeadings).toEqual([
      "Song Title",
      "Verse 1",
      "Pre-Chorus",
      "Chorus",
      "Verse 2",
      "Bridge",
      "Final Chorus",
      "Outro",
    ]);
    expect(prompts.userPrompt).toContain("APPROVED SONG CONCEPT");
    expect(prompts.userPrompt).toContain(
      "A father reconnects with his daughter.",
    );
  });
});
