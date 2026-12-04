# 0003: Serve audio with byte ranges and a range-aware service worker cache

- **Status**: Accepted, implemented
- **Date**: 2026-12-04
- **Change**: `openspec/changes/fix-audio-seeking-and-upload-hint`

## Context

The player seeks by setting `currentTime` on a media element. Browsers can only seek in audio they either know the length of or can request by byte range.

- `/api/audio/[id]/file` read the whole file into memory, set `Content-Length` and advertised `Accept-Ranges: bytes`, but ignored `Range`.
- Since Next.js 16.5.0 the `Content-Length` of route handler responses is dropped (sent chunked), so audio became unseekable. Seeking snaps back to the buffered ~2 s.
- The service worker cached these length-less responses with a cache-first strategy. It only cached status 200, which a range-capable server would never return, because browsers always send `Range` for media.

## Decision

- The file route implements single byte ranges: `206` with `Content-Range`, `416` for unsatisfiable ranges, `200` otherwise. It streams the file with `createReadStream` instead of buffering it. `Content-Range` carries the total size, so seeking does not depend on `Content-Length` surviving the framework.
- The service worker answers audio requests from its cache by slicing the cached file into `206` responses. On a cache miss it does not answer at all: the browser fetches from the network, and the service worker caches the complete file in the background (`event.waitUntil`, one download per file).
- Each page keeps the source its first audio request got (cache or network) for all further range requests. Chrome fails with `PIPELINE_ERROR_READ: FFmpegDemuxer: data source error` when the requests of one media element mix service worker and network responses, which happened when the background download finished while the page was still playing. Relaying network responses through the service worker failed the same way.
- The audio cache is renamed to `audio-marker-audio-v3`, so entries cached since v0.10.1 are dropped on activation.

## Alternatives considered

- **Pin Next.js to 16.3.x**: restores `Content-Length`, but blocks security updates, and the route would still lack ranges, so the cache stays fragile.
- **Serve audio as static files (Nginx / `public/`)**: real ranges for free, but bypasses the per-audio access check (private audios, `REQUIRE_AUTH_FOR_PUBLIC_CONTENT`).
- **Service worker downloads the full file before answering**: simpler, but the first play of a long recording would wait for the whole download.
- **Relay network range responses through the service worker** (and restore `Content-Length` from `Content-Range`): still mixes sources per media element and still failed in Chrome.

## Consequences

- Positive: seeking works on first and returning visits regardless of framework header handling. Lower server memory per request.
- Negative: on the first play the file is downloaded twice (the stream and the background cache fill). The service worker keeps small in-memory state (cached URLs, source per page). The range parser exists twice: `src/lib/httpRange.ts` and plain JS in `public/sw.js`, which has no build step.
- Existing users see the service worker update prompt once.
