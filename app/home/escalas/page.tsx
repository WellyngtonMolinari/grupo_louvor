'use client'

import { useEffect, useState } from 'react'
import { databases } from '@/lib/appwrite'
import { Query } from 'appwrite'

const databaseId = '683a470f0024487be249'
const escalasCollection = '683a4a8300222bee5da5'

interface Escala {
  $id: string
  date: string
  period: string
  members: string // JSON
  songs: string   // JSON
}

const roleLabels: Record<string, string> = {
  vocal: '🎤 Vocal',
  violão: '🎸 Violão',
  guitarra: '🎸 Guitarra',
  baixo: '🎸 Baixo',
  teclado: '🎹 Teclado',
  bateria: '🥁 Bateria',
  ministrador: '🙌 Ministrador',
  devocionador: '🙏 Devocionador',
  técnico: '🔊 Técnico de som',
}

export default function ResumoEscalasPage() {
  const [escalas, setEscalas] = useState<Escala[]>([])

  useEffect(() => {
    const fetchData = async () => {
      const response = await databases.listDocuments(databaseId, escalasCollection, [
        Query.orderDesc('$createdAt'),
      ])
      setEscalas(response.documents as unknown as Escala[])
    }

    fetchData()
  }, [])

  return (
    <main className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-center">📋 Resumo das Escalas</h1>

      {escalas.length === 0 ? (
        <p className="text-center text-gray-500">Nenhuma escala cadastrada ainda.</p>
      ) : (
        <ul className="space-y-4">
          {escalas.map((escala) => {
            const members = JSON.parse(escala.members)
            const songs = JSON.parse(escala.songs)
            const sortedRoles = Object.keys(roleLabels)

            return (
              <li key={escala.$id} className="border rounded-lg p-4 shadow-sm bg-white">
                <div className="font-semibold text-lg">
                  📅 {new Date(escala.date).toLocaleDateString()} - {escala.period === 'manhã' ? '🌅 Manhã (EBD)' : '🌙 Noite (Culto Adoração)'}
                </div>
                <div className="mt-2">
                  <strong>🎶 Músicas:</strong>
                  <ul className="list-disc ml-5">
                    {songs.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-3">
                  <strong>👥 Equipe escalada:</strong>
                  <ul className="ml-5 mt-1 space-y-1">
                    {sortedRoles.map((role) =>
                      members[role] ? (
                        <li key={role}>
                          <strong>{roleLabels[role] || role}:</strong> {members[role]}
                        </li>
                      ) : null
                    )}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}