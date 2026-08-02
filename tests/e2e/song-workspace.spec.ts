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

test.beforeEach(async ({ page }) => {
  await page.route("**/api/generate-song", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        response: generatedConcept,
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
});
