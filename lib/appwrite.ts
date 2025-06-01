// lib/appwrite.ts
import { Client, Databases, ID, Account } from 'appwrite';

// Cria cliente do Appwrite
const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT as string)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID as string);

// Instâncias dos serviços
const account = new Account(client);
const databases = new Databases(client);

// IDs de banco e coleções (opcional: pode usar direto no arquivo de actions)
const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID as string;
const COLLECTION_MUSICS_ID = process.env.NEXT_PUBLIC_APPWRITE_MUSICS_COLLECTION_ID as string;
const COLLECTION_MEMBERS_ID = process.env.NEXT_PUBLIC_APPWRITE_MEMBERS_COLLECTION_ID as string;
const COLLECTION_SCHEDULES_ID = process.env.NEXT_PUBLIC_APPWRITE_SCHEDULES_COLLECTION_ID as string;

export {
  client,
  account,
  databases,
  ID,
  DATABASE_ID,
  COLLECTION_MUSICS_ID,
  COLLECTION_MEMBERS_ID,
  COLLECTION_SCHEDULES_ID
};
