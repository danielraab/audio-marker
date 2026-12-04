/// <reference lib="webworker" />
// @ts-check

const CACHE_NAME = 'audio-marker-v1';
// v3: v2 entries (since v0.10.1) were stored without a length and are not seekable
const AUDIO_CACHE_NAME = 'audio-marker-audio-v3';
const STATIC_CACHE_NAME = 'audio-marker-static-v1';
const PEAKS_CACHE_NAME = 'audio-marker-peaks-v1';
const AUDIO_API_REGEX = /^\/api\/audio\/[^\/]+\/file$/;
const PEAKS_API_REGEX = /^\/api\/audio\/[^\/]+\/peaks$/

// Check if we're in production mode (enable caching only in production)
// Read from URL parameter passed during registration
let IS_PRODUCTION = false;

try {
  const url = new URL(self.location.href);
  const env = url.searchParams.get('env');
  IS_PRODUCTION = env === 'production';
} catch (e) {
  // Fallback: assume production if we can't determine
  console.warn('[Service Worker] Could not determine environment, defaulting to production');
  IS_PRODUCTION = true;
}

const isProduction = () => IS_PRODUCTION;

/**
 * URLs of completely cached audio files. Fetch handlers must decide
 * synchronously whether to answer a request, so this mirrors the audio cache.
 * @type {Set<string>}
 */
const cachedAudioUrls = new Set();
/** @type {Set<string>} */
const pendingAudioDownloads = new Set();
/**
 * Where each page (client) gets an audio file from: `true` = cache, `false` =
 * network. Chrome fails with PIPELINE_ERROR_READ when the range requests of
 * one media element mix service worker and network responses, so the first
 * request of a page decides for all following ones.
 * @type {Map<string, boolean>}
 */
const audioSourceByClient = new Map();
const MAX_TRACKED_AUDIO_CLIENTS = 100;

/**
 * @param {FetchEvent} event
 */
function servesAudioFromCache(event) {
  const key = `${event.clientId} ${event.request.url}`;
  let fromCache = audioSourceByClient.get(key);
  if (fromCache === undefined) {
    fromCache = cachedAudioUrls.has(event.request.url);
    audioSourceByClient.set(key, fromCache);
    if (audioSourceByClient.size > MAX_TRACKED_AUDIO_CLIENTS) {
      const oldestKey = audioSourceByClient.keys().next().value;
      if (oldestKey !== undefined) audioSourceByClient.delete(oldestKey);
    }
  }
  return fromCache;
}

caches
  .open(AUDIO_CACHE_NAME)
  .then((cache) => cache.keys())
  .then((requests) => requests.forEach((request) => cachedAudioUrls.add(request.url)))
  .catch((error) => console.error('[Service Worker] Reading audio cache failed:', error));

// Static assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/favicon.ico',
  '/audio-marker-logo.svg',
  '/manifest.json'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...', isProduction() ? '(Production Mode)' : '(Development Mode)');

  if (isProduction()) {
    event.waitUntil(
      caches.open(STATIC_CACHE_NAME).then((cache) => {
        console.log('[Service Worker] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
    );
  } else {
    console.log('[Service Worker] Development mode - skipping cache');
  }

  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (
            cacheName !== CACHE_NAME &&
            cacheName !== AUDIO_CACHE_NAME &&
            cacheName !== STATIC_CACHE_NAME &&
            cacheName !== PEAKS_CACHE_NAME
          ) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
          return Promise.resolve();
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - handle requests with caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other non-http(s) requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Skip caching in development mode - just fetch normally
  if (!isProduction()) {
    event.respondWith(fetch(request));
    return;
  }

  // Peaks data - Cache First strategy (peaks are computed from audio and rarely change)
  if (isPeaksRequest(request)) {
    event.respondWith(handleCacheFirstRequest(request, url, PEAKS_CACHE_NAME, 'peaks'));
    return;
  }

  // Audio files - served from the cache with byte ranges so the player can
  // seek. Uncached audio goes straight to the network and is cached in the
  // background for the next page view.
  if (isAudioRequest(request)) {
    if (servesAudioFromCache(event)) {
      event.respondWith(serveCachedAudio(request));
    } else {
      event.waitUntil(cacheCompleteAudio(request.url));
    }
    return;
  }

  // Static assets - Cache First strategy
  if (isStaticAsset(request)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Auth endpoints - Never cache, always fetch from network
  if (isAuthRequest(request)) {
    event.respondWith(fetch(request));
    return;
  }

  // API and dynamic content - Network First strategy
  if (isApiRequest(request)) {
    event.respondWith(handleNetworkFirstRequest(request));
    return;
  }

  // Default - Network First with cache fallback
  event.respondWith(handleNetworkFirstRequest(request));
});

// Handler functions
function handleNetworkFirstRequest(request) {
  return fetch(request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseClone);
        });
      }
      return networkResponse;
    })
    .catch(() => {
      return caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return new Response('Network error', { status: 503 });
      });
    });
}

