/**
 * Dawa Dost static-shell service worker.
 * Caches ONLY static application shell HTML, manifest, icons, and compiled JS/CSS assets.
 * Never caches user profile data, medicine names, dose text, occurrences, or transcripts.
 */

const BASE_PATH = new URL('./', self.location.href).pathname;
const NORMALIZED_BASE_PATH = BASE_PATH.endsWith('/') ? BASE_PATH : `${BASE_PATH}/`;
const INDEX_PATH = `${NORMALIZED_BASE_PATH}index.html`;
const SW_PATH = `${NORMALIZED_BASE_PATH}sw.js`;

const CACHE_PREFIX = 'dawa-dost-shell-';
const CACHE_VERSION = '__DAWA_DOST_BUILD_VERSION__';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;

const PRECACHE_ASSETS = [
  NORMALIZED_BASE_PATH,
  INDEX_PATH,
  `${NORMALIZED_BASE_PATH}manifest.webmanifest`,
  `${NORMALIZED_BASE_PATH}icons/icon.svg`,
  `${NORMALIZED_BASE_PATH}icons/icon-192.png`,
  `${NORMALIZED_BASE_PATH}icons/icon-512.png`,
  `${NORMALIZED_BASE_PATH}icons/icon-maskable-512.png`,
  `${NORMALIZED_BASE_PATH}icons/apple-touch-icon.png`,
];

const STATIC_ASSET_PATHS = new Set(PRECACHE_ASSETS);

function isCacheableStaticPath(pathname) {
  if (pathname === SW_PATH) return false;
  if (STATIC_ASSET_PATHS.has(pathname)) return true;
  if (
    pathname.startsWith(`${NORMALIZED_BASE_PATH}assets/`) ||
    pathname.startsWith(`${NORMALIZED_BASE_PATH}icons/`)
  ) {
    return /\.(js|css|svg|png|woff2?)$/i.test(pathname);
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(
          PRECACHE_ASSETS.map((assetPath) => new Request(assetPath, { cache: 'reload' })),
        ),
      )
      .then(() => {
        // Activate immediately only on initial install when no controller exists yet;
        // future updates wait cleanly until the user confirms reloading.
        if (!self.registration.active) {
          return self.skipWaiting();
        }
        return undefined;
      }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((name) => {
            if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) {
              return caches.delete(name);
            }
            return Promise.resolve(false);
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === SW_PATH) {
    return;
  }

  // SPA document navigations: network-first for fresh shell, falling back to cached blank index.html.
  // Never store URLs with query strings or route states in Cache Storage.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (
            response.ok &&
            response.type === 'basic' &&
            (url.pathname === NORMALIZED_BASE_PATH || url.pathname === INDEX_PATH) &&
            !url.search
          ) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(INDEX_PATH, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(INDEX_PATH)
            .then((cached) => cached || caches.match(NORMALIZED_BASE_PATH)),
        ),
    );
    return;
  }

  if (isCacheableStaticPath(url.pathname) && !url.search) {
    event.respondWith(
      caches.match(url.pathname).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        });
      }),
    );
  }
});
