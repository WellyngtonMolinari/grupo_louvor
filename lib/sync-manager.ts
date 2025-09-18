'use client';

import { databases } from './appwrite';
import { offlineStorage } from './offline-storage';
import { Query } from 'appwrite';

const databaseId = '683a470f0024487be249';
const collections = {
  membros: '683a4a00001737acf313',
  musicas: '683a47460009c3f3aaba',
  escalas: '683a4a8300222bee5da5'
};

export class SyncManager {
  private isOnline = typeof window !== 'undefined' ? navigator.onLine : false;
  private syncInProgress = false;

  constructor() {
    // Listen for online/offline events only on client side
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.syncData();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
      });
    }
  }

  async syncData(): Promise<void> {
    if (!this.isOnline || this.syncInProgress) return;

    this.syncInProgress = true;
    console.log('Starting data synchronization...');

    try {
      // First, sync pending changes to server
      await this.syncPendingChanges();

      // Then, fetch latest data from server
      await this.fetchLatestData();

      console.log('Data synchronization completed successfully');
    } catch (error) {
      console.error('Error during synchronization:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  private async syncPendingChanges(): Promise<void> {
    const pendingChanges = await offlineStorage.getPendingSync();

    for (const change of pendingChanges) {
      const typedChange = change as {
        operation: 'create' | 'update' | 'delete';
        collection: string;
        data: Record<string, unknown>;
      };
      
      try {
        switch (typedChange.operation) {
          case 'create':
            await this.createOnServer(typedChange.collection, typedChange.data);
            break;
          case 'update':
            await this.updateOnServer(typedChange.collection, typedChange.data as Record<string, unknown> & { $id: string });
            break;
          case 'delete':
            await this.deleteOnServer(typedChange.collection, (typedChange.data as { id: string }).id);
            break;
        }
      } catch (error) {
        console.error(`Error syncing ${typedChange.operation} for ${typedChange.collection}:`, error);
        // Keep the change in pending sync for retry
        continue;
      }
    }

    // Clear successfully synced changes
    await offlineStorage.clearPendingSync();
  }

  private async createOnServer(collection: string, data: Record<string, unknown>): Promise<void> {
    const collectionId = collections[collection as keyof typeof collections];
    if (!collectionId) throw new Error(`Unknown collection: ${collection}`);

    await databases.createDocument(databaseId, collectionId, 'unique()', data);
  }

  private async updateOnServer(collection: string, data: Record<string, unknown> & { $id: string }): Promise<void> {
    const collectionId = collections[collection as keyof typeof collections];
    if (!collectionId) throw new Error(`Unknown collection: ${collection}`);

    await databases.updateDocument(databaseId, collectionId, data.$id, data);
  }

  private async deleteOnServer(collection: string, id: string): Promise<void> {
    const collectionId = collections[collection as keyof typeof collections];
    if (!collectionId) throw new Error(`Unknown collection: ${collection}`);

    await databases.deleteDocument(databaseId, collectionId, id);
  }

  private async fetchLatestData(): Promise<void> {
    for (const [collection, collectionId] of Object.entries(collections)) {
      try {
        const response = await databases.listDocuments(databaseId, collectionId, [
          Query.limit(1000) // Adjust limit as needed
        ]);

        await offlineStorage.saveData(collection, response.documents);
        await offlineStorage.setMetadata(`${collection}_last_sync`, Date.now());
      } catch (error) {
        console.error(`Error fetching ${collection}:`, error);
      }
    }
  }

  async getData(collection: string): Promise<unknown[]> {
    if (this.isOnline) {
      try {
        // Try to fetch fresh data from server
        const collectionId = collections[collection as keyof typeof collections];
        if (collectionId) {
          const response = await databases.listDocuments(databaseId, collectionId, [
            Query.limit(1000)
          ]);

          // Save to offline storage
          await offlineStorage.saveData(collection, response.documents);
          await offlineStorage.setMetadata(`${collection}_last_sync`, Date.now());

          return response.documents;
        }
      } catch (error) {
        console.error(`Error fetching ${collection} from server:`, error);
        // Fall back to offline data
      }
    }

    // Return offline data
    return await offlineStorage.getData(collection);
  }

  async createItem(collection: string, data: Record<string, unknown>): Promise<unknown> {
    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const itemWithId = { ...data, $id: tempId };

    if (this.isOnline) {
      try {
        const collectionId = collections[collection as keyof typeof collections];
        if (collectionId) {
          const result = await databases.createDocument(databaseId, collectionId, 'unique()', data);
          await offlineStorage.addItem(collection, result);
          return result;
        }
      } catch (error) {
        console.error(`Error creating ${collection} on server:`, error);
        // Fall back to offline creation
      }
    }

    // Store offline and add to pending sync
    await offlineStorage.addItem(collection, itemWithId);
    await offlineStorage.addPendingSync('create', collection, data);
    return itemWithId;
  }

  async updateItem(collection: string, id: string, data: Record<string, unknown>): Promise<unknown> {
    const updatedItem = { ...data, $id: id };

    if (this.isOnline) {
      try {
        const collectionId = collections[collection as keyof typeof collections];
        if (collectionId) {
          const result = await databases.updateDocument(databaseId, collectionId, id, data);
          await offlineStorage.updateItem(collection, result);
          return result;
        }
      } catch (error) {
        console.error(`Error updating ${collection} on server:`, error);
        // Fall back to offline update
      }
    }

    // Store offline and add to pending sync
    await offlineStorage.updateItem(collection, updatedItem);
    await offlineStorage.addPendingSync('update', collection, updatedItem);
    return updatedItem;
  }

  async deleteItem(collection: string, id: string): Promise<void> {
    if (this.isOnline) {
      try {
        const collectionId = collections[collection as keyof typeof collections];
        if (collectionId) {
          await databases.deleteDocument(databaseId, collectionId, id);
          await offlineStorage.deleteItem(collection, id);
          return;
        }
      } catch (error) {
        console.error(`Error deleting ${collection} on server:`, error);
        // Fall back to offline deletion
      }
    }

    // Store offline and add to pending sync
    await offlineStorage.deleteItem(collection, id);
    await offlineStorage.addPendingSync('delete', collection, { id });
  }

  async getLastSyncTime(collection: string): Promise<number | null> {
    const result = await offlineStorage.getMetadata(`${collection}_last_sync`);
    return result as number | null;
  }

  async getPendingSyncCount(): Promise<number> {
    const pending = await offlineStorage.getPendingSync();
    return pending.length;
  }

  isDataStale(collection: string, maxAge: number = 5 * 60 * 1000): Promise<boolean> {
    return this.getLastSyncTime(collection).then(lastSync => {
      if (!lastSync) return true;
      return Date.now() - lastSync > maxAge;
    });
  }
}

export const syncManager = new SyncManager();

