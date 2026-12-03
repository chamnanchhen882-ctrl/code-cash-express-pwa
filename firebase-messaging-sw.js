/* Firebase Cloud Messaging background worker. Must stay at the site root. */
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");
importScripts("./firebase-config.js");

const cfg = self.CCE_FIREBASE_CONFIG || {};
if (cfg.apiKey && !String(cfg.apiKey).startsWith("REPLACE_")) {
  firebase.initializeApp(cfg);
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const title = (payload.notification && payload.notification.title) || "CODE CASH EXPRESS";
    const options = {
      body: (payload.notification && payload.notification.body) || "មាន Notification ថ្មី",
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      data: { url: "./" }
    };
    self.registration.showNotification(title, options);
  });
}
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type:"window", includeUncontrolled:true }).then((wins) => {
    for (const client of wins) if ("focus" in client) return client.focus();
    return clients.openWindow("./");
  }));
});
