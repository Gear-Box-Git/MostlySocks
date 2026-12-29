/*
 * Offline play. scripts/build-offline.mjs fills in the two lines below; as written here the worker does nothing.
 *
 * One cache holds one whole version. Every file is checked against its SHA-256 while installing, so a half-finished deploy
 * fails the install and the old version carries on. Scripts and styles have hashed names and the page is served with the
 * cache it belongs to, so two versions can never mix. The previous version is kept for a page that is still loading.
 */
const VERSION = 'dev';
const FILES = {};

const PREFIX = `mostlysocks|${self.registration.scope}|`;
const CACHE = PREFIX + VERSION;
const INDEX = new URL('./', self.registration.scope).href;
const mine = async () => (await caches.keys()).filter((k) => k.startsWith(PREFIX));

async function install() {
  const entries = await Promise.all(Object.entries(FILES).map(async ([path, want]) => {
    const url = new URL(path, self.registration.scope).href;
    const res = await fetch(url, { cache: 'reload', credentials: 'same-origin' });
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    const body = await res.arrayBuffer();
    const got = [...new Uint8Array(await crypto.subtle.digest('SHA-256', body))].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (got !== want) throw new Error(`${path} belongs to another version`);
    return [url, new Response(body, { headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/octet-stream' } })];
  }));
  // Nothing is stored until everything has arrived and matched.
  // Caches are listed in the order they were made. After a rollback this version's is an old one, so it is made again to count as the latest.
  if ((await mine()).at(-1) !== CACHE) await caches.delete(CACHE);
  const cache = await caches.open(CACHE);
  await Promise.all(entries.map(([url, res]) => cache.put(url, res)));
  await self.skipWaiting();
}
async function activate() {
  const old = (await mine()).filter((k) => k !== CACHE);
  await Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
}
async function answer(request, url) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(url);
  if (hit) return hit;
  for (const k of (await mine()).reverse()) {
    const older = await (await caches.open(k)).match(url);
    if (older) return older;
  }
  return fetch(request);
}

if (VERSION !== 'dev') {
  self.addEventListener('install', (e) => e.waitUntil(install()));
  self.addEventListener('activate', (e) => e.waitUntil(activate()));
  self.addEventListener('fetch', (e) => {
    const { request } = e;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    url.search = ''; url.hash = '';
    if (url.href === `${INDEX}index.html`) url.pathname = url.pathname.slice(0, -'index.html'.length);
    const known = url.href === INDEX || url.href.startsWith(`${INDEX}assets/`) || Object.keys(FILES).some((f) => new URL(f, INDEX).href === url.href);
    if (known) e.respondWith(answer(request, url.href));
  });
}
