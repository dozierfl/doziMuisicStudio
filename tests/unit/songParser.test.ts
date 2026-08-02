import { describe, expect, it } from "vitest";

import { parseSongResponse } from "../../app/components/lib/songParser";

describe("parseSongResponse", () => {
  it("separates a generated song concept into recognized sections", () => {
    const response = `
Song Title
Echoes of Nolan

Genre
Soulful R&B

Mood
Reflective and hopeful

Tempo
74 BPM

Concept
A father and daughter rebuild their relationship.
`.trim();

    const sections = parseSongResponse(response);

    expect(sections).toEqual([
      {
        heading: "Song Title",
        content: "Echoes of Nolan",
      },
      {
        heading: "Genre",
        content: "Soulful R&B",
      },
      {
        heading: "Mood",
        content: "Reflective and hopeful",
      },
      {
        heading: "Tempo",
        content: "74 BPM",
      },
      {
        heading: "Concept",
        content:
          "A father and daughter rebuild their relationship.",
      },
    ]);
  });

  it("recognizes headings and content written on the same line", () => {
    const response = `
Song Title: California Thang
Genre: West Coast Hip-Hop
Mood: Energetic
`.trim();

    const sections = parseSongResponse(response);

    expect(sections).toEqual([
      {
        heading: "Song Title",
        content: "California Thang",
      },
      {
        heading: "Genre",
        content: "West Coast Hip-Hop",
      },
      {
        heading: "Mood",
        content: "Energetic",
      },
    ]);
  });

  it("converts LaTeX arrow text into a visible arrow", () => {
    const response = `
Song Structure
Intro $\\rightarrow$ Verse 1 $\\rightarrow$ Chorus
`.trim();

    const sections = parseSongResponse(response);

    expect(sections[0]).toEqual({
      heading: "Song Structure",
      content: "Intro → Verse 1 → Chorus",
    });
  });

  it("places unrecognized content inside the default Song Concept section", () => {
    const sections = parseSongResponse(
      "A cinematic song about traveling through space.",
    );

    expect(sections).toEqual([
      {
        heading: "Song Concept",
        content:
          "A cinematic song about traveling through space.",
      },
    ]);
  });
});
