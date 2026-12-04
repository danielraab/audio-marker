## 1. Byte ranges on the file route

- [x] 1.1 Add `src/lib/httpRange.ts` (`parseByteRange`) with unit tests
- [x] 1.2 Stream the file in `/api/audio/[audioId]/file` with 200/206/416 and correct headers
- [x] 1.3 Check the headers of the production build with curl

## 2. Service worker

- [x] 2.1 Serve cached audio range requests as sliced 206 responses
- [x] 2.2 On a cache miss, forward to the network and cache the full file in the background
- [x] 2.3 Rename the audio cache to `audio-marker-audio-v3`

## 3. Upload hint

- [x] 3.1 Set the error status for invalid files in `CreateAudioForm`
- [x] 3.2 Assert the hint in `e2e/dashboard.spec.ts`

## 4. Verification

- [x] 4.1 The whole e2e suite passes on this branch (43/43)
- [x] 4.2 Add an e2e job to `.github/workflows/ci.yml`
- [x] 4.3 Update `CHANGELOG.md`; run `make check` and `make test-ci`
