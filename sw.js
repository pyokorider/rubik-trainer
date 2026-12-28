/* Giữ sẵn toàn bộ app trên máy để mở được khi không có mạng. build-web.sh điền phiên bản và danh sách file. */
const CACHE = 'rubik-trainer-709386c7b7ab', FILES = ["./","app.js","cases.js","cube.js","f2l-turned.js","f2l-ways.js","fonts/BeVietnamPro-Bold.ttf","fonts/BeVietnamPro-ExtraBold.ttf","fonts/BeVietnamPro-Medium.ttf","fonts/BeVietnamPro-Regular.ttf","fonts/BeVietnamPro-SemiBold.ttf","icon-180.png","icon-192.png","icon-512.png","manifest.webmanifest","timer.js","webapp.js"];
addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('rubik-trainer-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
