# audio-streaming Specification

## Purpose

Serving audio files so browsers can seek: byte-range responses from the audio file route and seekable audio from the service worker cache.

## Requirements

### Requirement: Audio files support byte ranges
The audio file endpoint SHALL answer requests with a satisfiable `Range: bytes=…` header with `206 Partial Content`, the requested bytes, `Content-Range: bytes <start>-<end>/<size>` and a matching `Content-Length`. It SHALL answer unsatisfiable ranges with `416` and `Content-Range: bytes */<size>`, and requests without a range with `200` and the full `Content-Length`.

#### Scenario: Open-ended range
- **WHEN** the browser requests `Range: bytes=1000-` for a file of 5000 bytes
- **THEN** the response is 206 with `Content-Range: bytes 1000-4999/5000`, `Content-Length: 4000` and bytes 1000 to 4999

#### Scenario: Unsatisfiable range
- **WHEN** a request asks for `Range: bytes=6000-` on a file of 5000 bytes
- **THEN** the response is 416 with `Content-Range: bytes */5000`

#### Scenario: No range
- **WHEN** a request has no `Range` header
- **THEN** the response is 200 with `Content-Length` equal to the file size

### Requirement: Cached audio stays seekable
The service worker SHALL answer audio range requests from its cache with `206` responses sliced from the cached file. On a cache miss it SHALL leave the request to the network and store the complete file in the cache in the background. All range requests of one page SHALL come from the same source (cache or network). Audio cached by earlier versions SHALL be discarded.

#### Scenario: Returning visit on Android
- **WHEN** a returning visitor whose audio is cached taps the waveform at 15 s
- **THEN** playback position and cursor move to 15 s

#### Scenario: Audio gets cached while the page plays it
- **WHEN** the service worker finishes caching the audio after the page started loading it from the network
- **AND** the visitor taps the waveform at 15 s
- **THEN** playback position and cursor move to 15 s without a loading error

#### Scenario: First visit
- **WHEN** a first-time visitor (no service worker yet) selects a section
- **THEN** playback starts at the section start and loops within the section
