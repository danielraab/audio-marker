# 0008: Upgrade to wavesurfer.js 8

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/upgrade-wavesurfer-8`

## Context

Dependabot PR #33 bumped `wavesurfer.js` from 7.12.5 to 8.1.1. The CI type check failed in `src/app/_components/audio/AudioPlayer.tsx`: in wavesurfer 8 the regions plugin is created with `definePlugin` and is no longer a class, so `useRef<RegionsPlugin | null>` does not compile and the `Region` callback parameters lose their type. The plugin API, its events and the other `WaveSurfer` calls the app uses are unchanged.

## Decision

- Upgrade to `wavesurfer.js` 8.
- Type the regions plugin ref with `ReturnType<typeof RegionsPlugin.create>`, the instance type the plugin declares.
- Keep the setup order: only event listeners are attached before `WaveSurfer.create({ plugins })` registers the plugin; API methods are called after it, as v8 requires.

## Alternatives considered

- **Spell out `BasePlugin<…> & Api` from `wavesurfer.js/dist/define-plugin.js`**: repeats the plugin's internal option, event and API types and depends on an internal file. Rejected.
- **Stay on wavesurfer 7**: no code change, but no 8.x fixes (e.g. a `setTime()` during an in-flight seek, long waveforms at high zoom). Rejected.

## Consequences

- The fix is pushed to Dependabot PR #33, so Dependabot no longer rebases that PR on its own.
- Player and region behavior is verified by the existing Playwright specs; no new unit test, because only a type changed.
