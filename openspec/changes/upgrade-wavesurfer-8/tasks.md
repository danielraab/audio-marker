## 1. Upgrade

- [x] 1.1 Bump `wavesurfer.js` to `^8.1.1` and update the lockfile (from Dependabot PR #33)
- [x] 1.2 Type the regions plugin ref in `AudioPlayer.tsx` with `ReturnType<typeof RegionsPlugin.create>`

## 2. Documentation

- [x] 2.1 Add decision record `docs/decisions/0007-upgrade-wavesurfer-8.md`
- [x] 2.2 Add a changelog entry

## 3. Verification

- [x] 3.1 `make check` and `make test-ci` pass
- [x] 3.2 `make test-e2e` passes
