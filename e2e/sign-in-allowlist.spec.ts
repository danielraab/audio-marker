import { expect, test } from "@playwright/test";
import { openPage } from "./support/navigation";
import { E2E_EMAIL_ALLOWLIST, users } from "./support/fixture";

test.describe("user not on the sign-in allowlist", () => {
  test.use({ storageState: users.notAllowed.storageState });

  test("an existing session is not accepted", async ({ page }) => {
    await openPage(page, "/");

    await expect(
      page.getByRole("heading", { name: "Upload your audio file" }),
    ).toBeVisible();
    await expect(
      page.getByText("Your Audio Files", { exact: true }),
    ).toHaveCount(0);
  });
});

test.describe("admin system settings", () => {
  test.use({ storageState: users.admin.storageState });

  test("show the restricted sign-in allowlist", async ({ page }) => {
    await openPage(page, "/settings");
    await page.getByRole("tab", { name: "System" }).click();

    await expect(page.getByText("Sign-in allowlist")).toBeVisible();
    await expect(page.getByText("Restricted", { exact: true })).toBeVisible();
    await expect(
      page
        .getByRole("list", { name: "Sign-in allowlist" })
        .getByRole("listitem"),
    ).toHaveText([E2E_EMAIL_ALLOWLIST]);
  });
});
