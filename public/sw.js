// Cache-first service worker so the hymnal works fully offline after the first visit.
// __BUILD__ is replaced at export time so each release refreshes the cache.
const CACHE = 'mhalamhala-__BUILD__'

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'])).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req)
          .then((res) => {
            const copy = res.clone()
            void caches.open(CACHE).then((c) => c.put(req, copy))
            return res
          })
          .catch(() => (req.mode === 'navigate' ? caches.match('/index.html') : Response.error())),
    ),
  )
})
