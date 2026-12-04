## Why

Since `v0.10.1` users cannot place the playback cursor and sections do not play, most visibly on Android. Next.js 16.5.0 drops the `Content-Length` of `/api/audio/[id]/file`, and the route never served byte ranges although it sends `Accept-Ranges: bytes`. Without a length or ranges the browser cannot seek. The service worker also keeps such length-less responses in its cache, so phones stay broken even after a server fix. The e2e suite from `add-player-e2e-tests` reproduces this: 16 of 24 player specs fail on `master`.

Separately, the upload form never shows its hint for non-MP3 files. The validation sets the message but not the error status, and the message only renders with a status.

## What Changes

- The audio file route serves HTTP byte ranges:
  - `206 Partial Content` with `Content-Range` and `Content-Length` for valid `Range` requests
  - `416` with `Content-Range: bytes */<size>` for unsatisfiable ones
  - `200` with `Content-Length` otherwise
  The file is streamed instead of read into memory.
- The service worker answers audio range requests from its cache with sliced `206` responses. On a cache miss it forwards the request to the network, so playback starts immediately, and caches the complete file in the background. The audio cache is renamed (`audio-marker-audio-v3`), so the broken entries cached since `v0.10.1` are discarded.
- The upload form shows its validation hint ("Please select an MP3 file." / ".mp3 extension") as an error.
- The e2e suite becomes a CI job, and the upload e2e spec asserts the hint.

## Capabilities

### New Capabilities
- `audio-streaming`: how audio files are delivered to the player (byte ranges, service worker caching) so that seeking works on first and returning visits.
- `audio-upload`: client-side validation feedback of the upload form.

### Modified Capabilities
<!-- none: the e2e capabilities are not archived yet; their specs are unaffected -->

## Impact

- `src/app/api/audio/[audioId]/file/route.ts`, new `src/lib/httpRange.ts` (+ unit tests)
- `public/sw.js` (audio handler, cache name)
- `src/app/_components/dashboard/audio/CreateAudioForm.tsx`
- `e2e/dashboard.spec.ts`, `.github/workflows/ci.yml` (e2e job)
- Users get a service worker update prompt once; their audio cache is rebuilt on the next play.
