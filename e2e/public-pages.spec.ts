import { expect, test } from "@playwright/test";
import { openPage, reloadPage } from "./support/navigation";
import { ownerAudios, testAudio } from "./support/fixture";

test.describe("public pages (signed out)", () => {
  test("landing page introduces the app", async ({ page }) => {
    await openPage(page, "/");

    await expect(
      page.getByRole("heading", { name: "Upload your audio file" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Share your marker" }),
    ).toBeVisible();
  });

  test("sign-in page is reachable", async ({ page }) => {
    await openPage(page, "/signin");

    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });

  test("legal page shows its empty state", async ({ page }) => {
    await openPage(page, "/legal");

    await expect(
      page.getByText("No legal information is currently available."),
    ).toBeVisible();
  });

  test("a private audio is not available", async ({ page }) => {
    const response = await page.goto(
      `/audios/${ownerAudios.private.id}/listen`,
    );

    expect(response?.status()).toBe(404);
    await expect(page.getByText(ownerAudios.private.name)).toHaveCount(0);
  });

  test("browser markers are kept after a reload", async ({ page }) => {
    const label = "E2E Browser Marker";
    await openPage(page, `/audios/${testAudio.id}/listen`);

    await page.getByPlaceholder("Marker label (optional)").fill(label);
    await page.getByRole("button", { name: /^Add at / }).click();
    await expect(page.getByRole("button", { name: label })).toBeVisible();

    await reloadPage(page);
    await expect(page.getByRole("button", { name: label })).toBeVisible();
  });
});
