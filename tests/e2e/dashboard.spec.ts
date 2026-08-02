import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    window.localStorage.clear();
  });

  await page.reload();
});

test("creates, preserves, opens, and deletes song projects", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", {
      name: "Dozi Music Studio",
    }),
  ).toBeVisible();

  await page
    .getByRole("button", {
      name: /New Song Project|Create Song Project/,
    })
    .first()
    .click();

  await expect(page).toHaveURL(/\/create-song\?id=/);

  await expect(
    page.getByText("Current project"),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "Untitled Song",
    }),
  ).toBeVisible();

  await page.getByRole("link", {
    name: "Project Dashboard",
  }).click();

  await expect(page).toHaveURL("/");

  await expect(
    page.getByRole("heading", {
      name: "Untitled Song",
    }),
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Open Project",
  }).click();

  await expect(page).toHaveURL(/\/create-song\?id=/);

  await page.getByRole("link", {
    name: "Project Dashboard",
  }).click();

  page.once("dialog", async (dialog) => {
    await dialog.accept();
  });

  await page.getByRole("button", {
    name: /Delete Untitled Song/,
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Create your first song project",
    }),
  ).toBeVisible();
});