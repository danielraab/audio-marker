import { expect, test } from "@playwright/test";
import { pointMarker, sectionMarker, testAudio } from "./support/fixture";
import { ListenPage, type Visit } from "./support/ListenPage";

const visits: Visit[] = ["first-visit", "uncached-visit", "returning-visit"];
/**
 * Inside the initially visible waveform on a phone viewport, and beyond what
 * the browser buffers on its own (so a non-seekable file fails the test).
 */
const waveformTarget = 15;

for (const visit of visits) {
  test.describe(`listen page (${visit})`, () => {
    if (visit === "first-visit") test.use({ serviceWorkers: "block" });

    let player: ListenPage;

    test.beforeEach(async ({ page, hasTouch }) => {
      player = new ListenPage(page, testAudio.durationSeconds, hasTouch);
      await player.goto(testAudio.id, visit);
    });

    test("play advances the current time and pause stops it", async () => {
      await player.play();
      await player.expectCurrentTimeBetween(2, 5);

      await player.pause();
      const pausedAt = await player.currentTime();
      await player.page.waitForTimeout(1_500);
      expect(await player.currentTime()).toBe(pausedAt);
    });

    test("pressing the waveform while paused moves the cursor and current time", async () => {
      await player.pressWaveformAt(waveformTarget);

      await player.expectCurrentTimeBetween(
        waveformTarget - 1,
        waveformTarget + 1,
      );
      await expect
        .poll(() => player.cursorFraction())
        .toBeCloseTo(waveformTarget / testAudio.durationSeconds, 1);
      await expect(player.status).toContainText("Paused");
    });

    test("pressing the waveform while playing continues from that position", async () => {
      await player.play();

      await player.pressWaveformAt(waveformTarget);

      await player.expectCurrentTimeBetween(waveformTarget, waveformTarget + 3);
      await expect(player.status).toContainText("Playing");
    });

    test("selecting a point marker moves the current time to it", async () => {
      await player.press(player.markerEntry(pointMarker.label));

      await player.expectCurrentTimeBetween(
        pointMarker.timestamp,
        pointMarker.timestamp + 1,
      );
    });

    test("selecting a section plays it from its start and loops within it", async () => {
      const { timestamp: start, endTimestamp: end } = sectionMarker;

      await player.press(player.markerEntry(sectionMarker.label));

      await expect(player.status).toContainText("Playing");
      await player.expectCurrentTimeBetween(start, end);

      // Play past the section end: playback must jump back to its start.
      await player.page.waitForTimeout((end - start + 1) * 1_000);
      await expect(player.status).toContainText("Playing");
      await player.expectCurrentTimeBetween(start, end);
    });

    test("double-clicking a section on the waveform plays the section", async () => {
      await player.sectionRegion(sectionMarker.id).dblclick();

      await expect(player.status).toContainText("Playing");
      await player.expectCurrentTimeBetween(
        sectionMarker.timestamp,
        sectionMarker.endTimestamp,
      );
    });
  });
}
