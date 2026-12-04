import { expect, type Locator, type Page } from "@playwright/test";
import { formatTime } from "~/lib/time";

/**
 * How the audio file reaches the browser:
 * - `first-visit`: no service worker yet, the file comes from the network.
 * - `uncached-visit`: the service worker is active but has not cached the file
 *   yet; it caches it in the background while the page plays it.
 * - `returning-visit`: the service worker controls the page and serves the
 *   file from its cache (the usual case for installed/mobile users).
 */
export type Visit = "first-visit" | "uncached-visit" | "returning-visit";

type Position = { x: number; y: number };

/** Page object for the public listen page of a single audio. */
export class ListenPage {
  readonly playButton: Locator;
  readonly pauseButton: Locator;
  readonly status: Locator;
  /** WaveSurfer renders into an open shadow root; Playwright CSS pierces it. */
  readonly waveform: Locator;
  readonly cursor: Locator;
  /** Row with current time and duration; the duration renders once ready. */
  private readonly timeRow: Locator;

  constructor(
    readonly page: Page,
    private readonly durationSeconds: number,
    /** Touch devices tap instead of clicking with a mouse. */
    private readonly isTouch: boolean,
  ) {
    this.playButton = page.getByRole("button", { name: "Play", exact: true });
    this.pauseButton = page.getByRole("button", { name: "Pause", exact: true });
    this.status = page.getByText("Status:").locator("..");
    this.waveform = page.locator('[part="wrapper"]');
    this.cursor = page.locator('[part="cursor"]');
    this.timeRow = page
      .getByText(formatTime(durationSeconds), { exact: true })
      .locator("..");
  }

  async goto(audioId: string, visit: Visit) {
    const url = `/audios/${audioId}/listen`;
    if (visit === "first-visit") {
      await this.page.goto(url);
    } else {
      await this.page.goto("/");
      await this.page.waitForFunction(
        () => !!navigator.serviceWorker?.controller,
      );
      await this.page.goto(url);
      // In an uncached visit this completes while the page holds the file
      // from the network, the case where mixed sources used to break seeking.
      await this.waitUntilAudioCachedByServiceWorker(audioId);
      if (visit === "returning-visit") await this.page.reload();
    }
    await expect(this.timeRow).toBeVisible();
    await expect(this.status).toContainText("Paused");
  }

  private async waitUntilAudioCachedByServiceWorker(audioId: string) {
    await this.page.waitForFunction(async (filePath) => {
      if (!navigator.serviceWorker?.controller) return false;
      for (const name of await caches.keys()) {
        const keys = await (await caches.open(name)).keys();
        if (keys.some((request) => request.url.endsWith(filePath))) {
          return true;
        }
      }
      return false;
    }, `/api/audio/${audioId}/file`);
  }

  async press(target: Locator, position?: Position) {
    if (this.isTouch) await target.tap({ position });
    else await target.click({ position });
  }

  async play() {
    await this.press(this.playButton);
    await expect(this.status).toContainText("Playing");
  }

  async pause() {
    await this.press(this.pauseButton);
    await expect(this.status).toContainText("Paused");
  }

  /** The displayed current playback time in whole seconds. */
  async currentTime(): Promise<number> {
    const text =
      (await this.timeRow.locator("span").first().textContent()) ?? "";
    const [minutes = "0", seconds = "0"] = text.trim().split(":");
    return Number(minutes) * 60 + Number(seconds);
  }

  async expectCurrentTimeBetween(min: number, max: number) {
    await expect
      .poll(() => this.currentTime(), {
        message: `current time within [${min}s, ${max}s]`,
      })
      .toBeGreaterThanOrEqual(min);
    expect(await this.currentTime()).toBeLessThanOrEqual(max);
  }

  /** Clicks or taps the waveform at the position of `seconds`. */
  async pressWaveformAt(seconds: number) {
    const box = await this.waveform.boundingBox();
    if (!box) throw new Error("waveform not rendered");
    await this.press(this.waveform, {
      x: (box.width * seconds) / this.durationSeconds,
      y: box.height / 2,
    });
  }

  /** Horizontal cursor position as a fraction (0..1) of the waveform width. */
  async cursorFraction(): Promise<number> {
    const [cursor, waveform] = await Promise.all([
      this.cursor.boundingBox(),
      this.waveform.boundingBox(),
    ]);
    if (!cursor || !waveform) throw new Error("waveform not rendered");
    return (cursor.x - waveform.x) / waveform.width;
  }

  markerEntry(label: string) {
    return this.page.getByRole("button", { name: label });
  }

  sectionRegion(markerId: string) {
    return this.page.locator(`[part~="app-marker-${markerId}"]`);
  }
}
