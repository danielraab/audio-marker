/**
 * Writes the source WAV for `test-audio.mp3` (see README.md in this folder).
 * Usage: pnpm exec tsx e2e/fixtures/generateTestAudioWav.ts <output.wav>
 */
import { writeFile } from "node:fs/promises";
import { testAudio } from "../support/fixture";
import { createWav } from "../support/testAudio";

const outputPath = process.argv[2];
if (!outputPath) {
  console.error("Usage: generateTestAudioWav.ts <output.wav>");
  process.exit(1);
}
await writeFile(outputPath, createWav(testAudio.durationSeconds));
