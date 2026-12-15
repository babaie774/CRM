// Offline support for the panel (15.14). Pages already opened stay readable
// without a connection; changes made offline are kept by the app itself
// (IndexedDB outbox) and sent when the connection is back.
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const STATIC_CACHE = `crm-static-${VERSION}`;
const PAGE_CACHE = `crm-pages-${VERSION}`;
const KEEP = [STATIC_CACHE, PAGE_CACHE];
const PAGE_LIMIT = 40;

// Keeps the offline list page ready, so a page never opened still has a fallback.
const warmOfflinePage = async () => {
  try {
    const response = await fetch('/offline');
    if (response.ok && !response.redirected)
      await (await caches.open(PAGE_CACHE)).put('/offline', response);
  } catch {
    // No connection while installing: the page is cached on its first visit.
  }
};

self.addEventListener('install', event => {
  event.waitUntil(warmOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(names =>
        Promise.all(
          names
            .filter(name => name.startsWith('crm-') && !KEEP.includes(name))
            .map(name => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Signing out (or a new sign-in) clears the saved pages of the last user.
self.addEventListener('message', event => {
  if (event.data === 'clear-pages') event.waitUntil(caches.delete(PAGE_CACHE));
});

const trimPages = async cache => {
  const keys = await cache.keys();
  await Promise.all(
    keys
      .slice(0, Math.max(0, keys.length - PAGE_LIMIT))
      .map(key => cache.delete(key))
  );
};

const cacheFirst = async request => {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
};

const networkFirst = async request => {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    const isPage =
      response.ok &&
      !response.redirected &&
      (response.headers.get('content-type') || '').includes('text/html');
    if (isPage) {
      await cache.put(request, response.clone());
      await trimPages(cache);
    }
    return response;
  } catch (error) {
    const hit =
      (await cache.match(request)) ||
      (await cache.match('/offline', { ignoreSearch: true }));
    if (hit) return hit;
    throw error;
  }
};

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (request.mode === 'navigate' && !url.pathname.startsWith('/login')) {
    event.respondWith(networkFirst(request));
  }
});
