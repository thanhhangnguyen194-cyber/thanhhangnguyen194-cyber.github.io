/* TH Daily service worker
 * - Fast start: hashed /assets/ and /fonts/ are cache-first (they never change);
 *   the page itself is network-first but falls back to the cached copy after
 *   NAV_TIMEOUT ms, so a slow mobile connection no longer blocks opening the app.
 * - Notification action handling (Hoàn thành / Nhắc lại sau / Dời lịch)
 * - Firebase Cloud Messaging background push (when configured)
 */
const CACHE = 'thdaily-v5';
const SHELL = ['/', '/manifest.webmanifest', '/icons/favicon-48.png', '/icons/logo-96.png', '/icons/logo-192.png', '/icons/apple-180.png'];
const NAV_TIMEOUT = 2000;

const isImmutable = (path) => path.startsWith('/assets/') || path.startsWith('/fonts/');

// Cache the page plus every /assets/ and /fonts/ file it references.
async function precache() {
  const c = await caches.open(CACHE);
  await c.addAll(SHELL.filter((p) => p !== '/'));
  const res = await fetch('/', { cache: 'no-store' });
  if (!res.ok) return;
  const html = await res.clone().text();
  await c.put('/', res);
  const urls = [...new Set([...html.matchAll(/(?:src|href)="(\/(?:assets|fonts)\/[^"]+)"/g)].map((m) => m[1]))];
  await Promise.all(urls.map((u) => c.add(u).catch(() => undefined)));
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().catch(() => undefined));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // never interfere with the Vite dev server
  if (url.pathname.startsWith('/@') || url.pathname.startsWith('/src/') || url.pathname.startsWith('/node_modules/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(navigate(e));
    return;
  }

  // Hashed build files never change: serve from cache instantly.
  if (isImmutable(url.pathname)) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetchAndCache(req, url)),
    );
    return;
  }

  e.respondWith(
    fetchAndCache(req, url).catch(() => caches.match(req).then((r) => r || Response.error())),
  );
});

function fetchAndCache(req, url) {
  return fetch(req).then((res) => {
    const isHtml = (res.headers.get('content-type') || '').includes('text/html');
    // Never cache an HTML page under a JS/CSS asset URL (missing chunk after a deploy).
    if (isImmutable(url.pathname) && isHtml) return new Response('', { status: 404 });
    if (res.ok && (isImmutable(url.pathname) || SHELL.includes(url.pathname))) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  });
}

// Network-first for the page, but never wait more than NAV_TIMEOUT if a cached copy exists.
// The network request keeps running and refreshes the cache for next time.
function navigate(e) {
  const network = fetch(e.request.url, { cache: 'no-store', credentials: 'same-origin' }).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put('/', copy)));
    }
    return res;
  });
  e.waitUntil(network.catch(() => undefined));
  const cached = caches.match('/');
  const timeout = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT)).then(() => cached);
  return Promise.race([network, timeout])
    .then((res) => res || network)
    .catch(() => cached.then((r) => r || Response.error()));
}

/* ---------------- Notifications ---------------- */
async function focusedClient() {
  const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  return list.find((c) => c.visibilityState === 'visible') || null;
}

async function showWater(data) {
  const client = await focusedClient();
  if (client) {
    client.postMessage({ type: 'water-push', data });
    return;
  }
  return self.registration.showNotification(data.title || '💧 Uống nước', {
    body: data.body || '',
    tag: 'water',
    renotify: true,
    icon: '/icons/logo-192.png',
    badge: '/icons/logo-192.png',
    requireInteraction: true,
    data: { itemType: 'water', key: data.key },
    actions: [
      { action: 'w150', title: '+150ml' },
      { action: 'w200', title: '+200ml' },
      { action: 'wsnooze', title: 'Nhắc lại 5 phút' },
    ],
  });
}

async function showReminder(data) {
  if (data.itemType === 'water') return showWater(data);
  // App open and visible → let the in-app reminder center show it (no duplicate OS banner).
  const client = await focusedClient();
  if (client) {
    client.postMessage({ type: 'reminder-push', data });
    return;
  }
  return self.registration.showNotification(data.title || 'Demo', {
    body: data.body || '',
    tag: data.key || undefined,
    icon: '/icons/logo-192.png',
    badge: '/icons/logo-192.png',
    requireInteraction: true,
    data: { id: data.id, itemType: data.itemType },
    actions: data.id
      ? [
          { action: 'done', title: 'Hoàn thành' },
          { action: 'snooze', title: 'Nhắc lại sau' },
          { action: 'reschedule', title: 'Dời lịch' },
        ]
      : [],
  });
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const { id, itemType } = e.notification.data || {};
  const action = e.action || 'open';
  if (itemType === 'water') {
    e.waitUntil(
      (async () => {
        const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        const client = list[0];
        if (client) {
          client.postMessage({ type: 'water-action', action });
          return client.focus().catch(() => undefined);
        }
        return self.clients.openWindow('/?wa=' + encodeURIComponent(action) + '#/life');
      })(),
    );
    return;
  }
  e.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const client = list[0];
      if (client) {
        if (id) client.postMessage({ type: 'reminder-action', action, id });
        if (action !== 'snooze' && action !== 'done') return client.focus();
        return;
      }
      const url = id ? `/?action=${encodeURIComponent(action)}&id=${encodeURIComponent(id)}` : '/';
      return self.clients.openWindow(url);
    })(),
  );
});

/* ---------------- Firebase Cloud Messaging (optional) ---------------- */
const params = new URL(self.location.href).searchParams;
const fbRaw = params.get('fb');
if (fbRaw) {
  try {
    const config = JSON.parse(decodeURIComponent(fbRaw));
    importScripts(
      'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js',
    );
    firebase.initializeApp(config);
    const messaging = firebase.messaging();
    // Server sends data-only messages so we control the presentation & actions.
    messaging.onBackgroundMessage((payload) => showReminder(payload.data || {}));
  } catch (err) {
    // FCM unavailable → in-app reminders still work while the app is open
  }
}
