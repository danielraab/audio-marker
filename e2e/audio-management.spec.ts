import { expect, test } from "@playwright/test";
import { openPage, reloadPage } from "./support/navigation";
import { ownerAudios, testAudio, users } from "./support/fixture";

test.use({ storageState: users.owner.storageState });

test("the owner can listen to a private audio", async ({ page }) => {
  await openPage(page, `/audios/${ownerAudios.private.id}/listen`);

  await expect(page.getByText(ownerAudios.private.name).first()).toBeVisible();
  await expect(
    page.getByText("This element is private and can only be accessed by you."),
  ).toBeVisible();
});

test("renaming an audio is saved", async ({ page }) => {
  const newName = "E2E Renamed Audio";
  await openPage(page, `/audios/${ownerAudios.rename.id}/edit`);

  await page.getByLabel("Audio Name").fill(newName);
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText(`Audio Settings - ${newName}`)).toBeVisible();

  await reloadPage(page);
  await expect(page.getByLabel("Audio Name")).toHaveValue(newName);
});

test("stored markers can be added and deleted", async ({ page }) => {
  const label = "E2E Stored Marker";
  await openPage(page, `/audios/${ownerAudios.markers.id}/edit`);
  await expect(
    page.getByText("No markers added yet", { exact: false }),
  ).toBeVisible();

  await page.getByPlaceholder("Marker label (optional)").fill(label);
  await page.getByRole("button", { name: /^Add at / }).click();
  const marker = page.getByRole("button", { name: label });
  await expect(marker).toBeVisible();

  await reloadPage(page);
  await expect(marker).toBeVisible();

  await page.getByRole("button", { name: "Delete marker" }).click();
  await expect(marker).toHaveCount(0);
  await expect(
    page.getByText("No markers added yet", { exact: false }),
  ).toBeVisible();
});

test("audio statistics are shown", async ({ page }) => {
  await openPage(page, `/audios/${testAudio.id}/statistics`);

  await expect(
    page.getByText(`Statistics - ${testAudio.name}`, { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Total Listens")).toBeVisible();
});
