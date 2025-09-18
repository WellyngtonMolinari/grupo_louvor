'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, WifiOff, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { syncManager } from '@/lib/sync-manager';

export function SyncStatus() {
  // MUDANÇA 1: Inicialize o estado com 'false' para ser seguro no servidor.
  const [isOnline, setIsOnline] = useState(false);
  const [pendingSync, setPendingSync] = useState(0);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);

  const updateStatus = async () => {
    const pending = await syncManager.getPendingSyncCount();
    setPendingSync(pending);
    
    const membrosSync = await syncManager.getLastSyncTime('membros');
    const musicasSync = await syncManager.getLastSyncTime('musicas');
    const escalasSync = await syncManager.getLastSyncTime('escalas');
    
    const times = [membrosSync, musicasSync, escalasSync].filter(Boolean) as number[];
    if (times.length > 0) {
      setLastSync(Math.max(...times));
    }
  };

  const handleSync = async () => {
    if (!isOnline || syncing) return;
    
    setSyncing(true);
    try {
      await syncManager.syncData();
      await updateStatus();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    // MUDANÇA 2: Defina o estado online real assim que o componente montar no cliente.
    setIsOnline(navigator.onLine);

    updateStatus();

    const handleOnline = () => {
      setIsOnline(true);
      updateStatus();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const interval = setInterval(updateStatus, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const formatLastSync = (timestamp: number | null) => {
    if (!timestamp) return 'Nunca';
    
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return 'Agora mesmo';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}min atrás`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h atrás`;
    
    return new Date(timestamp).toLocaleDateString();
  };

  const getStatusIcon = () => {
    if (!isOnline) return <WifiOff className="w-4 h-4 text-red-500" />;
    if (syncing) return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
    if (pendingSync > 0) return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    if (syncing) return 'Sincronizando...';
    if (pendingSync > 0) return `${pendingSync} pendente${pendingSync > 1 ? 's' : ''}`;
    return 'Sincronizado';
  };

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      {getStatusIcon()}
      <span>{getStatusText()}</span>
      
      {lastSync && (
        <>
          <Clock className="w-3 h-3 ml-2" />
          <span className="text-xs">{formatLastSync(lastSync)}</span>
        </>
      )}
      
      {isOnline && !syncing && (
        <Button
          onClick={handleSync}
          variant="ghost"
          size="sm"
          className="h-6 px-2 ml-2"
        >
          <RefreshCw className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}