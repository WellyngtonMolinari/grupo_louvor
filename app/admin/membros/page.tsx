'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a00001737acf313'

interface Membro {
  $id: string
  name: string
  roles: string[]  // corrigido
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
  const [roles, setRoles] = useState<string[]>([])
  const [membros, setMembros] = useState<Membro[]>([])
  const [editId, setEditId] = useState<string | null>(null)

  const getMembros = async () => {
    const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')])
    setMembros(res.documents as unknown as Membro[])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const data = { name, roles } // corrigido

    if (editId) {
      await databases.updateDocument(databaseId, collectionId, editId, data)
      setEditId(null)
    } else {
      await databases.createDocument(databaseId, collectionId, ID.unique(), data)
    }

    setName('')
    setRoles([])
    getMembros()
  }

  const handleEdit = (membro: Membro) => {
    setEditId(membro.$id)
    setName(membro.name)
    setRoles(membro.roles) // corrigido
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

        <div className="space-y-2">
          <label className="block font-medium">Funções</label>
          <div className="flex flex-wrap gap-2">
            {roleOptions.map((opt) => (
              <label key={opt.value} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  value={opt.value}
                  checked={roles.includes(opt.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setRoles((prev) => [...prev, opt.value])
                    } else {
                      setRoles((prev) => prev.filter((r) => r !== opt.value))
                    }
                  }}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          {editId ? 'Salvar Alterações' : 'Adicionar Membro'}
        </button>

        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null)
              setName('')
              setRoles([])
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
                <strong>{membro.name}</strong> - {membro.roles.map((r) => roleOptions.find(opt => opt.value === r)?.label).join(', ')}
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
