/* EchoDeck JP — 오프라인 지원 서비스 워커
 *
 * - 설치 시 앱 실행에 필요한 파일을 모두 저장(프리캐시)합니다.
 * - 페이지·CSS·매니페스트: 온라인이면 최신 파일을 받고(네트워크 우선), 오프라인이거나 응답이 느리면 저장본을 씁니다.
 * - 폰트·아이콘: 저장본을 바로 쓰고 뒤에서 조용히 갱신합니다.
 * 파일 목록을 바꾸면 CACHE_VERSION 을 올려 주세요.
 */
const CACHE_VERSION = 'echodeck-v1';

const PRECACHE = [
  './',
  'index.html',
  'assets/app.css',
  'manifest.webmanifest',
  'assets/fonts/inter-latin-var.woff2',
  'assets/fonts/noto-sans-cjk-jp-400.woff2',
  'assets/fonts/noto-sans-cjk-jp-500.woff2',
  'assets/fonts/noto-sans-cjk-jp-700.woff2',
  'assets/fonts/noto-sans-cjk-jp-900.woff2',
  'icons/favicon.svg',
  'icons/favicon-32.png',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png'
];

const NETWORK_TIMEOUT_MS = 3500;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(PRECACHE.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('echodeck-') && k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(request, cacheKey) {
  return caches.open(CACHE_VERSION).then(cache => {
    const fromNetwork = fetch(request).then(response => {
      if (response && response.ok) cache.put(cacheKey || request, response.clone());
      return response;
    });
    const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT_MS));
    const fallback = () => cache.match(cacheKey || request, { ignoreSearch: true });

    return Promise.race([fromNetwork.catch(() => null), timeout])
      .then(response => response || fallback())
      .then(response => response || fromNetwork); // 저장본도 없으면 네트워크 응답을 끝까지 기다림
  });
}

function staleWhileRevalidate(request) {
  return caches.open(CACHE_VERSION).then(cache =>
    cache.match(request, { ignoreSearch: true }).then(cached => {
      const update = fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => cached);
      return cached || update;
    })
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // 쿼리(?source=pwa 등)와 상관없이 앱 페이지 하나로 저장
    event.respondWith(networkFirst(request, new URL('index.html', self.registration.scope).href));
    return;
  }
  if (/\.(css|webmanifest)$/.test(url.pathname)) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request));
});
