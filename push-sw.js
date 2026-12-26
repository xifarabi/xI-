/* Shows the notification when a push arrives. It caches nothing. */
self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data.json().data || {}; } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Galaxy', {
    body: d.body || 'New message', icon: '/icon.svg', tag: 'gx-chat', renotify: true, data: { url: d.url || '/' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    return list.length ? list[0].focus() : self.clients.openWindow(e.notification.data.url);
  }));
});
