/**
 * Host half of the Notruf bundle.
 *
 * The browser artifact a PWA needs cannot be a slot: a standalone app needs its
 * own document, web app manifest, icons and service worker at its own URL. This
 * half serves that artifact from the bundled `pwa/` directory under `/notruf/`,
 * so an installed phone app opens full screen without browser chrome and keeps
 * all numbers available offline. The Client half (`client.js`) registers the
 * sidebar panel that renders the same numbers inside the Harness window.
 */
import { readFile } from 'node:fs/promises'
import { extname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The web server carrier is required: without it the PWA cannot be reached. */
export const inject = ['webServer']

/** Route path of the app directory: `no trailing slash` is the carrier's route convention. */
const ROUTE_PATH = '/notruf'

/** Mount point of the installable app; the scope of its service worker. */
const BASE = ROUTE_PATH + '/'

/** Absolute directory that holds the packaged standalone app. */
const ROOT = fileURLToPath(new URL('./pwa/', import.meta.url))

/** Media types of the files the app ships. */
const MEDIA_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.ico', 'image/x-icon'],
  ['.txt', 'text/plain; charset=utf-8'],
])

/** Files that must never be served from a stale cache. */
const UNCACHED = new Set(['sw.js', 'index.html', 'manifest.webmanifest'])

/**
 * Resolve one request path to a packaged file, never escaping the app directory.
 * @param pathname - request path that starts with {@link BASE}.
 * @returns the absolute file path, or `undefined` for a path outside the app.
 */
function resolveAsset(pathname) {
  let relative = pathname.slice(BASE.length)
  if (relative === '' || relative.endsWith('/')) relative += 'index.html'
  let decoded
  try {
    decoded = decodeURIComponent(relative)
  } catch {
    return undefined
  }
  if (decoded.includes('\0')) return undefined
  const absolute = join(ROOT, decoded)
  return absolute.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep) ? absolute : undefined
}

/** Cache policy per file: the shell revalidates, icons may be cached by the browser. */
function cacheControl(file) {
  return UNCACHED.has(file.slice(file.lastIndexOf('/') + 1))
    ? 'no-cache'
    : 'public, max-age=86400'
}

/**
 * Answer one request for the standalone app, including `HEAD` requests (the
 * web server admits only `GET` and `HEAD` to a resource route).
 * @param request - the incoming request.
 * @returns the file response, or a 404 for anything not packaged.
 */
async function serveApp(request) {
  const pathname = new URL(request.url).pathname
  const file = resolveAsset(pathname)
  if (file === undefined) return notFound()

  let body
  try {
    body = await readFile(file)
  } catch {
    return notFound()
  }

  const headers = {
    'content-type': MEDIA_TYPES.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
    'content-length': String(body.byteLength),
    'cache-control': cacheControl(file),
    'x-content-type-options': 'nosniff',
  }
  return new Response(request.method === 'HEAD' ? null : new Uint8Array(body), { status: 200, headers })
}

/** @returns a plain 404 response for an unpaired path. */
function notFound() {
  return new Response('Not found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'x-content-type-options': 'nosniff' },
  })
}

/**
 * Register the app directory and the bare mount path redirect.
 * @param ctx - Host context carrying the injected `webServer` service.
 */
export function apply(ctx) {
  ctx.effect(
    () => ctx.webServer.register({ kind: 'prefix', path: ROUTE_PATH, resource: serveApp }),
    'notruf: standalone PWA files',
  )
  ctx.effect(
    () => ctx.webServer.register({
      kind: 'exact',
      path: ROUTE_PATH,
      resource: () => Promise.resolve(new Response(null, { status: 308, headers: { location: BASE } })),
    }),
    'notruf: bare mount path redirect',
  )
}
