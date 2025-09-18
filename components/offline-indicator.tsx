'use client';

import { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const updateOnlineStatus = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      
      if (!online) {
        setShowIndicator(true);
      } else {
        // Show "back online" message briefly
        if (!isOnline) {
          setShowIndicator(true);
          setTimeout(() => setShowIndicator(false), 3000);
        }
      }
    };

    // Set initial status
    updateOnlineStatus();

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [isOnline]);

  if (!showIndicator) return null;

  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded-lg shadow-lg text-white text-sm font-medium flex items-center gap-2 ${
      isOnline ? 'bg-green-500' : 'bg-red-500'
    }`}>
      {isOnline ? (
        <>
          <Wifi className="w-4 h-4" />
          Conectado
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4" />
          Modo Offline
        </>
      )}
    </div>
  );
}