function handleCacheFirstRequest(request, url, cacheName, label) {
  return caches.open(cacheName).then((cache) => {
    return cache.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        console.log(`[Service Worker] Serving ${label} from cache:`, url.pathname);
        return cachedResponse;
      }

      console.log(`[Service Worker] Fetching and caching ${label}:`, url.pathname);
      return fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          cache.put(request, responseClone);
        }
        return networkResponse;
      }).catch((error) => {
        console.error(`[Service Worker] ${label} fetch failed:`, error);
        throw error;
      });
    });
  });
}

/**
 * @param {Request} request
 */
async function serveCachedAudio(request) {
  const cache = await caches.open(AUDIO_CACHE_NAME);
  const cachedResponse = await cache.match(request.url, { ignoreVary: true });
  if (!cachedResponse) {
    cachedAudioUrls.delete(request.url);
    return fetch(request);
  }
  return respondWithByteRange(cachedResponse, request.headers.get('range'));
}

/**
 * Downloads the complete file once (a view triggers several range requests).
 * @param {string} url
 */
async function cacheCompleteAudio(url) {
  if (pendingAudioDownloads.has(url)) return;
  pendingAudioDownloads.add(url);
  try {
    const response = await fetch(url);
    if (response.status === 200) {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      await cache.put(url, response);
      cachedAudioUrls.add(url);
      console.log('[Service Worker] Cached audio:', new URL(url).pathname);
    }
  } catch (error) {
    console.error('[Service Worker] Caching audio failed:', error);
  } finally {
    pendingAudioDownloads.delete(url);
  }
}

/**
 * Answers a `Range: bytes=…` request from a complete response (same rules as
 * src/lib/httpRange.ts, which a static service worker cannot import).
 * @param {Response} response
 * @param {string | null} rangeHeader
 */
async function respondWithByteRange(response, rangeHeader) {
  const blob = await response.blob();
  const size = blob.size;
  const headers = {
    'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
    'Accept-Ranges': 'bytes',
  };

  const match = rangeHeader && /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match || (!match[1] && !match[2])) {
    return new Response(blob, {
      status: 200,
      headers: { ...headers, 'Content-Length': String(size) },
    });
  }

  const suffixLength = match[1] ? 0 : Number(match[2]);
  const start = match[1] ? Number(match[1]) : Math.max(0, size - suffixLength);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (size === 0 || start >= size || start > end || (!match[1] && suffixLength === 0)) {
    return new Response(null, {
      status: 416,
      headers: { ...headers, 'Content-Range': `bytes */${size}` },
    });
  }

  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      ...headers,
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
    },
  });
}

// Helper functions
function isPeaksRequest(request) {
  const url = new URL(request.url);
  return url.pathname.match(PEAKS_API_REGEX) !== null;
}

function isAudioRequest(request) {
  const url = new URL(request.url);
  const audioExtensions = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.webm'];
  const pathname = url.pathname.toLowerCase();

  // Check if it's the audio API endpoint
  if (pathname.match(AUDIO_API_REGEX)) {
    return true;
  }

  // Check file extension
  if (audioExtensions.some(ext => pathname.endsWith(ext))) {
    return true;
  }

  // Check content-type header if available
  const contentType = request.headers.get('accept');
  if (contentType && contentType.includes('audio/')) {
    return true;
  }

  return false;
}

function isStaticAsset(request) {
  const url = new URL(request.url);
  const staticExtensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.svg', '.ico', '.woff', '.woff2', '.ttf'];
  const pathname = url.pathname.toLowerCase();

  return staticExtensions.some(ext => pathname.endsWith(ext));
}

function isApiRequest(request) {
  const url = new URL(request.url);
  // Exclude audio file API, peaks API, and auth API from general API handling
  if (url.pathname.match(AUDIO_API_REGEX)) {
    return false;
  }
  if (url.pathname.match(PEAKS_API_REGEX)) {
    return false;
  }
  if (url.pathname.startsWith('/api/auth/')) {
    return false;
  }
  return url.pathname.startsWith('/api/');
}

function isAuthRequest(request) {
  const url = new URL(request.url);
  // Never cache authentication endpoints
  return url.pathname.startsWith('/api/auth/');
}

// Message event - handle messages from clients
self.addEventListener('message', (event) => {
  const data = event.data;

  if (data && data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (data && data.type === 'CLEAR_CACHE') {
    cachedAudioUrls.clear();
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            console.log('[Service Worker] Clearing cache:', cacheName);
            return caches.delete(cacheName);
          })
        );
      })
    );
  }

  if (data && data.type === 'CLEAR_PEAKS_CACHE') {
    event.waitUntil(
      caches.delete(PEAKS_CACHE_NAME).then(() => {
        console.log('[Service Worker] Peaks cache cleared');
      })
    );
  }
});