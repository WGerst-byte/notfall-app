/**
 * Offline shell for the Notruf standalone app.
 *
 * The numbers are static, so the whole app is cached: an installed app opens
 * and dials without any network connection. Navigations and the manifest are
 * network-first, so a new deployment is picked up without reinstalling the
 * app; the remaining shell assets are cache-first.
 *
 * `CACHE` is the deployment generation: bump it whenever the shell files
 * change, so `activate` drops the previous shell instead of serving it.
 */
const CACHE = 'notruf-v1'
const SHELL = [
  './',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
]
const MANIFEST_FILE = 'manifest.webmanifest'

/** Whether one request belongs to this app's scope. */
function inScope(url) {
  return url.origin === self.location.origin
    && url.pathname.startsWith(new URL(self.registration.scope).pathname)
}

/** Store a successful response copy without delaying the answered request. */
function remember(request, response) {
  if (!response.ok) return response
  const copy = response.clone()
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {})
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('notruf-') && key !== CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (!inScope(url)) return

  if (request.mode === 'navigate') {
    // Fresh shell when the server is reachable, cached shell when it is not.
    event.respondWith(
      fetch(request)
        .then((response) => remember('./', response))
        .catch(() => caches.match('./').then((cached) => cached ?? Response.error())),
    )
    return
  }

  if (url.pathname.endsWith(`/${MANIFEST_FILE}`)) {
    event.respondWith(
      fetch(request)
        .then((response) => remember(request, response))
        .catch(() => caches.match(request, { ignoreSearch: true }).then((cached) => cached ?? Response.error())),
    )
    return
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => remember(request, response))
    }),
  )
})
