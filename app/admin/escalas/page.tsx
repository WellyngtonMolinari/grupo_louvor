'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a8300222bee5da5'

interface Escala {
  $id: string
  date: string
}

export default function EscalasAdminPage() {
  const [date, setDate] = useState('')
  const [escalas, setEscalas] = useState<Escala[]>([])
  const [editId, setEditId] = useState<string | null>(null)

  const getEscalas = async () => {
    const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')])
    setEscalas(res.documents as unknown as Escala[])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const data = { date }

    if (editId) {
      await databases.updateDocument(databaseId, collectionId, editId, data)
      setEditId(null)
    } else {
      await databases.createDocument(databaseId, collectionId, ID.unique(), data)
    }

    setDate('')
    getEscalas()
  }

  const handleEdit = (escala: Escala) => {
    setEditId(escala.$id)
    setDate(escala.date.split('T')[0])
  }

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta escala?')) {
      await databases.deleteDocument(databaseId, collectionId, id)
      getEscalas()
    }
  }

  useEffect(() => {
    getEscalas()
  }, [])

  return (
    <main className="p-4 max-w-xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">📅 Gerenciar Escalas</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          {editId ? 'Salvar Alterações' : 'Adicionar Escala'}
        </button>
        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null)
              setDate('')
            }}
            className="ml-2 bg-gray-500 text-white px-4 py-2 rounded"
          >
            Cancelar
          </button>
        )}
      </form>

      <div>
        <h2 className="text-lg font-semibold mt-6">📋 Escalas cadastradas:</h2>
        <ul className="mt-2 space-y-4">
          {escalas.map((escala) => (
            <li key={escala.$id} className="border rounded p-3 flex justify-between items-center">
              <span>{new Date(escala.date).toLocaleDateString('pt-BR')}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(escala)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(escala.$id)}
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
