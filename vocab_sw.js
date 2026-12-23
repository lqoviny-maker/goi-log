// 語彙ログ専用のオフライン対応。同じ場所にある他のアプリには影響しない
const CACHE = 'vocab-log-v1';
const FILES = ['vocab_log.html', 'vocab_icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vocab-log-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// つながるときは最新版、つながらないときは保存した版を使う
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
