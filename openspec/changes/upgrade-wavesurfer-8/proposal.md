## Why

Dependabot PR #33 bumps `wavesurfer.js` from 7.12.5 to 8.1.1 and fails the CI type check. In wavesurfer 8 the regions plugin is built with `definePlugin` and is no longer a class, so `src/app/_components/audio/AudioPlayer.tsx` can no longer use `RegionsPlugin` as a type. Staying on 7 would leave the player without the 8.x fixes (seeking during a running seek, long waveforms at high zoom).

## What Changes

- Bump `wavesurfer.js` to `^8.1.1`. Done in Dependabot PR #33.
- `AudioPlayer.tsx`: type the regions plugin ref with the instance type returned by `RegionsPlugin.create()` instead of the `RegionsPlugin` class type. Markers, sections and the selection behave as before.
- Add decision record `docs/decisions/0007-upgrade-wavesurfer-8.md` and a changelog entry.

## Capabilities

### New Capabilities
- `waveform-regions`: markers, sections and the drag selection are shown and edited as regions in the waveform of the audio player.

### Modified Capabilities
<!-- None -->

## Impact

- **Dependencies**: `wavesurfer.js` 7 → 8 (no new dependency).
- **Code**: `src/app/_components/audio/AudioPlayer.tsx`. The Timeline plugin and the `WaveSurfer` API calls in use (`create`, `on`/`un`, `seekTo`, `isPlaying`, `getDuration`, `pause`) need no change.
- **Users**: no visible change; the e2e specs for the audio player and markers verify this.
