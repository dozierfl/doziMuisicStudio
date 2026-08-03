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

  it("builds advanced genre-aware harmony prompts from concept and lyrics", () => {
    const prompts = createGenerationPrompts({
      generationType: "chords",
      songIdea: "A reflective soul song.",
      currentConcept: "A soulful R&B reconciliation song in a hopeful mood.",
      currentLyrics: "Verse 1\nI found your picture by the doorway",
      chordComplexity: "advanced",
      harmonyStyle: "r-and-b",
    });

    expect(prompts.artifactName).toBe("chord progression");
    expect(prompts.requiredHeadings).toContain("Roman Numeral Analysis");
    expect(prompts.requiredHeadings).toContain("Why It Works");
    expect(prompts.systemPrompt).toContain("Requested complexity: Advanced");
    expect(prompts.systemPrompt).toContain("Requested harmonic style: R&B");
    expect(prompts.userPrompt).toContain("ACTIVE LYRICS");
    expect(prompts.userPrompt).toContain(
      "I found your picture by the doorway",
    );
  });

  it("builds a complete producer arrangement prompt", () => {
    const prompts = createGenerationPrompts({
      generationType: "arrangement",
      songIdea: "A reflective soul song.",
      currentConcept: "Soulful and hopeful.",
      currentLyrics: "Verse 1\nI found your picture",
      currentChords: "Verse\n| Am7 | Fmaj7 |",
      currentArrangement: "Chorus\nFull drums and wide guitars.",
      arrangementStyle: "r-and-b",
      revisionInstruction: "Bigger Chorus",
    });

    expect(prompts.artifactName).toBe("arrangement");
    expect(prompts.requiredHeadings).toContain("Energy Curve");
    expect(prompts.requiredHeadings).toContain("Mix Prep");
    expect(prompts.requiredHeadings).toContain("Production Score");
    expect(prompts.systemPrompt).toContain("R&B");
    expect(prompts.userPrompt).toContain("Bigger Chorus");
    expect(prompts.userPrompt).toContain("ACTIVE CHORD PLAN");
    expect(prompts.userPrompt).toContain("REFINE THIS VERSION");
  });
});
