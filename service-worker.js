
const CACHE_NAME = 'cce-shell-v1';

// Firebase Cloud Messaging
importScripts(
  'https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js'
);
importScripts(
  'https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js'
);
importScripts('./firebase-config.js');

let cceMessaging = null;

try {
  const cfg = self.CCE_FIREBASE_CONFIG || {};

  if (cfg.apiKey && !String(cfg.apiKey).startsWith('REPLACE_')) {
    firebase.initializeApp(cfg);
    cceMessaging = firebase.messaging();

    cceMessaging.onBackgroundMessage((payload) => {
      const notification = payload.notification || {};

      const title = notification.title || 'CODE CASH EXPRESS';
      const options = {
        body: notification.body || 'មាន Notification ថ្មី',
        icon: './icon-192.png',
        badge: './icon-192.png',
        data: {
          url: payload.data?.url || './'
        }
      };

      return self.registration.showNotification(title, options);
    });
  }
} catch (error) {
  console.error('CCE Firebase Messaging initialization failed:', error);
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

// Do not cache payment, login, customer, or API requests.
// Network-only keeps financial information out of browser cache.
self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // No caching yet: the app shell will be added after integration testing.
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || './',
    self.registration.scope
  ).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();

        if ('navigate' in client) {
          await client.navigate(targetUrl);
        }

        return;
      }
    }

    await self.clients.openWindow(targetUrl);
  })());
});
