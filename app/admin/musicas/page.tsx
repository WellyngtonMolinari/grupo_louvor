'use client'

import { useEffect, useState } from 'react'
import { ID } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a47460009c3f3aaba'

interface Musica {
  $id: string
  title: string
  key: string
  link: string
  lyrics: string
  chords: string
}

export default function MusicasAdminPage() {
  const [title, setTitle] = useState('')
  const [key, setKey] = useState('')
  const [link, setLink] = useState('')
  const [lyrics, setLyrics] = useState('')
  const [chords, setChords] = useState('')
  const [musicas, setMusicas] = useState<Musica[]>([])

  const getMusicas = async () => {
    const res = await databases.listDocuments(databaseId, collectionId)
    setMusicas(
      res.documents.map((doc) => ({
        $id: doc.$id,
        title: doc.title,
        key: doc.key,
        link: doc.link,
        lyrics: doc.lyrics,
        chords: doc.chords,
      }))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await databases.createDocument(databaseId, collectionId, ID.unique(), {
      title,
      key,
      link,
      lyrics,
      chords,
    })
    setTitle('')
    setKey('')
    setLink('')
    setLyrics('')
    setChords('')
    getMusicas()
  }

  useEffect(() => {
    getMusicas()
  }, [])

  return (
    <main className="p-4 max-w-xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">🎵 Gerenciar Músicas</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        />
        <input
          type="text"
          placeholder="Tom (ex: G)"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        />
        <input
          type="text"
          placeholder="Link (YouTube ou Spotify)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        />
        <textarea
          placeholder="Letra da música"
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          rows={4}
          required
        />
        <textarea
          placeholder="Cifras (Acordes)"
          value={chords}
          onChange={(e) => setChords(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          rows={4}
          required
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          Adicionar Música
        </button>
      </form>

      <div>
        <h2 className="text-lg font-semibold mt-6">🎶 Músicas cadastradas:</h2>
        <ul className="mt-2 space-y-4">
          {musicas.map((musica) => (
            <li key={musica.$id} className="border rounded p-3">
              <strong>{musica.title}</strong> - Tom: {musica.key}
              <br />
              <a href={musica.link} target="_blank" className="text-blue-600 text-sm underline">
                Ouvir
              </a>
              <div className="mt-2">
                <strong>Letra:</strong>
                <pre className="bg-gray-100 p-2 text-sm whitespace-pre-wrap">{musica.lyrics}</pre>
              </div>
              <div className="mt-2">
                <strong>Cifras:</strong>
                <pre className="bg-gray-100 p-2 text-sm whitespace-pre-wrap">{musica.chords}</pre>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
