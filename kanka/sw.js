// Kanka servis çalışanı: uygulama kapalıyken gelen bildirimi gösterir.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('Kanka', {
      body: 'Yeni mesajın veya videon var. Dokun ve oku.',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'kanka-mesaj',
      renotify: true,
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      // Bildirime tıklayınca gönderen bilgisini taşı (veri varsa).
      const from = event.notification && event.notification.data && typeof event.notification.data.from === 'string'
        ? event.notification.data.from : '';
      const target = from ? `./?chat=${encodeURIComponent(from)}` : './';
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of all) {
        if ('focus' in client) {
          client.postMessage({ type: 'open-chat', from });
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});
