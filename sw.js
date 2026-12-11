// 위스키 노트 오프라인 캐시. 앱을 고쳐 올릴 때 VERSION 숫자를 하나 올리면 새 버전으로 바뀝니다.
const VERSION = 'whisky-notes-v7';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 인터넷이 되면 최신 파일, 안 되면 저장해 둔 파일
function networkFirst(req, key) {
  return fetch(req)
    .then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(key || req, copy)); }
      return res;
    })
    .catch(() => caches.match(key || req).then(hit => hit || Response.error()));
}

// 저장본을 먼저 쓰고 뒤에서 새로 받아 둠
function cacheFirst(req) {
  return caches.match(req).then(hit => {
    const net = fetch(req)
      .then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => hit || Response.error());
    return hit || net;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, 'index.html')); return; }
  if (url.origin === location.origin && url.pathname.endsWith('/firebase-config.js')) { e.respondWith(networkFirst(req)); return; }

  const sameOrigin = url.origin === location.origin;
  const fonts = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  const firebaseSdk = url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  if (sameOrigin || fonts || firebaseSdk) e.respondWith(cacheFirst(req));
  // 그 밖의 요청(Firebase 로그인·데이터 통신)은 캐시하지 않음
});
