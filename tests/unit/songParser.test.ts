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

  it("separates generated lyrics into song sections", () => {
    const response = `
Verse 1
I found your picture by the doorway

Pre-Chorus
Every mile between us disappears

Chorus
We can light a fire in the dark

Final Chorus
We can build a home inside our hearts
`.trim();

    expect(parseSongResponse(response)).toEqual([
      {
        heading: "Verse 1",
        content: "I found your picture by the doorway",
      },
      {
        heading: "Pre-Chorus",
        content: "Every mile between us disappears",
      },
      {
        heading: "Chorus",
        content: "We can light a fire in the dark",
      },
      {
        heading: "Final Chorus",
        content: "We can build a home inside our hearts",
      },
    ]);
  });

  it("separates a harmony plan into progressions and analysis", () => {
    const response = `
Key
G Major

Harmonic Direction
Warm R&B harmony with smooth voice-leading.

Verse
| Gmaj7 | Em7 | Cadd9 | D13 |

Roman Numeral Analysis
Imaj7 - vi7 - IVadd9 - V13

Why It Works
The dominant extension creates tension before resolving home.
`.trim();

    const sections = parseSongResponse(response);

    expect(sections).toContainEqual({
      heading: "Verse",
      content: "| Gmaj7 | Em7 | Cadd9 | D13 |",
    });
    expect(sections).toContainEqual({
      heading: "Roman Numeral Analysis",
      content: "Imaj7 - vi7 - IVadd9 - V13",
    });
    expect(sections).toContainEqual({
      heading: "Why It Works",
      content:
        "The dominant extension creates tension before resolving home.",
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

  it("keeps section scores inside an energy curve", () => {
    const sections = parseSongResponse(
      "Energy Curve\nIntro: 3\nVerse 1: 5\nFinal Chorus: 10\n\nMix Prep\nTarget LUFS: -14",
    );

    expect(sections).toEqual([
      { heading: "Energy Curve", content: "Intro: 3\nVerse 1: 5\nFinal Chorus: 10" },
      { heading: "Mix Prep", content: "Target LUFS: -14" },
    ]);
  });
});
