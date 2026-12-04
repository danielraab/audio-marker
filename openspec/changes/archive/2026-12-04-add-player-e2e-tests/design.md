## Context

The player (`AudioPlayer.tsx`) uses WaveSurfer 7 with the MediaElement backend. Seeking sets `currentTime` on a detached `<audio>` element. The audio comes from `/api/audio/[id]/file`, and in production the service worker (`public/sw.js`) caches it.

Investigation for this change:
- `v0.10.0` (Next.js 16.3.8) sends `Content-Length`. `v0.10.1` and `master` (Next.js 16.5.0) send the same route's response chunked without it. Bumping only `next` to 16.5.0 in `v0.10.0` reproduces the problem. Bumping only `@sentry/nextjs` does not.
- The route ignores `Range`. Without a length, Chrome treats the file as not seekable (`seekable` is empty) and buffers only about 2 s before playback. Seeks beyond the buffered range snap back.
- This applies both on a first visit and when the service worker serves its cached copy (a 200 without length).
- In `next dev` the service worker never caches. Only a production build matches what users get.

## Goals / Non-Goals

**Goals:**
- Reproduce the reported bug deterministically, as users see it: Android, cached audio.
- Cover cursor placement, point markers and section playback on desktop and touch.
- Make the suite runnable locally and in CI without external audio tools.

**Non-Goals:**
- Fixing the file route. That is a follow-up change, which also adds the required CI job.
- iOS/Safari coverage. WebKit needs extra system dependencies, and the report is about Android.

## Decisions

- **Playwright** as the e2e runner (see `docs/decisions/0002-playwright-e2e-tests.md`). It has built-in device emulation (touch), service worker control and a `webServer` lifecycle.
- **Production build by default.** The `webServer` command runs `tsx e2e/prepare.ts && next build && next start -p 3100`. `E2E_SERVER=dev` switches to `next dev` for quick iteration on test code only.
- **Isolated fixture.** `e2e/prepare.ts` recreates `data/e2e.sqlite` via `prisma db push` and seeds it with Prisma. It only sets fields shared by older schemas, so the harness also runs on old tags for bisecting. The file route reads from `<cwd>/data/uploads`, so the test files use an `e2e-` prefix there.
- **Committed MP3 fixture.** A generated WAV gave an infinite duration when streamed and so behaved unlike real uploads. The MP3 is encoded with the app's own re-encode settings (LAME writes an Info header with the frame count). The WAV generator stays as its documented source, and the peaks are generated in code.
- **Visit types as a test dimension.**
  - First visit: `serviceWorkers: "block"`, so the audio always comes from the network.
  - Returning visit: load the page, wait until the service worker controls it and holds the audio in Cache Storage, then reload.
  Both are deterministic. Earlier attempts without this split were flaky because it depended on timing whether the service worker served the request.
- **Sign-in without a sign-in flow.** Magic links would need a mail catcher, and passkeys or Authentik are not usable in CI. `e2e/support/sessions.ts` inserts a session row and writes a Playwright storage state with the matching cookie:
  - Auth.js (up to v0.10.x): `authjs.session-token` = raw token.
  - Better Auth: `better-auth.session_token` = `token.base64(HMAC-SHA256(secret, token))`, URL-encoded.
  The variant is detected from the Prisma schema (`Session.token` vs `sessionToken`), so the same harness runs on old and new releases. Sign-out uses its own user, so it does not end the sessions other tests use.
- **One fixture entity per mutating spec.** Separate audios are seeded for renaming, stored markers and adding to a playlist, plus an empty playlist to add to. Specs never depend on each other's changes. New names (upload, new playlist) carry a timestamp.
- **App specs run on desktop only.** Touch coverage stays on the player, where it matters. The Android project only matches `audio-player.spec.ts`.
- **Wait for hydration.** `openPage` waits for network idle after navigating. Server-rendered buttons are visible before React attaches their handlers, and early clicks are silently lost.
- **Assertions on what the user sees:** the displayed current time, the cursor position in WaveSurfer's open shadow DOM and the status chip. No app code changes and no test IDs.
- **Waveform target at 15 s.** On the Pixel 7 viewport the zoomed waveform (20 px/s) scrolls, so the target must be inside the initially visible part. It also lies beyond what the browser buffers by itself (about 8 s after playing for a while), so a non-seekable file reliably fails.

## Risks / Trade-offs

- [Production build makes a run slower, about 1 min extra] → accepted for realism. Dev mode is available for test authoring.
- [Timing-based checks (playback advancing, section looping)] → generous ranges, polling, one retry in CI.
- [Point-marker test at 5 s passes even on master because 5 s is inside the auto-buffered range] → kept as a functional check. The 15 s waveform and 12 s section tests cover the regression.
- [The upload hint for non-MP3 files is never shown: `CreateAudioForm` sets `message` without `status`, and the hint only renders with a status] → the spec asserts that the file is not taken over. The missing hint is a separate bug.
- [Local machines without Chromium system libraries] → `sudo pnpm exec playwright install-deps chromium`, documented in TESTING.md.
