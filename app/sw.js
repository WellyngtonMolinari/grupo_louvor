// app/sw.js
import { defaultCache } from "@serwist/next/worker";
import { installSerwist } from "@serwist/sw";
import { registerRoute } from "@serwist/routing";
import { NetworkFirst, CacheFirst, StaleWhileRevalidate } from "@serwist/strategies";

// --- CONFIGURAÇÃO BÁSICA E PRECACHING ---

// Inicialização do Serwist com cache padrão do Next.js
installSerwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
});


// --- ESTRATÉGIAS DE CACHE PERSONALIZADAS ---

// 1. Cache para API da Appwrite (Network First com fallback)
registerRoute(
  ({ url }) => url.hostname === "cloud.appwrite.io",
  new NetworkFirst({
    cacheName: "grupo-louvor-api-v1",
    plugins: [
      {
        cacheKeyWillBeUsed: async ({ request }) => {
          // Remove parâmetros de timestamp para melhor cache
          const url = new URL(request.url);
          url.searchParams.delete('_t');
          return url.toString();
        },
        handlerDidError: async () => {
          // Fallback quando rede e cache falham
          return new Response(JSON.stringify({
            documents: [],
            total: 0,
            offline: true
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }
    ]
  })
);

// 2. Cache para páginas dinâmicas de músicas
registerRoute(
  ({ url }) => url.pathname.startsWith('/musicas/') && !url.pathname.endsWith('.js') && !url.pathname.endsWith('.css'),
  new StaleWhileRevalidate({
    cacheName: "grupo-louvor-pages-v1",
    plugins: [
      {
        cacheKeyWillBeUsed: async ({ request }) => {
          return request.url;
        }
      }
    ]
  })
);

// 3. Cache para imagens e assets estáticos
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: "grupo-louvor-images-v1",
    plugins: [
      {
        cacheExpiration: {
          maxEntries: 100,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 dias
        }
      }
    ]
  })
);


// --- LÓGICA CUSTOMIZADA (PRESERVADA DO SEU CÓDIGO) ---

// 2. Background Sync
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

async function doBackgroundSync() {
  try {
    console.log('[SW] Performing background sync...');
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'BACKGROUND_SYNC',
        payload: { action: 'sync' }
      });
    });
    console.log('[SW] Background sync completed');
  } catch (error) {
    console.error('[SW] Background sync failed:', error);
  }
}

// 3. Push Notifications
self.addEventListener('push', (event) => {
  console.log('[SW] Push received');
  const options = {
    body: event.data ? event.data.text() : 'Nova atualização disponível',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    vibrate: [100, 50, 100],
    data: { dateOfArrival: Date.now(), primaryKey: 1 },
    actions: [
      { action: 'open', title: 'Abrir' },
      { action: 'close', title: 'Fechar' }
    ]
  };
  event.waitUntil(self.registration.showNotification('Grupo de Louvor', options));
});

// 4. Notification Click
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification clicked');
  event.notification.close();
  if (event.action === 'open' || !event.action) {
    event.waitUntil(self.clients.openWindow('/'));
  }
});

// 5. Message Event (custom)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: "grupo-louvor-offline-v1" });
  }
});