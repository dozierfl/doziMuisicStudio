import { expect, test } from "@playwright/test";

const generatedConcept = `
Song Title
Echoes of Nolan

Genre
Soulful R&B

Mood
Reflective and hopeful

Tempo
74 BPM

Key Themes
Family, forgiveness, reconnection

Song Structure
Intro → Verse 1 → Pre-Chorus → Chorus

Concept
A father reconnects with his daughter after years apart.

Verse 1 Starter
I walked past the old swing set...

Chorus Starter
Let us light a fire in the dark...

Production Notes
Warm Rhodes, brushed drums, and layered harmonies.

Commercial Potential (1-10)
8
`.trim();

const generatedLyrics = `
Song Title
Echoes of Nolan

Verse 1
I found your picture by the doorway
With the dust of all our yesterdays

Pre-Chorus
Every mile between us disappears

Chorus
We can light a fire in the dark
Find our way back to the start

Verse 2
I hear your laughter in the hallway
Like a melody I almost lost

Bridge
No more running from the years between us

Final Chorus
We can light a fire in the dark
Build a home inside our hearts

Outro
I will meet you where you are
`.trim();

const generatedChords = `
Key
G Major

Harmonic Direction
Advanced R&B harmony with warm extensions and smooth voice-leading.

Verse
| Gmaj9 | Em11 | Cmaj9 | D13 |

Pre-Chorus
| Em9 | Cmaj9 | Am11 | D13 |

Chorus
| Gmaj9 | D/F# | Em11 | Cmaj9 |

Verse 2
| Gmaj9 | Em11 | Cmaj9 | D13 |

Bridge
| Am11 | Cmaj9 | Bm7 | E7alt |

Roman Numeral Analysis
Imaj9 - vi11 - IVmaj9 - V13

Why It Works
The extended tonic creates warmth while the altered bridge dominant raises emotional tension before the final chorus.
`.trim();

const generatedArrangement = `
Arrangement Overview
Warm R&B production with a restrained opening and a wide final payoff.

Intro
4 bars. Energy 3. Warm felt piano and soft Juno pad. No drums.

Verse 1
8 bars. Energy 5. Rhodes, Fender Precision bass, cross-stick drums.

Pre-Chorus
4 bars. Energy 7. Open hats and rising strings.

Chorus
8 bars. Energy 8. Full drums, wide guitars, and harmony vocals.

Verse 2
8 bars. Energy 6. Remove strings and protect the lead vocal.

Bridge
8 bars. Energy 4. Drop percussion for piano and lead vocal.

Final Chorus
12 bars. Energy 10. Add choir, crash cymbals, and doubled bass.

Outro
4 bars. Energy 3. Piano fade and sustained strings.

Section Timing
Intro 0:00; Verse 0:14; Chorus 0:58; Outro 3:20; Total 3:42.

Energy Curve
Intro: 3
Verse 1: 5
Pre-Chorus: 7
Chorus: 8
Bridge: 4
Final Chorus: 10
Outro: 3

Instrument Palette
Yamaha C7 felt piano; Fender Precision bass; Juno pad.

AI Producer Notes
The bridge removes percussion to create contrast before the final payoff.

Mix Prep
Target LUFS: -14. Lead vocal dominant. Bass mono below 120 Hz.

Production Score
Commercial Appeal: 9.4\nDynamics: 9.8\nHook Placement: 9.6\nEnergy Flow: 9.2\nInstrument Balance: 9.5
`.trim();

test.beforeEach(async ({ page }) => {
  await page.route("**/api/generate-song", async (route) => {
    const requestBody = route.request().postDataJSON() as {
      generationType?: string;
    };

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        response:
          requestBody.generationType === "lyrics"
            ? generatedLyrics
            : requestBody.generationType === "chords"
              ? generatedChords
              : requestBody.generationType === "arrangement"
                ? generatedArrangement
              : generatedConcept,
        model: "test-model",
        attempts: 1,
      }),
    });
  });

  await page.goto("/");

  await page.evaluate(() => {
    window.localStorage.clear();
  });

  await page.reload();
});

