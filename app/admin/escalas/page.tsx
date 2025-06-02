'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a8300222bee5da5'

interface Escala {
  $id: string
  date: string
  period: string
  members: string // JSON string
  songs: string   // JSON string
}

interface Membro {
  $id: string
  name: string
  roles: string[]
}

interface Musica {
  $id: string
  title: string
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

export default function EscalasAdminPage() {
  const [date, setDate] = useState('')
  const [period, setPeriod] = useState('')
  const [selectedSongs, setSelectedSongs] = useState<string[]>([])
  const [selectedMembersByRole, setSelectedMembersByRole] = useState<Record<string, string>>({})
  const [escalas, setEscalas] = useState<Escala[]>([])
  const [membros, setMembros] = useState<Membro[]>([])
  const [musicas, setMusicas] = useState<Musica[]>([])
  const [editId, setEditId] = useState<string | null>(null)

  const getData = async () => {
    const [resEscalas, resMembros, resMusicas] = await Promise.all([
      databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')]),
      databases.listDocuments(databaseId, '683a4a00001737acf313'),
      databases.listDocuments(databaseId, '683a47460009c3f3aaba'),
    ])
    setEscalas(resEscalas.documents as unknown as Escala[])
    setMembros(resMembros.documents as unknown as Membro[])
    setMusicas(resMusicas.documents as unknown as Musica[])
  }

  const handleCheckboxChange = (value: string, list: string[], setList: (val: string[]) => void) => {
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value))
    } else {
      setList([...list, value])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const data = {
      date,
      period,
      members: JSON.stringify(selectedMembersByRole),
      songs: JSON.stringify(selectedSongs),
    }

    if (editId) {
      await databases.updateDocument(databaseId, collectionId, editId, data)
      setEditId(null)
    } else {
      await databases.createDocument(databaseId, collectionId, ID.unique(), data)
    }

    setDate('')
    setPeriod('')
    setSelectedSongs([])
    setSelectedMembersByRole({})
    getData()
  }

  const handleEdit = (escala: Escala) => {
    setEditId(escala.$id)
    setDate(escala.date.slice(0, 10))
    setPeriod(escala.period)
    setSelectedSongs(JSON.parse(escala.songs))
    setSelectedMembersByRole(JSON.parse(escala.members))
  }

  const handleDelete = async (id: string) => {
    if (confirm('Deseja excluir esta escala?')) {
      await databases.deleteDocument(databaseId, collectionId, id)
      getData()
    }
  }

  useEffect(() => {
    getData()
  }, [])

  return (
    <main className="p-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">📅 Gerenciar Escalas</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        />

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="w-full border px-3 py-2 rounded"
          required
        >
          <option value="" disabled>Selecione o turno</option>
          <option value="manhã">🌅 Escola Dominical (manhã)</option>
          <option value="noite">🌙 Culto de Adoração (noite)</option>
        </select>

        <div>
          <p className="font-semibold mb-2">🎶 Músicas:</p>
          <div className="grid grid-cols-2 gap-2">
            {musicas.map((m) => (
              <label key={m.$id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedSongs.includes(m.title)}
                  onChange={() => handleCheckboxChange(m.title, selectedSongs, setSelectedSongs)}
                />
                {m.title}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <p className="font-semibold">👤 Membros por função:</p>
          {Object.entries(roleLabels).map(([role, label]) => {
            const membrosDaFuncao = membros.filter((m) => {
              const roles = Array.isArray(m.roles) ? m.roles : typeof m.roles === 'string' ? [m.roles] : []
              return roles.includes(role)
            })

            return (
              <div key={role}>
                <label className="block font-medium mb-1">{label}</label>
                <select
                  value={selectedMembersByRole[role] || ''}
                  onChange={(e) =>
                    setSelectedMembersByRole({ ...selectedMembersByRole, [role]: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded"
                >
                  <option value="">-- Selecione --</option>
                  {membrosDaFuncao.map((m) => (
                    <option key={m.$id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )
          })}
        </div>

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          {editId ? 'Salvar Alterações' : 'Adicionar Escala'}
        </button>

        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null)
              setDate('')
              setPeriod('')
              setSelectedSongs([])
              setSelectedMembersByRole({})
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
          {escalas.map((escala) => {
            const membersByRole = JSON.parse(escala.members)
            const sortedRoles = Object.keys(roleLabels) // manter a ordem predefinida

            return (
              <li key={escala.$id} className="border rounded p-3 space-y-1">
                <div><strong>📅 Dia:</strong> {new Date(escala.date).toLocaleDateString()}</div>
                <div><strong>🕑 Turno:</strong> {escala.period === 'manhã' ? '🌅 Manhã (EBD)' : '🌙 Noite (Culto Adoração)'}</div>
                <div><strong>🎶 Músicas:</strong> {JSON.parse(escala.songs).join(', ')}</div>
                <div><strong>👤 Escalados:</strong></div>
                <ul className="ml-4 list-disc">
                  {sortedRoles.map((role) =>
                    membersByRole[role] ? (
                      <li key={role}>
                        <strong>{roleLabels[role] || role}:</strong> {membersByRole[role]}
                      </li>
                    ) : null
                  )}
                </ul>
                <div className="flex gap-2 mt-2">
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
            )
          })}
        </ul>
      </div>
    </main>
  )
}