// hooks/use-pwa.ts
'use client';

import { useState, useEffect } from 'react';
import { syncManager } from '@/lib/sync-manager';

export function usePWA() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    // --- LÓGICA MOVIDA E ADAPTADA ---
    // Agora esperamos o Service Worker estar pronto, em vez de registrá-lo manualmente.
    const setupPwaListeners = async () => {
      // Confirma que estamos no navegador e que o SW é suportado
      if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
        return;
      }

      // 'navigator.serviceWorker.ready' espera o SW gerenciado pelo Serwist ficar ativo.
      const registration = await navigator.serviceWorker.ready;

      // 1. Lógica para verificar atualizações
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateAvailable(true);
            }
          });
        }
      });

      // 2. Lógica para receber mensagens do SW (para Background Sync)
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'BACKGROUND_SYNC') {
          console.log('Background sync requested by service worker');
          syncManager.syncData();
        }
      });

      // 3. Lógica para registrar o Background Sync
      interface SyncRegistration extends ServiceWorkerRegistration {
        sync: {
          register: (tag: string) => Promise<void>;
        };
      }

      if ('sync' in registration) {
        try {
          await (registration as SyncRegistration).sync.register('background-sync');
          console.log('Background Sync registered successfully');
        } catch (e) {
          console.error('Background Sync registration failed:', e);
        }
      }
    };

    setupPwaListeners();

    // --- LÓGICA EXISTENTE QUE PERMANECE ---
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      setIsInstalled(isStandalone);
    };

    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    checkInstalled();
    updateOnlineStatus();

    const handleOnline = () => {
      updateOnlineStatus();
      syncManager.syncData();
    };

    const handleOffline = () => {
      updateOnlineStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  const showNotification = (title: string, options?: NotificationOptions) => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, options);
      }
    }
  };

  const syncData = async () => {
    try {
      await syncManager.syncData();
    } catch (error) {
      console.error('Erro ao sincronizar dados:', error);
    }
  };

  const reloadApp = () => {
    if (updateAvailable && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
      // Adicionamos um listener para recarregar a página apenas quando o novo SW estiver no controle
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
    }
  };

  return {
    isInstalled,
    isOnline,
    updateAvailable,
    requestNotificationPermission,
    showNotification,
    reloadApp,
    syncData,
  };
}