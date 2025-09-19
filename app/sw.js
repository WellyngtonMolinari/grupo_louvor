// app/sw.js
import { PrecacheController } from "@serwist/precaching";
import { registerRoute } from "@serwist/routing";
import { NetworkFirst } from "@serwist/strategies";

// --- CONFIGURAÇÃO BÁSICA E PRECACHING ---

// self.__SW_MANIFEST é uma variável especial injetada pelo Serwist/Next.js
// com a lista de todos os arquivos do seu app (páginas, chunks de JS, CSS, etc).
const precacheController = new PrecacheController({
  cacheName: "grupo-louvor-offline-v1", // Seu antigo CACHE_NAME
  manifest: self.__SW_MANIFEST,
  fallbackToNetwork: true,
});

self.addEventListener("install", (event) => {
  console.log("[SW] Installing & Caching app shell...");
  event.waitUntil(precacheController.install(event));
});

self.addEventListener("activate", (event) => {
  console.log("[SW] Activating & Deleting old caches...");
  event.waitUntil(precacheController.activate(event));
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});


// --- ESTRATÉGIAS DE CACHE (ROTEAMENTO) ---

// 1. Rota para a API da Appwrite (Network First, com fallback customizado)
registerRoute(
  ({ url }) => url.hostname === "cloud.appwrite.io",
  new NetworkFirst({
    cacheName: "grupo-louvor-data-v1", // Seu antigo DATA_CACHE_NAME
    plugins: [
      {
        // Este plugin é acionado se a rede e o cache falharem.
        handlerDidError: async () => {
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

// OBS: As rotas para o App Shell (suas páginas, ícones, etc.) e outras
// requisições são tratadas automaticamente pelo `precacheController`.
// Não precisamos mais das funções manuais `handleAppShellRequest` e `handleOtherRequests`.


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