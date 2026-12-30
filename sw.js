/* Giữ sẵn toàn bộ app trên máy để mở được khi không có mạng. build-web.sh điền phiên bản và danh sách file.
   Bản mới được tải sẵn vào kho riêng nhưng trang vẫn dùng kho đang chọn; chỉ đổi khi người dùng bấm "Cập nhật ngay". */
const CACHE = 'rubik-trainer-e3e8d9062ae1', BAN = '1.1', FILES = ["./","app.js","cases.js","cube.js","f2l-turned.js","f2l-ways.js","fonts/BeVietnamPro-Bold.ttf","fonts/BeVietnamPro-ExtraBold.ttf","fonts/BeVietnamPro-Medium.ttf","fonts/BeVietnamPro-Regular.ttf","fonts/BeVietnamPro-SemiBold.ttf","icon-180.png","icon-192.png","icon-512.png","manifest.webmanifest","timer.js","update.js","webapp.js"], CHON = 'rubik-chon';
const dangDung = async () => { const r = await (await caches.open(CHON)).match('chon'), k = r && await r.text(); return k && await caches.has(k) ? k : CACHE; };
const doiSang = async () => {
  await (await caches.open(CHON)).put('chon', new Response(CACHE));
  for (const k of await caches.keys()) if (k.startsWith('rubik-trainer-') && k !== CACHE) await caches.delete(k);
};
addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil((async () => {
  const k = await dangDung();
  if (k === CACHE) await doiSang();                              // cài lần đầu, hoặc lên từ bản chưa có nút cập nhật
  else for (const c of await caches.keys()) if (c.startsWith('rubik-trainer-') && c !== CACHE && c !== k) await caches.delete(c);
  await clients.claim();
})()));
/* Trang hỏi bản đã tải sẵn là bản nào, hoặc bảo chuyển sang bản đó */
addEventListener('message', e => { const port = e.ports[0]; if (!port) return;
  e.waitUntil((e.data === 'doi' ? doiSang() : Promise.resolve()).then(() => port.postMessage(BAN), () => port.postMessage(''))); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json')) return;
  e.respondWith(dangDung().then(k => caches.open(k)).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
