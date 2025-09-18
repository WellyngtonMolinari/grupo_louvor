'use client';

import { useState, useEffect } from 'react';
import { syncManager } from '@/lib/sync-manager';

export function usePWA() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    // Check if app is installed
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isInWebAppiOS = (window.navigator as any).standalone === true;
      setIsInstalled(isStandalone || isInWebAppiOS);
    };

    // Check online status
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    // Register service worker
    const registerSW = async () => {
      if ('serviceWorker' in navigator) {
        try {
          // Register both service workers
          const registration = await navigator.serviceWorker.register('/sw.js');
          
          // Also register custom service worker for offline functionality
          const customRegistration = await navigator.serviceWorker.register('/sw-custom.js');
          
          // Check for updates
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

          // Listen for messages from service worker
          navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data && event.data.type === 'BACKGROUND_SYNC') {
              console.log('Background sync requested by service worker');
              syncManager.syncData();
            }
          });

          // Register for background sync
          if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
            (registration as any).sync.register('background-sync');
          }

          console.log('Service Workers registered successfully');
        } catch (error) {
          console.log('Service Worker registration failed:', error);
        }
      }
    };

    checkInstalled();
    updateOnlineStatus();
    registerSW();

    // Setup online/offline event listeners
    const handleOnline = () => {
      updateOnlineStatus();
      // Trigger sync when coming back online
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
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-192x192.png',
        ...options,
      });
    }
  };

  const reloadApp = () => {
    if (updateAvailable) {
      // Send message to service worker to skip waiting
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
      }
      window.location.reload();
    }
  };

  const syncData = async () => {
    try {
      await syncManager.syncData();
      showNotification('Sincronização concluída', {
        body: 'Dados sincronizados com sucesso!'
      });
    } catch (error) {
      console.error('Sync failed:', error);
      showNotification('Erro na sincronização', {
        body: 'Falha ao sincronizar dados. Tente novamente.'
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

