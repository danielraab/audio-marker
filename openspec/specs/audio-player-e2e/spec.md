# audio-player-e2e Specification

## Purpose

Browser-level end-to-end coverage of the audio player on desktop and Android, in a reproducible environment with a known-good baseline.

## Requirements

### Requirement: Reproducible e2e environment
The e2e suite SHALL start its own production build of the app against an isolated SQLite database and a fixed public test audio (30 s MP3 with peaks, one point marker at 5 s, one section from 12 s to 15 s). It SHALL need no login and no ffmpeg or audiowaveform at test time.

#### Scenario: Running the suite from a clean checkout
- **WHEN** a developer runs `make test-e2e` after `make setup` and `pnpm exec playwright install chromium`
- **THEN** the suite creates `data/e2e.sqlite` and the test audio files in `data/uploads`, starts the app on port 3100 and runs all player specs

#### Scenario: Unit tests stay separate
- **WHEN** a developer runs `make test`
- **THEN** Vitest does not pick up any file in `e2e/`

### Requirement: Player behaviour verified on desktop and Android
The player specs SHALL run on desktop Chrome and on Android Chrome emulation (touch input). Each spec SHALL run for a first visit (no service worker) and for a returning visit (audio served from the service worker cache).

#### Scenario: Play and pause
- **WHEN** the user starts playback and pauses it again
- **THEN** the current time advances while playing and stays unchanged while paused

#### Scenario: Placing the cursor while paused
- **WHEN** the user clicks or taps the waveform at 15 s while paused
- **THEN** the current time shows 0:14 to 0:16, the cursor moves to that position and the player stays paused

#### Scenario: Placing the cursor while playing
- **WHEN** the user clicks or taps the waveform at 15 s while playing
- **THEN** playback continues from 15 s

#### Scenario: Selecting a point marker
- **WHEN** the user selects the point marker in the marker list
- **THEN** the current time moves to the marker's timestamp

#### Scenario: Playing a section from the marker list
- **WHEN** the user selects the section in the marker list
- **THEN** playback starts at the section start, and after the section end it jumps back and stays within the section

#### Scenario: Playing a section from the waveform
- **WHEN** the user double-clicks the section region on the waveform
- **THEN** playback starts within the section

### Requirement: Known-good baseline
The suite SHALL pass completely against `v0.10.0`, the last version whose audio file response is seekable.

#### Scenario: Regression on master is reproduced
- **WHEN** the suite runs against `master` with Next.js 16.5.0
- **THEN** the cursor placement and section specs fail on both devices and both visit types
