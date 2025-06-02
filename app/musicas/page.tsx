'use client'

import { useEffect, useState } from 'react'
import { Query } from 'appwrite'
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

export default function MusicasUsuarioPage() {
  const [musicas, setMusicas] = useState<Musica[]>([])
  const [filtro, setFiltro] = useState('')

  const getMusicas = async () => {
    const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')])
    setMusicas(res.documents as unknown as Musica[])
  }

  useEffect(() => {
    getMusicas()
  }, [])

  const musicasFiltradas = musicas.filter((musica) =>
    musica.title.toLowerCase().includes(filtro.toLowerCase())
  )

  return (
    <main className="p-4 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-center">🎶 Músicas do Louvor</h1>

      <input
        type="text"
        placeholder="Buscar por título..."
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="w-full border px-3 py-2 rounded"
      />

      {musicasFiltradas.length === 0 ? (
        <p className="text-center text-gray-500">Nenhuma música encontrada.</p>
      ) : (
        <ul className="space-y-6">
          {musicasFiltradas.map((musica) => (
            <li key={musica.$id} className="border rounded-lg p-4 shadow-sm">
              <h2 className="text-lg font-semibold">{musica.title}</h2>
              <p className="text-sm text-gray-600 mb-1">Tom: {musica.key}</p>
              <a
                href={musica.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline text-sm"
              >
                Ouvir música
              </a>

              <div className="mt-3">
                <p className="font-semibold">Letra:</p>
                <pre className="bg-gray-100 p-2 text-sm whitespace-pre-wrap rounded">{musica.lyrics}</pre>
              </div>

              <div className="mt-3">
                <p className="font-semibold">Cifras:</p>
                <pre className="bg-gray-100 p-2 text-sm whitespace-pre-wrap rounded">{musica.chords}</pre>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}