/* عامل الخدمة — نور الهداية
   الاستراتيجية:
   - بيانات المشروع (public/data/**): cache-first، فالمصحف والتفسير والأذكار تعمل دون اتصال بعد أول تحميل.
   - التنقّل بين الصفحات: network-first مع رجوع إلى قشرة التطبيق المخزّنة.
   - بقية ملفات الموقع (JS/CSS/خطوط/أيقونات): stale-while-revalidate.
   - التلاوات الخارجية: لا تُخزَّن (بث وتتراوح طلباته).
*/
// النسخة تُشتق من معرّف البناء المارَّ في رابط التسجيل (sw.js?v=<hash>)،
// فكل بناء جديد = كاش جديد = لا نسخة قديمة عالقة عند الزائر.
const BUILD_ID = new URL(self.location.href).searchParams.get('v') || 'dev'
const VERSION = BUILD_ID
const SHELL_CACHE = `noor-shell-${VERSION}`
const DATA_CACHE = `noor-data-${VERSION}`

const scopeUrl = (path) => new URL(path, self.registration.scope).toString()
const SHELL_ASSETS = [scopeUrl('./'), scopeUrl('./index.html'), scopeUrl('./manifest.webmanifest')]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys.filter((key) => key !== SHELL_CACHE && key !== DATA_CACHE).map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

async function cacheFirst(cacheName, request) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response && response.ok) cache.put(request, response.clone())
  return response
}

async function staleWhileRevalidate(cacheName, request) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => cached)
  return cached || network
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request, { cache: 'no-cache' })
          const cache = await caches.open(SHELL_CACHE)
          cache.put(scopeUrl('./index.html'), fresh.clone())
          return fresh
        } catch {
          const cache = await caches.open(SHELL_CACHE)
          return (
            (await cache.match(scopeUrl('./index.html'))) ||
            (await cache.match(scopeUrl('./'))) ||
            Response.error()
          )
        }
      })(),
    )
    return
  }

  if (url.origin !== self.location.origin) return

  if (url.pathname.includes('/data/')) {
    event.respondWith(cacheFirst(DATA_CACHE, request))
    return
  }

  event.respondWith(staleWhileRevalidate(SHELL_CACHE, request))
})
