// Blu's app helper: shows notifications and keeps the empty page for offline starts (never team data).
const CACHE = 'blu-shell';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request).then(hit => hit || Response.error())));
});
self.addEventListener('push', e => {
  let n = {};
  try { n = e.data.json().notification; } catch (err) { /* still show something: iPhones punish silent pushes */ }
  e.waitUntil(self.registration.showNotification(n.title || 'Blu', { body: n.body || '', icon: 'icons/icon-192.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(open => open[0] ? open[0].focus() : self.clients.openWindow(self.registration.scope)));
});
