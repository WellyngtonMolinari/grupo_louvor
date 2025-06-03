'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite' // Assuming this path is correct

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a8300222bee5da5'
const membrosCollectionId = '683a4a00001737acf313'
const musicasCollectionId = '683a47460009c3f3aaba'

interface Escala {
  $id: string
  date: string
  period: string
  members: string // JSON string: Record<string, string[]>
  songs: string   // JSON string: string[]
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
  // Changed to support multiple members per role
  const [selectedMembersByRole, setSelectedMembersByRole] = useState<Record<string, string[]>>({}) 
  const [escalas, setEscalas] = useState<Escala[]>([])
  const [membros, setMembros] = useState<Membro[]>([])
  const [musicas, setMusicas] = useState<Musica[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [musicSearchTerm, setMusicSearchTerm] = useState('') // State for music search

  const getData = async () => {
    try {
      const [resEscalas, resMembros, resMusicas] = await Promise.all([
        databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')]),
        databases.listDocuments(databaseId, membrosCollectionId),
        databases.listDocuments(databaseId, musicasCollectionId, [Query.orderAsc('title')]), // Order songs alphabetically
      ])
      setEscalas(resEscalas.documents as unknown as Escala[])
      setMembros(resMembros.documents as unknown as Membro[])
      setMusicas(resMusicas.documents as unknown as Musica[])
    } catch (error) {
      console.error("Erro ao buscar dados:", error)
      // Add user feedback here if needed
    }
  }

  // Generic handler for song checkboxes
  const handleSongCheckboxChange = (songTitle: string) => {
    setSelectedSongs((prevSelected) =>
      prevSelected.includes(songTitle)
        ? prevSelected.filter((item) => item !== songTitle)
        : [...prevSelected, songTitle]
    )
  }

  // Handler for member checkboxes
  const handleMemberCheckboxChange = (memberName: string, role: string) => {
    setSelectedMembersByRole((prevSelected) => {
      const currentSelection = prevSelected[role] || []
      let newSelection
      if (currentSelection.includes(memberName)) {
        newSelection = currentSelection.filter((name) => name !== memberName)
      } else {
        newSelection = [...currentSelection, memberName]
      }
      // Return a new object to trigger state update
      const updatedSelection = { ...prevSelected, [role]: newSelection }
      // Remove role if no members are selected
      if (newSelection.length === 0) {
        delete updatedSelection[role]
      }
      return updatedSelection
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Filter out roles with empty member arrays before saving
    const membersToSave = Object.entries(selectedMembersByRole)
      .filter(([_, members]) => members.length > 0)
      .reduce((acc, [role, members]) => {
        acc[role] = members
        return acc
      }, {} as Record<string, string[]>)

    const data = {
      date,
      period,
      members: JSON.stringify(membersToSave),
      songs: JSON.stringify(selectedSongs),
    }

    try {
      if (editId) {
        await databases.updateDocument(databaseId, collectionId, editId, data)
        setEditId(null)
      } else {
        await databases.createDocument(databaseId, collectionId, ID.unique(), data)
      }

      // Reset form
      setDate('')
      setPeriod('')
      setSelectedSongs([])
      setSelectedMembersByRole({})
      setMusicSearchTerm('')
      getData() // Refresh data
    } catch (error) {
      console.error("Erro ao salvar escala:", error)
      // Add user feedback here
    }
  }

  const handleEdit = (escala: Escala) => {
    setEditId(escala.$id)
    // Ensure date is formatted correctly for the input type='date'
    try {
        const dateObject = new Date(escala.date);
        // Adding timezone offset to prevent date shifting
        const timezoneOffset = dateObject.getTimezoneOffset() * 60000; // offset in milliseconds
        const adjustedDate = new Date(dateObject.getTime() + timezoneOffset);
        setDate(adjustedDate.toISOString().slice(0, 10));
    } catch (e) {
        console.error("Error parsing date:", e);
        setDate(''); // Fallback or handle error
    }
    setPeriod(escala.period)
    try {
      setSelectedSongs(JSON.parse(escala.songs || '[]'))
    } catch (e) {
      console.error("Error parsing songs:", e)
      setSelectedSongs([])
    }
    try {
      // Ensure members are parsed correctly, default to empty object if invalid
      const parsedMembers = JSON.parse(escala.members || '{}')
      setSelectedMembersByRole(typeof parsedMembers === 'object' && parsedMembers !== null ? parsedMembers : {})
    } catch (e) {
      console.error("Error parsing members:", e)
      setSelectedMembersByRole({})
    }
    setMusicSearchTerm('') // Reset search on edit
    window.scrollTo(0, 0) // Scroll to top to see the form
  }

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir esta escala? Esta ação não pode ser desfeita.')) {
      try {
        await databases.deleteDocument(databaseId, collectionId, id)
        getData() // Refresh data
        // Reset form if the deleted item was being edited
        if (editId === id) {
            setEditId(null)
            setDate('')
            setPeriod('')
            setSelectedSongs([])
            setSelectedMembersByRole({})
            setMusicSearchTerm('')
        }
      } catch (error) {
        console.error("Erro ao excluir escala:", error)
        // Add user feedback here
      }
    }
  }

  useEffect(() => {
    getData()
  }, [])

  // Filtered music list based on search term
  const filteredMusicas = musicas.filter(m =>
    m.title.toLowerCase().includes(musicSearchTerm.toLowerCase())
  )

  return (
    <main className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-8 bg-gray-50 rounded-lg shadow-md">
      <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-6">📅 Gerenciar Escalas</h1>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Data:</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-1">Turno:</label>
            <select
              id="period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white"
              required
            >
              <option value="" disabled>-- Selecione o turno --</option>
              <option value="manhã">🌅 Escola Dominical (manhã)</option>
              <option value="noite">🌙 Culto de Adoração (noite)</option>
            </select>
          </div>
        </div>

        {/* Music Selection with Search */}
        <div>
          <label htmlFor="music-search" className="block text-sm font-medium text-gray-700 mb-1">🎶 Músicas:</label>
          <input
            id="music-search"
            type="text"
            placeholder="Buscar música..."
            value={musicSearchTerm}
            onChange={(e) => setMusicSearchTerm(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 mb-3"
          />
          <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50">
            {filteredMusicas.length > 0 ? (
              filteredMusicas.map((m) => (
                <label key={m.$id} className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                    checked={selectedSongs.includes(m.title)}
                    onChange={() => handleSongCheckboxChange(m.title)}
                  />
                  <span className="text-sm text-gray-700">{m.title}</span>
                </label>
              ))
            ) : (
              <p className="text-sm text-gray-500 col-span-full text-center">Nenhuma música encontrada.</p>
            )}
          </div>
        </div>

        {/* Member Selection per Role (Multiple) */}
        <div className="space-y-4">
          <p className="text-sm font-medium text-gray-700">👤 Membros por função:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(roleLabels).map(([role, label]) => {
              const membrosDaFuncao = membros.filter((m) => {
                // Ensure m.roles is always an array for consistent checking
                const roles = Array.isArray(m.roles) ? m.roles : typeof m.roles === 'string' ? [m.roles] : []
                return roles.includes(role)
              })

              return (
                <div key={role} className="border border-gray-200 rounded-md p-3 bg-gray-50">
                  <label className="block font-semibold text-sm text-gray-800 mb-2">{label}</label>
                  {membrosDaFuncao.length > 0 ? (
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {membrosDaFuncao.map((m) => (
                        <label key={m.$id} className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                            checked={(selectedMembersByRole[role] || []).includes(m.name)}
                            onChange={() => handleMemberCheckboxChange(m.name, role)}
                          />
                          <span className="text-sm text-gray-700">{m.name}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 italic">Nenhum membro habilitado para esta função.</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null)
                setDate('')
                setPeriod('')
                setSelectedSongs([])
                setSelectedMembersByRole({})
                setMusicSearchTerm('')
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition duration-150 ease-in-out"
            >
              Cancelar Edição
            </button>
          )}
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium shadow-sm transition duration-150 ease-in-out"
          >
            {editId ? '💾 Salvar Alterações' : '➕ Adicionar Escala'}
          </button>
        </div>
      </form>

      {/* Display Registered Schedules */}
      <div>
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mt-10 mb-4">📋 Escalas Cadastradas:</h2>
        {escalas.length > 0 ? (
          <ul className="space-y-4">
            {escalas.map((escala) => {
              let membersByRole: Record<string, string[]> = {}
              try {
                const parsed = JSON.parse(escala.members || '{}')
                if (typeof parsed === 'object' && parsed !== null) {
                  membersByRole = parsed
                }
              } catch (e) {
                console.error("Error parsing members for display:", e)
              }

              let songs: string[] = []
              try {
                const parsedSongs = JSON.parse(escala.songs || '[]')
                if (Array.isArray(parsedSongs)) {
                  songs = parsedSongs
                }
              } catch (e) {
                console.error("Error parsing songs for display:", e)
              }

              const sortedRoles = Object.keys(roleLabels) // Maintain predefined order

              let displayDate = 'Data inválida'
              try {
                  const dateObject = new Date(escala.date);
                  // Adding timezone offset to prevent date shifting
                  const timezoneOffset = dateObject.getTimezoneOffset() * 60000;
                  const adjustedDate = new Date(dateObject.getTime() + timezoneOffset);
                  if (!isNaN(adjustedDate.getTime())) {
                      displayDate = adjustedDate.toLocaleDateString('pt-BR');
                  }
              } catch (e) {
                  console.error("Error formatting date for display:", e);
              }

              return (
                <li key={escala.$id} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-gray-800">📅 Dia: <span className="font-normal">{displayDate}</span></div>
                      <div className="font-semibold text-gray-800">🕑 Turno: <span className="font-normal">{escala.period === 'manhã' ? '🌅 Manhã (EBD)' : '🌙 Noite (Culto Adoração)'}</span></div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(escala)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-xs font-medium shadow-sm transition duration-150 ease-in-out"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(escala.$id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium shadow-sm transition duration-150 ease-in-out"
                      >
                        🗑️ Excluir
                      </button>
                    </div>
                  </div>
                  <div>
                    <strong className="text-sm font-medium text-gray-700">🎶 Músicas:</strong>
                    <p className="text-sm text-gray-600 pl-2">{songs.length > 0 ? songs.join(', ') : 'Nenhuma música selecionada.'}</p>
                  </div>
                  <div>
                    <strong className="text-sm font-medium text-gray-700">👤 Escalados:</strong>
                    <ul className="ml-4 list-disc list-inside space-y-1 text-sm text-gray-600">
                      {sortedRoles
                        .filter(role => membersByRole[role] && membersByRole[role].length > 0) // Only show roles with members
                        .map((role) => (
                          <li key={role}>
                            <strong className="text-gray-700">{roleLabels[role] || role}:</strong> {membersByRole[role].join(', ')}
                          </li>
                        ))}
                      {/* Show message if no members were assigned */}
                      {Object.keys(membersByRole).filter(role => membersByRole[role]?.length > 0).length === 0 && (
                        <li className="text-gray-500 italic">Nenhum membro escalado.</li>
                      )}
                    </ul>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-center text-gray-500 mt-6">Nenhuma escala cadastrada ainda.</p>
        )}
      </div>
    </main>
  )
}