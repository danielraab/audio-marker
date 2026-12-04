## 1. Harness

- [x] 1.1 Add `@playwright/test` as a dev dependency, the `test:e2e` script and the `make test-e2e` target
- [x] 1.2 Add `playwright.config.ts` (production `webServer`, desktop and Pixel 7 projects, isolated env)
- [x] 1.3 Exclude `e2e/` from Vitest and add Playwright output folders to `.gitignore`

## 2. Fixture

- [x] 2.1 Add the MP3 fixture encoded with the app's upload settings, plus its WAV source generator and README
- [x] 2.2 Generate peaks in code (`e2e/support/testAudio.ts`)
- [x] 2.3 Add `e2e/prepare.ts`: recreate `data/e2e.sqlite`, seed a public audio with a point marker and a section, and copy the audio and peaks into `data/uploads`

## 3. Specs

- [x] 3.1 Add the `ListenPage` page object (first and returning visits, click or tap)
- [x] 3.2 Add the player specs: play/pause, cursor placement while paused and while playing, point marker, section from the list and from the waveform

## 4. App specs

- [x] 4.1 Seed users (owner, sign-out, admin), extra audios and playlists, and write a storage state per user (Auth.js and Better Auth)
- [x] 4.2 Add the `openPage`/`reloadPage` helpers that wait for hydration
- [x] 4.3 Add specs: public pages, dashboard and upload, audio management, playlists, account and settings

## 5. Verification and docs

- [x] 5.0 Verify the whole suite passes on `v0.10.0` (43/43) and all app specs pass on `master` (19/19)
- [x] 5.1 Verify the player suite passes fully on `v0.10.0` (24/24)
- [x] 5.2 Verify the cursor and section specs fail on `master` (16/24 failing)
- [x] 5.3 Add decision record `docs/decisions/0002-playwright-e2e-tests.md`
- [x] 5.4 Update `TESTING.md` and `CHANGELOG.md`
- [x] 5.5 Run `make check` and `make test-ci`
