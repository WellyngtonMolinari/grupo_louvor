'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a00001737acf313'

interface Membro {
  $id: string
  name: string
  role: string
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

export default function MembrosAdminPage() {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [membros, setMembros] = useState<Membro[]>([])
  const [editId, setEditId] = useState<string | null>(null)

  const getMembros = async () => {
    const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')])
    setMembros(res.documents as unknown as Membro[])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const data = { name, role }

    if (editId) {
      await databases.updateDocument(databaseId, collectionId, editId, data)
      setEditId(null)
    } else {
      await databases.createDocument(databaseId, collectionId, ID.unique(), data)
    }

    setName('')
    setRole('')
    getMembros()
  }

  const handleEdit = (membro: Membro) => {
    setEditId(membro.$id)
    setName(membro.name)
    setRole(membro.role)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este membro?')) {
      await databases.deleteDocument(databaseId, collectionId, id)
      getMembros()
    }
  }

  useEffect(() => {
    getMembros()
  }, [])

  return (
    <main className="p-4 max-w-xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">👤 Gerenciar Membros</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Nome do membro"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        />

        <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            required
            >
            <option value="" disabled>Selecione a função</option>
            {roleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                {opt.label}
                </option>
            ))}
        </select>


        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          {editId ? 'Salvar Alterações' : 'Adicionar Membro'}
        </button>

        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null)
              setName('')
              setRole('')
            }}
            className="ml-2 bg-gray-500 text-white px-4 py-2 rounded"
          >
            Cancelar
          </button>
        )}
      </form>

      <div>
        <h2 className="text-lg font-semibold mt-6">📋 Membros cadastrados:</h2>
        <ul className="mt-2 space-y-4">
          {membros.map((membro) => (
            <li key={membro.$id} className="border rounded p-3 flex justify-between items-center">
              <div>
                <strong>{membro.name}</strong> - {membro.role}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(membro)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(membro.$id)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
