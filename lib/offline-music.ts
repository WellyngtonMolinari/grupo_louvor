// lib/offline-music.ts
'use client';

import { offlineStorage } from './offline-storage';
import { databases } from './appwrite';
import { Query } from 'appwrite';

const databaseId = '683a470f0024487be249';
const collectionId = '683a47460009c3f3aaba';

interface Musica {
  $id: string;
  title: string;
  artist?: string;
  key: string;
  link?: string;
  lyrics?: string;
  chords?: string;
  bpm?: number;
  capo?: number;
  notes?: string;
  slug: string;
}

export class OfflineMusicService {
  private static instance: OfflineMusicService;
  
  static getInstance(): OfflineMusicService {
    if (!OfflineMusicService.instance) {
      OfflineMusicService.instance = new OfflineMusicService();
    }
    return OfflineMusicService.instance;
  }

  async getMusicBySlug(slug: string): Promise<Musica | null> {
    try {
      // Primeiro tenta buscar online
      if (navigator.onLine) {
        const res = await databases.listDocuments(
          databaseId, 
          collectionId, 
          [Query.equal('slug', slug)]
        );

        if (res.documents.length > 0) {
          const musica = res.documents[0] as unknown as Musica;
          
          // Salva no cache offline
          await offlineStorage.updateItem('musicas', musica);
          
          return musica;
        }
      }

      // Se não encontrou online ou está offline, busca no cache
      const musicaOffline = await offlineStorage.getItemByField('musicas', 'slug', slug) as Musica | null;
      
      if (musicaOffline) {
        return musicaOffline;
      }

      return null;
    } catch (error) {
      console.error('Erro ao buscar música:', error);
      
      // Em caso de erro, tenta buscar no cache offline
      try {
        const musicaOffline = await offlineStorage.getItemByField('musicas', 'slug', slug) as Musica | null;
        return musicaOffline;
      } catch (offlineError) {
        console.error('Erro ao buscar música offline:', offlineError);
        return null;
      }
    }
  }

  async getAllMusics(): Promise<Musica[]> {
    try {
      // Primeiro tenta buscar online
      if (navigator.onLine) {
        const res = await databases.listDocuments(databaseId, collectionId);
        const musicas = res.documents as unknown as Musica[];
        
        // Salva todas no cache offline
        await offlineStorage.saveData('musicas', musicas);
        
        return musicas;
      }

      // Se está offline, busca do cache
      const musicasOffline = await offlineStorage.getData('musicas') as Musica[];
      return musicasOffline || [];
    } catch (error) {
      console.error('Erro ao buscar músicas:', error);
      
      // Em caso de erro, tenta buscar do cache offline
      try {
        const musicasOffline = await offlineStorage.getData('musicas') as Musica[];
        return musicasOffline || [];
      } catch (offlineError) {
        console.error('Erro ao buscar músicas offline:', offlineError);
        return [];
      }
    }
  }

  async preloadMusic(slug: string): Promise<void> {
    try {
      const musica = await this.getMusicBySlug(slug);
      if (musica) {
        console.log(`Música ${musica.title} pré-carregada no cache`);
      }
    } catch (error) {
      console.error('Erro ao pré-carregar música:', error);
    }
  }

  async isOfflineAvailable(slug: string): Promise<boolean> {
    try {
      const musica = await offlineStorage.getItemByField('musicas', 'slug', slug);
      return !!musica;
    } catch (error) {
      console.error('Erro ao verificar disponibilidade offline:', error);
      return false;
    }
  }

  async syncAllMusics(): Promise<void> {
    try {
      if (!navigator.onLine) {
        console.log('Não é possível sincronizar: dispositivo offline');
        return;
      }

      console.log('Iniciando sincronização de músicas...');
      const musicas = await this.getAllMusics();
      console.log(`${musicas.length} músicas sincronizadas`);
    } catch (error) {
      console.error('Erro ao sincronizar músicas:', error);
    }
  }
}

export const offlineMusicService = OfflineMusicService.getInstance();

