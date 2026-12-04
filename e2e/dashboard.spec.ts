import { expect, test } from "@playwright/test";
import { openPage } from "./support/navigation";
import {
  ownerAudios,
  playlists,
  TEST_AUDIO_SOURCE,
  testAudio,
  users,
} from "./support/fixture";

test.use({ storageState: users.owner.storageState });

test.beforeEach(async ({ page }) => {
  await openPage(page, "/");
});

test("dashboard lists the user's audios and playlists", async ({ page }) => {
  await expect(
    page.getByText("Your Audio Files", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(testAudio.name)).toBeVisible();
  await expect(page.getByText(ownerAudios.private.name).first()).toBeVisible();

  await expect(page.getByText("Your Playlists", { exact: true })).toBeVisible();
  await expect(page.getByText(playlists.public.name)).toBeVisible();
});

test("uploading an MP3 adds it to the audio list", async ({ page }) => {
  const name = `E2E Upload ${Date.now()}`;
  await page.getByRole("button", { name: "New Audio Upload" }).click();

  await page.locator('input[type="file"]').setInputFiles(TEST_AUDIO_SOURCE);
  await page.getByLabel("Enter a name for your audio").fill(name);
  await page.getByRole("button", { name: "Upload Audio" }).click();

  await expect(page.getByText("Upload successful!")).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByText(name)).toBeVisible();
});

test("uploading a non-MP3 file is rejected", async ({ page }) => {
  await page.getByRole("button", { name: "New Audio Upload" }).click();

  await page.locator('input[type="file"]').setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("not audio"),
  });

  await expect(page.getByText("Please select an MP3 file.")).toBeVisible();
  await expect(page.getByText("Choose an MP3 audio file")).toBeVisible();
  await expect(page.getByText("Selected: notes.txt")).toHaveCount(0);
});

test("creating a playlist adds it to the playlist list", async ({ page }) => {
  const name = `E2E New Playlist ${Date.now()}`;
  await page.getByRole("button", { name: "Create New Playlist" }).click();

  await page.getByLabel("Playlist Name").fill(name);
  await page.getByRole("button", { name: "Create Playlist" }).click();

  await expect(page.getByText(name)).toBeVisible();
});
