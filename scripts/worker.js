// Only immutable build files. Never cache accounts, chat or student requests.
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version)
  for (let i = 0; i < files.length; i += 16) {
    await cache.addAll(files.slice(i,i+16).map(path => new Request(path,{cache:'reload'})))
  }
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('pip-') && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!files.includes(path)) return
  event.respondWith(caches.open(version).then(async cache => (await cache.match(path)) || fetch(request)))
})
