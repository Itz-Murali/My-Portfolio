import { build, files, version } from '$service-worker';

const worker: any = self;
const CACHE = `site-${version}`;
const shell = new Set(build);
const statics = new Set(files.filter((file) => !file.endsWith('.mp3')));

worker.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(build))
      .then(() => worker.skipWaiting())
  );
});

worker.addEventListener('activate', (event: any) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => worker.clients.claim())
  );
});

worker.addEventListener('fetch', (event: any) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (shell.has(url.pathname)) {
    event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)));
    return;
  }

  if (statics.has(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
  }
});
