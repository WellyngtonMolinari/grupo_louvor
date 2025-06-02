'use client'

import { useEffect, useState } from 'react'
import { Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a00001737acf313'

interface Membro {
  $id: string
  name: string
  roles: string[]
}

const roleOptions = [
  { label: '🎤 Vocal', value: 'vocal' },
  { label: '🎸 Violão', value: 'violão' },
  { label: '🎸 Guitarra', value: 'guitarra' },
  { label: '🎸 Baixo', value: 'baixo' },
  { label: '🎹 Teclado', value: 'teclado' },
  { label: '🥁 Bateria', value: 'bateria' },
  { label: '🙌 Ministrador', value: 'ministrador' },
  { label: '🙏 Devocionador', value: 'devocionador' },
  { label: '🔊 Técnico de som', value: 'técnico' },
]

export default function MembrosUsuarioPage() {
  const [membros, setMembros] = useState<Membro[]>([])

  const getMembros = async () => {
    const res = await databases.listDocuments(databaseId, collectionId, [Query.orderAsc('name')])
    setMembros(res.documents as unknown as Membro[])
  }

  useEffect(() => {
    getMembros()
  }, [])

  return (
    <main className="p-4 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-center">👥 Membros do Louvor</h1>

      {membros.length === 0 ? (
        <p className="text-center text-gray-500">Nenhum membro encontrado.</p>
      ) : (
        <ul className="space-y-4">
          {membros.map((membro) => (
            <li key={membro.$id} className="border rounded-lg p-4 shadow-sm">
              <h2 className="text-lg font-semibold">{membro.name}</h2>
              <p className="text-sm text-gray-600">
                Funções: {membro.roles.map((r) => roleOptions.find((opt) => opt.value === r)?.label).join(', ')}
              </p>

              {/* Futuras estatísticas */}
              <div className="mt-2 text-sm text-gray-500 italic">
                Estatísticas em breve: escalado como vocal, ministrador, etc.
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}