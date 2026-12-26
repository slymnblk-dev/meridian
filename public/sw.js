const CACHE = 'meridian-v1';
// Saves the page and its files on first visit, so it opens offline right away.
async function precache() {
  const cache = await caches.open(CACHE);
  const page = await fetch('./', { cache: 'reload' });
  const html = await page.clone().text();
  await cache.put('./', page);
  const assets = [...html.matchAll(/(?:src|href)="([^"]*_next\/static\/[^"]+)"/g)].map((m) => m[1]);
  const css = await Promise.all(assets.filter((a) => a.endsWith('.css')).map(async (a) => {
    const text = await (await fetch(a)).text();
    return [...text.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => new URL(m[1].replace(/["']/g, ''), new URL(a, self.location)).href);
  }));
  await cache.addAll([...new Set([...assets, ...css.flat(), './manifest.webmanifest', './icon-192.png'])]);
}
self.addEventListener('install', (e) => e.waitUntil(precache().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
// Network first so updates arrive; cache keeps it working offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit ?? Response.error())),
  );
});
