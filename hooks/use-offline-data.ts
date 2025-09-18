'use client';

import { useState, useEffect, useCallback } from 'react';
import { syncManager } from '@/lib/sync-manager';

export function useOfflineData<T>(collection: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : false);
  }, []);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [pendingSync, setPendingSync] = useState(0);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await syncManager.getData(collection);
      setData(result as T[]);
      
      const syncTime = await syncManager.getLastSyncTime(collection);
      setLastSync(syncTime);
      
      const pendingCount = await syncManager.getPendingSyncCount();
      setPendingSync(pendingCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [collection]);

  const createItem = useCallback(async (itemData: Omit<T, '$id'>) => {
    try {
      const newItem = await syncManager.createItem(collection, itemData as Record<string, unknown>);
      setData(prev => [...prev, newItem as T]);
      
      const pendingCount = await syncManager.getPendingSyncCount();
      setPendingSync(pendingCount);
      
      return newItem;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar item');
      throw err;
    }
  }, [collection]);

  const updateItem = useCallback(async (id: string, itemData: Partial<T>) => {
    try {
      const updatedItem = await syncManager.updateItem(collection, id, itemData as Record<string, unknown>);
      setData(prev => prev.map((item) => 
        ((item as { $id: string }).$id === id ? updatedItem as T : item)
      ));
      
      const pendingCount = await syncManager.getPendingSyncCount();
      setPendingSync(pendingCount);
      
      return updatedItem;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar item');
      throw err;
    }
  }, [collection]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      await syncManager.deleteItem(collection, id);
      setData(prev => prev.filter((item: T) => (item as { $id: string }).$id !== id));
      
      const pendingCount = await syncManager.getPendingSyncCount();
      setPendingSync(pendingCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao deletar item');
      throw err;
    }
  }, [collection]);

  const refresh = useCallback(async () => {
    await loadData();
  }, [loadData]);

  const sync = useCallback(async () => {
    try {
      await syncManager.syncData();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao sincronizar');
    }
  }, [loadData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncManager.syncData().then(() => loadData());
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [loadData]);

  return {
    data,
    loading,
    error,
    isOnline,
    lastSync,
    pendingSync,
    createItem,
    updateItem,
    deleteItem,
    refresh,
    sync
  };
}

