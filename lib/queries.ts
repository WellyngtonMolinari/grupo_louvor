// lib/queries.ts
import {
  databases,
  DATABASE_ID,
  COLLECTION_MUSICS_ID,
  COLLECTION_MEMBERS_ID,
  COLLECTION_SCHEDULES_ID
} from './appwrite';

import { Query } from 'appwrite';

export async function getMusics() {
  try {
    const res = await databases.listDocuments(
      DATABASE_ID,
      COLLECTION_MUSICS_ID,
      [Query.orderDesc('$createdAt')]
    );
    return res.documents;
  } catch (err) {
    console.error('Erro ao buscar músicas:', err);
    return [];
  }
}

export async function getMembers() {
  try {
    const res = await databases.listDocuments(
      DATABASE_ID,
      COLLECTION_MEMBERS_ID,
      [Query.orderAsc('name')]
    );
    return res.documents;
  } catch (err) {
    console.error('Erro ao buscar membros:', err);
    return [];
  }
}

export async function getSchedules() {
  try {
    const res = await databases.listDocuments(
      DATABASE_ID,
      COLLECTION_SCHEDULES_ID,
      [Query.orderAsc('date')]
    );
    return res.documents;
  } catch (err) {
    console.error('Erro ao buscar escalas:', err);
    return [];
  }
}
