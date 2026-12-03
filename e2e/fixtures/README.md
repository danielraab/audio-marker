# e2e fixtures

`test-audio.mp3` is a 30 s mono tone with a slowly changing volume. It is encoded with the same ffmpeg settings the app uses for uploads (`src/lib/audioReencode.ts`: 44.1 kHz, 128 kbit/s, libmp3lame), so it behaves like real uploaded audio in the browser.

The waveform peaks are generated at setup time by `e2e/support/testAudio.ts` and need no external tools.

To regenerate the MP3 (requires ffmpeg with libmp3lame):

```bash
pnpm exec tsx e2e/fixtures/generateTestAudioWav.ts /tmp/test-audio.wav
ffmpeg -y -i /tmp/test-audio.wav -ar 44100 -b:a 128k -codec:a libmp3lame e2e/fixtures/test-audio.mp3
```