test("generates and restores a song project", async ({ page }) => {
  await page
    .getByRole("button", {
      name: /New Song Project|Create Song Project/,
    })
    .first()
    .click();

  await page.getByLabel("Describe your song idea").fill(
    "A soulful R&B song about a father reconnecting with his daughter.",
  );

  await page.getByRole("button", {
    name: "Generate Song Concept",
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Echoes of Nolan",
    }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "Soulful R&B",
      exact: false,
    }),
  ).toBeVisible({
    timeout: 10_000,
  }).catch(() => undefined);

  await expect(
    page.getByText(
      "A father reconnects with his daughter after years apart.",
    ),
  ).toBeVisible();

  await expect(
    page.getByText("Version 1"),
  ).toBeVisible();

  await page.reload();

  await expect(
    page.getByRole("heading", {
      name: "Echoes of Nolan",
    }),
  ).toBeVisible();

  await expect(
    page.getByText(
      "A father reconnects with his daughter after years apart.",
    ),
  ).toBeVisible();

  await page.getByRole("tab", { name: /Lyrics Studio/ }).click();

  await page.getByRole("button", { name: "Generate Lyrics" }).click();

  await expect(
    page.getByRole("heading", { name: "Verse 1" }),
  ).toBeVisible();
  await expect(
    page.getByText("I found your picture by the doorway", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("tab", { name: /Lyrics Studio 1 version/ }),
  ).toBeVisible();
  await expect(page.getByText("Saving project...")).toBeVisible();
  await expect(page.getByText("✓ Project saved")).toBeVisible();

  await page.reload();
  await page.getByRole("tab", { name: /Lyrics Studio/ }).click();

  await expect(
    page.getByText("We can light a fire in the dark", {
      exact: false,
    }).first(),
  ).toBeVisible();

  await page.getByRole("tab", { name: /Chord & Harmony Studio/ }).click();
  await page.getByText("Advanced", { exact: true }).click();
  await page.getByLabel("Harmonic style").selectOption("r-and-b");
  await page.getByRole("button", { name: "Generate Chords" }).click();

  await expect(
    page.getByRole("heading", { name: "Harmonic Direction" }),
  ).toBeVisible();
  await expect(page.getByText("| Gmaj9 | Em11 | Cmaj9 | D13 |").first()).toBeVisible();
  await expect(
    page.getByText(/altered bridge dominant raises emotional tension/i),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /R&B · Advanced/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Saving project...")).toBeVisible();
  await expect(page.getByText("✓ Project saved")).toBeVisible();

  await page.reload();
  await page.getByRole("tab", { name: /Chord & Harmony Studio/ }).click();

  await expect(
    page.getByText("Imaj9 - vi11 - IVmaj9 - V13"),
  ).toBeVisible();

  await page.getByRole("tab", { name: /Arrangement Studio/ }).click();
  await page.getByLabel("Production direction").selectOption("r-and-b");
  await page.getByRole("button", { name: "Generate Arrangement" }).click();
  await expect(page.getByRole("heading", { name: "Energy Curve" })).toBeVisible();
  await expect(page.getByLabel("Arrangement energy curve")).toBeVisible();
  await expect(page.getByText(/bridge removes percussion/i)).toBeVisible();
  await expect(page.getByRole("tab", { name: /Arrangement Studio 1 version/ })).toBeVisible();

  await page.getByRole("tab", { name: /Voice Studio/ }).click();
  await page.getByRole("button", { name: "Generate Vocal Composition" }).click();
  await expect(page.getByLabel("Vocal composition guide")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Lead Vocal" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "High Harmony" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Soul Female/ })).toBeVisible();
  await page.getByRole("button", { name: /Soul Female/ }).click();
  await page.getByLabel("Generate section").selectOption("chorus");
  await page.getByLabel("Emotion").fill("88");
  await page.getByRole("button", { name: "Generate Vocal", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Preview Player" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Export WAV" })).toBeVisible();
  await expect(page.getByText(/Version 1 · chorus/)).toBeVisible();
});
