'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a00001737acf313'

interface Membro {
  $id: string
  name: string
  roles: string[]
}

const roleOptions = [
  { label: '🎤 Vocal', value: 'vocal', category: 'musical' },
  { label: '🎸 Violão', value: 'violão', category: 'musical' },
  { label: '🎸 Guitarra', value: 'guitarra', category: 'musical' },
  { label: '🎸 Baixo', value: 'baixo', category: 'musical' },
  { label: '🎹 Teclado', value: 'teclado', category: 'musical' },
  { label: '🥁 Bateria', value: 'bateria', category: 'musical' },
  { label: '🙌 Ministrador', value: 'ministrador', category: 'ministerial' },
  { label: '🙏 Devocionador', value: 'devocionador', category: 'ministerial' },
  { label: '🔊 Técnico de som', value: 'técnico', category: 'tecnico' },
]

const categoryLabels = {
  musical: 'Instrumentos e Vocal',
  ministerial: 'Ministério',
  tecnico: 'Técnico'
}

export default function MembrosAdminPage() {
  const [name, setName] = useState('')
  const [roles, setRoles] = useState<string[]>([])
  const [membros, setMembros] = useState<Membro[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const getMembros = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await databases.listDocuments(databaseId, collectionId, [Query.orderAsc('name')])
      setMembros(res.documents as unknown as Membro[])
    } catch (err) {
      console.error("Erro ao buscar membros:", err)
      setError("Falha ao carregar os membros. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setName('')
    setRoles([])
    setEditId(null)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (roles.length === 0) {
      setError("Por favor, selecione pelo menos uma função para o membro.")
      return
    }

    const data = { name: name.trim(), roles }

    try {
      setIsLoading(true)
      if (editId) {
        await databases.updateDocument(databaseId, collectionId, editId, data)
        setEditId(null)
      } else {
        await databases.createDocument(databaseId, collectionId, ID.unique(), data)
      }

      resetForm()
      getMembros()
    } catch (err) {
      console.error("Erro ao salvar membro:", err)
      setError("Falha ao salvar o membro. Verifique os dados e tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (membro: Membro) => {
    setEditId(membro.$id)
    setName(membro.name)
    setRoles(membro.roles)
    setError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este membro? Esta ação não pode ser desfeita.')) {
      setError(null)
      try {
        setIsLoading(true)
        await databases.deleteDocument(databaseId, collectionId, id)
        
        if (editId === id) {
          resetForm()
        }
        
        getMembros()
      } catch (err) {
        console.error("Erro ao excluir membro:", err)
        setError("Falha ao excluir o membro.")
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleRoleToggle = (roleValue: string) => {
    setRoles(prev => 
      prev.includes(roleValue)
        ? prev.filter(r => r !== roleValue)
        : [...prev, roleValue]
    )
  }

  // Filtrar membros
  const filteredMembros = membros.filter(membro => {
    const matchesSearch = membro.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         membro.roles.some(role => 
                           roleOptions.find(opt => opt.value === role)?.label.toLowerCase().includes(searchTerm.toLowerCase())
                         )
    
    const matchesCategory = selectedCategory === 'all' || 
                           membro.roles.some(role => 
                             roleOptions.find(opt => opt.value === role)?.category === selectedCategory
                           )
    
    return matchesSearch && matchesCategory
  })

  // Agrupar funções por categoria
  const rolesByCategory = roleOptions.reduce((acc, role) => {
    if (!acc[role.category]) {
      acc[role.category] = []
    }
    acc[role.category].push(role)
    return acc
  }, {} as Record<string, typeof roleOptions>)

  useEffect(() => {
    getMembros()
  }, [])

  if (isLoading && membros.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="text-gray-600">Carregando membros...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header da página */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-2xl">👤</span>
            <span>Gerenciar Membros</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Cadastre e organize os membros da equipe de louvor
          </p>
        </div>
        <div className="flex items-center gap-2 bg-purple-50 px-3 py-2 rounded-lg border border-purple-200">
          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
          <span className="text-sm font-medium text-purple-800">
            {membros.length} membro{membros.length !== 1 ? 's' : ''} cadastrado{membros.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Alert de erro */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md shadow-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Formulário */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 px-4 sm:px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
            {editId ? (
              <>
                <span>✏️</span>
                <span>Editar Membro</span>
                <span className="hidden sm:inline text-sm font-normal text-gray-600">- {name}</span>
              </>
            ) : (
              <>
                <span>➕</span>
                <span>Novo Membro</span>
              </>
            )}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Nome do membro */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Nome completo <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              placeholder="Ex: João Silva"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
              disabled={isLoading}
            />
          </div>

          {/* Funções por categoria */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Funções <span className="text-red-500">*</span>
              <span className="text-xs text-gray-500 font-normal ml-2">
                ({roles.length} selecionada{roles.length !== 1 ? 's' : ''})
              </span>
            </label>

            <div className="space-y-4">
              {Object.entries(rolesByCategory).map(([category, categoryRoles]) => (
                <div key={category} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-sm text-gray-800 mb-3 flex items-center gap-2">
                    {category === 'musical' && <span>🎵</span>}
                    {category === 'ministerial' && <span>🙌</span>}
                    {category === 'tecnico' && <span>🔊</span>}
                    {categoryLabels[category as keyof typeof categoryLabels]}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {categoryRoles.map((role) => (
                      <label
                        key={role.value}
                        className={`flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
                          roles.includes(role.value)
                            ? 'bg-blue-100 border-2 border-blue-300 text-blue-800'
                            : 'bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          value={role.value}
                          checked={roles.includes(role.value)}
                          onChange={() => handleRoleToggle(role.value)}
                          className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-50"
                          disabled={isLoading}
                        />
                        <span className="text-sm font-medium">{role.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Botões do formulário */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-6 border-t border-gray-200">
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg text-sm font-medium shadow-sm transition-colors duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancelar Edição
                </span>
              </button>
            )}
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg text-sm font-medium shadow-sm transition-colors duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              <span className="flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {editId ? 'Salvando...' : 'Adicionando...'}
                  </>
                ) : editId ? (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Salvar Alterações
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Adicionar Membro
                  </>
                )}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Lista de membros */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        {/* Header da lista com filtros */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 sm:px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
              <span>👥</span>
              <span>Membros Cadastrados</span>
            </h2>

            {/* Filtros */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {/* Filtro por categoria */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 px-3 py-2 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-sm"
              >
                <option value="all">Todas as funções</option>
                <option value="musical">🎵 Instrumentos e Vocal</option>
                <option value="ministerial">🙌 Ministério</option>
                <option value="tecnico">🔊 Técnico</option>
              </select>

              {/* Campo de busca */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Buscar membro..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 border border-gray-300 pl-10 pr-4 py-2 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg className="h-4 w-4 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Conteúdo da lista */}
        <div className="p-4 sm:p-6">
          {isLoading && membros.length > 0 && (
            <div className="text-center py-4">
              <div className="flex justify-center mb-2">
                <svg className="animate-spin h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <p className="text-sm text-gray-600">Atualizando lista...</p>
            </div>
          )}

          {filteredMembros.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👤</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || selectedCategory !== 'all' ? 'Nenhum membro encontrado' : 'Nenhum membro cadastrado'}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || selectedCategory !== 'all' 
                  ? 'Tente ajustar os filtros de busca.' 
                  : 'Comece adicionando o primeiro membro da equipe.'}
              </p>
              {(searchTerm || selectedCategory !== 'all') && (
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedCategory('all')
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredMembros.map((membro) => (
                <div key={membro.$id} className="border border-gray-200 rounded-xl p-4 sm:p-6 bg-white hover:shadow-md transition-all duration-200">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    {/* Informações do membro */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                        {membro.name}
                      </h3>
                      
                      {/* Funções do membro */}
                      <div className="space-y-2">
                        {Object.entries(rolesByCategory).map(([category, categoryRoles]) => {
                          const memberRolesInCategory = membro.roles.filter(role => 
                            categoryRoles.some(opt => opt.value === role)
                          )
                          
                          if (memberRolesInCategory.length === 0) return null
                          
                          return (
                            <div key={category} className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                {categoryLabels[category as keyof typeof categoryLabels]}:
                              </span>
                              {memberRolesInCategory.map((role, index) => {
                                const roleOption = roleOptions.find(opt => opt.value === role)
                                return (
                                  <span
                                    key={role}
                                    className={`text-xs font-medium px-2 py-1 rounded-full ${
                                      category === 'musical' ? 'bg-blue-100 text-blue-700' :
                                      category === 'ministerial' ? 'bg-green-100 text-green-700' :
                                      'bg-purple-100 text-purple-700'
                                    }`}
                                  >
                                    {roleOption?.label || role}
                                  </span>
                                )
                              })}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Botões de ação */}
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(membro)}
                        className="inline-flex items-center bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                        disabled={isLoading}
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(membro.$id)}
                        className="inline-flex items-center bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                        disabled={isLoading}
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
      }
