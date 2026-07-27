// Study Recorder - Service Worker (オフライン対応)
// キャッシュ名。ファイルを更新したら末尾の数字を上げると、古いキャッシュが破棄され新版に切り替わる。
const CACHE = 'study-recorder-v3';

// オフラインで必要なファイル一式
const ASSETS = [
  './',
  './index.html',
  './jszip.min.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

// インストール時に一式をキャッシュ
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

// 古いキャッシュを掃除
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 取得: まずキャッシュ、なければネットワーク(取れたら次回用に保存)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        // 同一オリジンの取得だけキャッシュに追加
        if (res && res.status === 200 && e.request.url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
