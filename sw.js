// File tự sinh bởi tao-sw.mjs, đừng sửa tay.
const FILES = {
 "css/app.css": "ef2b03b65453",
 "css/fonts.css": "e4a24b98d0f7",
 "data/chars.js": "170497f43be0",
 "data/meta.js": "c2c6729fb889",
 "data/questions.js": "82876e02911b",
 "data/readings.js": "4466a64a65e5",
 "data/speaking.js": "3d0a0412a302",
 "data/strokes.js": "81e6d13dcfce",
 "data/strokes/0.js": "a59380aea6fa",
 "data/strokes/1.js": "acb3948b8fc5",
 "data/strokes/10.js": "b6e23a0b0d42",
 "data/strokes/11.js": "205e9485c9dd",
 "data/strokes/12.js": "8eda6158c5c6",
 "data/strokes/13.js": "9fed5c5d7e2b",
 "data/strokes/14.js": "6bf203869142",
 "data/strokes/15.js": "6cdb4d02f659",
 "data/strokes/16.js": "9f827df61311",
 "data/strokes/17.js": "70e4ba0fb91c",
 "data/strokes/18.js": "63a55c50cdda",
 "data/strokes/19.js": "87c2114063ac",
 "data/strokes/2.js": "26e53fc36ae2",
 "data/strokes/3.js": "76b51c8fa117",
 "data/strokes/4.js": "6ab7b613cec9",
 "data/strokes/5.js": "9b5e32e45c29",
 "data/strokes/6.js": "166ef4845f8e",
 "data/strokes/7.js": "0c882c508f1f",
 "data/strokes/8.js": "5419e54f6f4a",
 "data/strokes/9.js": "4661fb918853",
 "data/words.js": "2d78fdf27796",
 "data/writing.js": "ed0188713205",
 "fonts/baloo-2-latin-700-normal.woff2": "3ae9044d8d24",
 "fonts/baloo-2-latin-800-normal.woff2": "07f3c4e6e266",
 "fonts/baloo-2-latin-ext-700-normal.woff2": "515af78a84ed",
 "fonts/baloo-2-latin-ext-800-normal.woff2": "8d0b062aef67",
 "fonts/baloo-2-vietnamese-700-normal.woff2": "4e1d617e54d2",
 "fonts/baloo-2-vietnamese-800-normal.woff2": "9c3014b9d09a",
 "fonts/be-vietnam-pro-latin-400-normal.woff2": "c8b8062da227",
 "fonts/be-vietnam-pro-latin-500-normal.woff2": "ffb97da8564f",
 "fonts/be-vietnam-pro-latin-600-normal.woff2": "f180fe1d3146",
 "fonts/be-vietnam-pro-latin-700-normal.woff2": "df84eba08607",
 "fonts/be-vietnam-pro-latin-ext-400-normal.woff2": "5cf8c65ad528",
 "fonts/be-vietnam-pro-latin-ext-500-normal.woff2": "ad5ccc53e37f",
 "fonts/be-vietnam-pro-latin-ext-600-normal.woff2": "dc5dbae04c6f",
 "fonts/be-vietnam-pro-latin-ext-700-normal.woff2": "9948e1e3d85e",
 "fonts/be-vietnam-pro-vietnamese-400-normal.woff2": "14e414d6044b",
 "fonts/be-vietnam-pro-vietnamese-500-normal.woff2": "861ab3b6b4f6",
 "fonts/be-vietnam-pro-vietnamese-600-normal.woff2": "b9ecd7ebb596",
 "fonts/be-vietnam-pro-vietnamese-700-normal.woff2": "58b50f517a08",
 "icons/apple-touch-icon.png": "3d85abe8426f",
 "icons/icon-192.png": "27f71ea87992",
 "icons/icon-512.png": "f651b0b4b7c5",
 "icons/icon-maskable-512.png": "a1559fb46f15",
 "index.html": "2dab1ae2e88e",
 "js/core.js": "426f8e637782",
 "js/more.js": "4118955552dd",
 "js/speak.js": "3373cda5c600",
 "js/study.js": "30397f751fa0",
 "js/ui.js": "fd30571508cf",
 "manifest.webmanifest": "77a982491823",
 "pwa.js": "27e6e94b6e86",
 "vendor/ARPHICPL.TXT": "5590533436c7",
 "vendor/hanzi-writer.LICENSE": "7735d83cdf89",
 "vendor/hanzi-writer.min.js": "17b11a1e025b",
 "vendor/ts-fsrs.LICENSE": "8b83a73dd289",
 "vendor/ts-fsrs.js": "2e99c20eec90"
};
const SCOPE = self.registration.scope;
const CACHE = 'hoc-tieng-trung:' + SCOPE;
const key = (f) => SCOPE + f + '?v=' + FILES[f];

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const todo = Object.keys(FILES).filter((f) => !have.has(key(f)));
  for (let i = 0; i < todo.length; i += 6) {
    await Promise.all(todo.slice(i, i + 6).map(async (f) => {
      const res = await fetch(key(f), { cache: 'no-cache' });
      if (!res.ok) throw new Error(f + ': ' + res.status);
      await cache.put(key(f), res);
    }));
  }
  // Chờ trang đang mở tải xong rồi mới thay bản cũ; pwa.js lo việc tải lại trang đúng lúc.
  if (self.registration.active) await new Promise((r) => setTimeout(r, 3000));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const keep = new Set(Object.keys(FILES).map(key));
  for (const r of await cache.keys()) if (!keep.has(r.url)) await cache.delete(r);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url.split(/[?#]/)[0];
  if (!url.startsWith(SCOPE)) return;
  const f = url.slice(SCOPE.length) || 'index.html';
  if (!Object.hasOwn(FILES, f)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(key(f))) || fetch(e.request))());
});
