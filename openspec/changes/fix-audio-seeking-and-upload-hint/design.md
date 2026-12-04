## Context

See `add-player-e2e-tests`: Next.js 16.5.0 drops the `Content-Length` the file route sets on its buffered response. The route ignores `Range`. Chrome then treats the audio as an unseekable stream. `public/sw.js` caches the audio with a cache-first strategy and stores those length-less 200 responses. It also only caches status 200, so with a range-capable server it would never cache, because the browser always sends `Range: bytes=0-`.

## Goals / Non-Goals

**Goals:** seeking works on first and returning visits on desktop and Android; phones with a broken cache recover; the upload hint shows.

**Non-Goals:** changing the player component, WaveSurfer or the upload API; offline playback beyond what the cache already gives.

## Decisions

- **Range parsing in `src/lib/httpRange.ts`.** A pure function parses a single `bytes=` range (`start-end`, `start-`, `-suffix`) into a clamped `{ start, end }` or "unsatisfiable", with unit tests. Multi-range requests are answered with the full file (200), as the RFC allows. Browsers never send them for media.
- **Stream the file.** `fs.createReadStream(path, { start, end })` converted with `Readable.toWeb`, instead of reading the whole file into memory per request. This also lowers memory use for long recordings. `Content-Range` carries the total size, so seeking works even if a framework strips `Content-Length`.
- **Content type stays `audio/mpeg`.** Uploads are MP3 only.
- **`Content-Length` is still dropped by Next.js 16.5** even on streamed 206 responses (verified with curl). Seeking works anyway, because `Content-Range` carries the total size.
- **Service worker: network-through on miss, background caching.** On a cache miss the request (with its `Range`) goes to the network, so playback starts immediately. In parallel, `event.waitUntil` fetches the full file without `Range` and stores the 200. On a cache hit, a `Range` request is answered with `206`, sliced from the cached blob.
  - Alternative: download the full file before answering. Simpler, but the first play of a long recording would wait for the whole download.
- **Cache rename to `audio-marker-audio-v3`.** The activate handler already deletes unknown caches, so the broken entries vanish after the service worker update. The range logic in `sw.js` duplicates the parser in plain JS. The service worker is a static file without a build step, and sharing code would need one (YAGNI).
- **Upload hint:** set `status` to `"error"` in both validation branches of `handleFileChange`. This reuses the existing error chip, so there is no new UI element.

## Risks / Trade-offs

- [The service worker update prompt appears once for existing users] → expected, the same as for every `sw.js` change.
- [Background caching doubles the download on the first play] → once per audio. Afterwards everything is served from the cache.
- [Blob slicing loads the cached file into memory in the service worker] → acceptable for MP3 sizes. The browser keeps media responses in memory anyway.

## Follow-up: one source per page

Seeking after the first view failed with `PIPELINE_ERROR_READ: FFmpegDemuxer: data source error` when the background cache fill finished while the page was playing: later range requests came from the service worker, earlier ones from the network. The service worker now decides once per page (client id and URL) whether the audio comes from the cache, and does not answer uncached audio at all, so the browser talks to the network directly. The e2e visit mode `uncached-visit` covers this case.
