// scripts/populate.ts
import { Client, Databases } from 'appwrite';

const client = new Client()
client
  .setEndpoint('https://fra.cloud.appwrite.io/v1') // substitua se necessário
    .setProject('683a43b400185b03382a') // seu Project ID
  
  client.headers = {
    ...client.headers,
    'X-Appwrite-Key': 'standard_db17f73f98bb3a75779a80ff403f246373ad18990776474db09486f83b39f1d9f3383f101f632f09f19af6e9d51574020e969c7e769fd7eba2e116a6b74c557217ddb64db771f8fadfce79f3dbff63f50f7e141a759b91206909a66bc98f514004efc4c4e58ebeb32da9821f62a782e5628869bbc3561258a847def2de9c51a4', // substitua por uma API Key com acesso de escrita
  }

const databases = new Databases(client)

const databaseId = 'YOUR_DATABASE_ID' // substitua pelo ID do banco
const musicsCollection = '683a47460009c3f3aaba'
const membersCollection = '683a4a00001737acf313'
const schedulesCollection = '683a4a8300222bee5da5'

async function populate() {
  // Criar músicas
  const music1 = await databases.createDocument(databaseId, musicsCollection, 'unique()', {
    title: 'Tu És Fiel, Senhor',
    key: 'G',
    link: 'https://youtu.be/sample1',
  })

  const music2 = await databases.createDocument(databaseId, musicsCollection, 'unique()', {
    title: 'Grandioso És Tu',
    key: 'D',
    link: 'https://youtu.be/sample2',
  })

  // Criar membros
  const membro1 = await databases.createDocument(databaseId, membersCollection, 'unique()', {
    name: 'Wellyngton',
  })

  const membro2 = await databases.createDocument(databaseId, membersCollection, 'unique()', {
    name: 'Carla',
  })

  // Criar escala (domingo)
  await databases.createDocument(databaseId, schedulesCollection, 'unique()', {
    date: '2025-06-01T00:00:00Z',
    manha_songs: [music1.$id, music2.$id],
    noite_songs: [music2.$id],
    manha_vocal: [membro2.$id],
    manha_guitarra: [membro1.$id],
    noite_vocal: [membro2.$id],
    noite_teclado: [membro1.$id],
  })

  console.log('Dados populados com sucesso!')
}

populate().catch(console.error)
