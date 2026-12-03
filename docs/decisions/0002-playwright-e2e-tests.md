# 0002: Playwright for end-to-end tests

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/add-player-e2e-tests`

## Context

A dependency-only update (Next.js 16.3.8 → 16.5.0 in `v0.10.1`) broke cursor placement and section playback in the audio player, mostly noticed on Android. Next.js 16.5.0 no longer passes on the `Content-Length` of the audio file route, so browsers cannot seek in the file. No test noticed.

The existing Vitest suite runs in jsdom. It has no media playback, no canvas/shadow-DOM rendering of WaveSurfer, no service worker and no real touch input, so it cannot catch this class of bug.

## Decision

Add Playwright (`@playwright/test`) for end-to-end tests in `e2e/`:

- Tests run against a production build (`next build && next start`) with an isolated SQLite database and a committed MP3 fixture.
- Projects cover desktop Chrome and Android Chrome emulation (Pixel 7, touch).
- Each player spec runs for a first visit (no service worker) and a returning visit (audio served from the service worker cache).
- Vitest stays the unit and integration test runner. `make test-e2e` runs the e2e suite separately.

## Alternatives considered

- **Cypress**: mature, but touch emulation and service worker control are weaker, and it adds its own runner and bundler setup. Playwright supports both natively.
- **Vitest browser mode (with the Playwright provider)**: renders components in a real browser, but not the full app. Without the real file route, Next.js server and service worker, it would have missed exactly this bug.
- **Header check in a route unit test only**: cheap and worth adding with the fix. It does not cover how the player, browser and service worker work together, which is where the user-visible failure shows.

## Consequences

- Positive: player regressions caused by dependency updates (Next.js, WaveSurfer, React, the service worker) become visible before release, including on touch devices.
- Negative: an e2e run takes a few minutes (production build plus about 24 browser tests). It needs a Chromium download (`pnpm exec playwright install chromium`), and on bare Linux it needs system libraries (`playwright install-deps`).
- Follow-up: the fix for the file route also adds an e2e job to CI (`pnpm exec playwright install --with-deps chromium && make test-e2e`) and makes it required. That job stays out until then, because it would fail on purpose.
