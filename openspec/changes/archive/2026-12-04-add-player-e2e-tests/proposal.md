## Why

On current `master`, users cannot place the playback cursor on the waveform and sections do not play. This is worst on Android Chrome. `v0.10.0` works; `v0.10.1` and `master` do not. `v0.10.1` only seemed to work because the service worker still served audio cached by earlier versions.

The cause is the Next.js bump from 16.3.8 to 16.5.0 (dependency-only change in `v0.10.1`). Next.js 16.5.0 drops the `Content-Length` header that `/api/audio/[id]/file` sets and sends the file chunked. The route also advertises `Accept-Ranges` but ignores `Range` requests. Without a length or byte ranges, the browser cannot seek outside the part it has buffered (about 2 s), so seeks snap back. Whether the file comes from the network or from the service worker cache makes no difference.

Nothing caught this. The Vitest/jsdom suite cannot exercise WaveSurfer, media playback, the service worker or touch input. We need browser-level tests that reproduce the bug now and guard the player from here on.

## What Changes

- Add a Playwright end-to-end setup: config, `pnpm test:e2e`, `make test-e2e`. Tests run against a production build because only there does the service worker cache audio.
- Add a reproducible fixture with no login and no ffmpeg/audiowaveform at test time:
  - an isolated SQLite database (`data/e2e.sqlite`)
  - a committed 30 s MP3, encoded with the app's upload settings, plus peaks generated in code
  - one public audio with one point marker and one section
- Add player specs on the public listen page:
  - **Devices:** desktop Chrome and Android Chrome (Pixel 7 emulation, touch).
  - **Visits:** first visit (no service worker) and returning visit (audio served from the service worker cache).
  - **Coverage:** play/pause, cursor placement while paused and while playing, point markers, section playback from the marker list and by double-clicking the region.
- Add basic e2e specs for the rest of the app (desktop Chrome):
  - **Signed out:** landing page, sign-in page, legal page, private audio hidden, public playlist listen page, browser markers kept after a reload.
  - **Owner:** dashboard lists, MP3 upload, non-MP3 rejected, create a playlist, rename an audio, add and delete a stored marker, add an audio to a playlist, audio statistics, profile, admin settings denied, sign out.
  - **Admin:** settings with the user list.
- Sign in without a sign-in flow: the prepare step writes a session row and the matching cookie. It detects whether the checked-out version uses Auth.js or Better Auth.
- Baseline: the whole suite (43 tests) passes on `v0.10.0`. On `master` all app specs pass and the player cursor and section specs fail.
- Out of scope: the fix itself, i.e. serving the audio file with `Content-Length` and real byte ranges. It follows as a separate change, which also makes the e2e job required in CI.

## Capabilities

### New Capabilities
- `audio-player-e2e`: the e2e-verified behaviour of the audio player on the listen page (play/pause, cursor placement, point markers, section playback on desktop and touch devices, first and returning visits) and the reproducible e2e harness.
- `app-e2e`: basic e2e-verified behaviour of the other app functions (public pages, dashboard, upload, playlists, audio editing and markers, statistics, profile, admin settings, sign-out).

### Modified Capabilities
<!-- none -->

## Impact

- New dev dependency `@playwright/test`, documented in `docs/decisions/0002-playwright-e2e-tests.md`.
- New files: `playwright.config.ts`, `e2e/**` (prepare script, fixtures, session helper, page object, specs).
- Touched: `package.json`, `pnpm-lock.yaml`, `Makefile`, `.gitignore` (Playwright output, `e2e/.auth/`), `vitest.config.ts` (exclude `e2e/`), `TESTING.md`, `CHANGELOG.md`.
- No production source code changes.
