import type { Page } from "@playwright/test";

/**
 * Opens a page and waits until the network is idle, i.e. the client bundle
 * has loaded and React has hydrated. Server-rendered buttons are visible
 * before their handlers are attached; clicking them earlier does nothing.
 */
export async function openPage(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

export async function reloadPage(page: Page) {
  await page.reload();
  await page.waitForLoadState("networkidle");
}
