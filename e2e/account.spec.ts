import { expect, test } from "@playwright/test";
import { openPage } from "./support/navigation";
import { users } from "./support/fixture";

test.describe("signed in as a regular user", () => {
  test.use({ storageState: users.owner.storageState });

  test("profile page is available", async ({ page }) => {
    await openPage(page, "/profile");

    await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  });

  test("admin settings redirect to the dashboard", async ({ page }) => {
    await openPage(page, "/settings");

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Admin Settings")).toHaveCount(0);
  });
});

test.describe("signed in as admin", () => {
  test.use({ storageState: users.admin.storageState });

  test("settings list the registered users", async ({ page }) => {
    await openPage(page, "/settings");
    await expect(page.getByText("Admin Settings")).toBeVisible();

    await page.getByRole("tab", { name: "Users" }).click();

    await expect(page.getByText("Registered Users")).toBeVisible();
    await expect(page.getByText(users.owner.email)).toBeVisible();
  });
});

test.describe("signing out", () => {
  test.use({ storageState: users.signOut.storageState });

  test("signing out shows the public landing page", async ({ page }) => {
    await openPage(page, "/");
    await expect(
      page.getByText("Your Audio Files", { exact: true }),
    ).toBeVisible();

    await page.getByRole("navigation").getByRole("button").last().click();
    await page.getByRole("menuitem", { name: "Sign Out" }).click();

    await expect(
      page.getByRole("heading", { name: "Upload your audio file" }),
    ).toBeVisible();
    await expect(
      page.getByText("Your Audio Files", { exact: true }),
    ).toHaveCount(0);
  });
});
