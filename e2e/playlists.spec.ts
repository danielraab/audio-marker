import { expect, test } from "@playwright/test";
import { openPage } from "./support/navigation";
import { ownerAudios, playlists, testAudio, users } from "./support/fixture";

test("a public playlist can be listened to while signed out", async ({
  page,
}) => {
  await openPage(page, `/playlists/${playlists.public.id}/listen`);

  await expect(page.getByText(playlists.public.name).first()).toBeVisible();
  await expect(page.getByText("Public Audios")).toBeVisible();
  await expect(page.getByText(testAudio.name)).toBeVisible();
  await expect(page.getByRole("button", { name: "Play All" })).toBeVisible();
});

test.describe("signed in as owner", () => {
  test.use({ storageState: users.owner.storageState });

  test("an audio can be added to a playlist", async ({ page }) => {
    const candidate = ownerAudios.playlistCandidate.name;
    await openPage(page, `/playlists/${playlists.edit.id}/edit`);
    await expect(page.getByText("Audio Files (0)")).toBeVisible();

    await page.getByRole("button", { name: "Add Audio" }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder("Search audio files...").fill(candidate);
    await dialog.getByRole("button", { name: "Add", exact: true }).click();
    await expect(
      dialog.getByRole("button", { name: "In Playlist" }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).last().click();

    await expect(page.getByText("Audio Files (1)")).toBeVisible();
    await expect(page.getByText(candidate).first()).toBeVisible();
  });
});
