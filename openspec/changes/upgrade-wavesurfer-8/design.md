## Context

`AudioPlayer.tsx` creates the regions plugin with `RegionsPlugin.create()` and keeps it in `useRef<RegionsPlugin | null>`. In wavesurfer 8 `RegionsPlugin` is a `DefinedPlugin` value created by `definePlugin`, not a class, so it cannot be used as a type (TS2749), and the `Region` parameters in callbacks lose their type (TS7006). The plugin API (`getRegions`, `addRegion`, `enableDragSelection`, `clearRegions`) and the events (`region-created`, `region-updated`, `region-out`, `region-double-clicked`) keep their names and signatures.

## Goals / Non-Goals

**Goals:**
- Run on wavesurfer 8 with the same player and region behavior.

**Non-Goals:**
- Using new wavesurfer 8 features or rewriting the player.

## Decisions

- **Type the ref as `ReturnType<typeof RegionsPlugin.create>`.** This is the instance type (`BasePlugin & Api`) the code actually holds, and it follows the plugin's own declaration. Alternative: import `DefinedPlugin`/`BasePlugin` from `wavesurfer.js/dist/define-plugin.js` and spell out the generic type. Rejected: it repeats the plugin's internal option, event and API types and couples the app to an internal file.
- **Keep the setup order.** In v8 the plugin API methods exist only after the plugin is registered. Only `on` (from `BasePlugin`) is called before `WaveSurfer.create({ plugins })`; `enableDragSelection` and `getRegions` are called after it, when the plugin is registered.

## Risks / Trade-offs

- [Runtime changes in the 8.x player and renderer, e.g. seeking during an in-flight seek] → the audio player e2e specs (cursor, point markers, section playback on desktop and Android) and the app e2e specs (markers, editing) must pass.

## Migration Plan

Merge PR #33. Rollback: revert the commits to return to wavesurfer.js 7.12.5.
