/**
 * Deterministic test audio: the source WAV of `e2e/fixtures/test-audio.mp3`
 * and the matching peaks, generated in code so setup needs no audiowaveform.
 */

const SAMPLE_RATE = 8000;
const TONE_HZ = 220;
const PEAKS_PER_SECOND = 50;

const amplitudeAt = (seconds: number) =>
  0.3 + 0.6 * Math.abs(Math.sin((seconds * Math.PI) / 4));

const sampleAt = (index: number) => {
  const seconds = index / SAMPLE_RATE;
  return amplitudeAt(seconds) * Math.sin(2 * Math.PI * TONE_HZ * seconds);
};

export function createWav(durationSeconds: number): Buffer {
  const sampleCount = durationSeconds * SAMPLE_RATE;
  const dataSize = sampleCount * 2;
  const wav = Buffer.alloc(44 + dataSize);

  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < sampleCount; i++) {
    wav.writeInt16LE(Math.round(sampleAt(i) * 32767), 44 + i * 2);
  }
  return wav;
}

/** Same shape as `PeaksData` in `src/lib/peaks.ts`. */
export function createPeaks(durationSeconds: number) {
  const bucketSize = SAMPLE_RATE / PEAKS_PER_SECOND;
  const length = durationSeconds * PEAKS_PER_SECOND;
  const peaks = Array.from({ length }, (_, bucket) =>
    Number(amplitudeAt((bucket * bucketSize) / SAMPLE_RATE).toFixed(3)),
  );
  return {
    peaks,
    duration: durationSeconds,
    sampleRate: bucketSize,
    length,
  };
}
