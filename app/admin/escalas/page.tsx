'use client'

import { useEffect, useState, useCallback } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite'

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
  roles: string[] | string | null
}

interface Musica {
  $id: string
  title: string | null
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

function safeJsonParse<T>(jsonString: string | null | undefined, defaultValue: T): T {
  if (jsonString == null) {
    return defaultValue;
  }
  try {
    const parsed = JSON.parse(jsonString);
    if (typeof defaultValue === 'object' && defaultValue !== null) {
        if (Array.isArray(defaultValue) && Array.isArray(parsed)) {
            return parsed as T;
        } else if (!Array.isArray(defaultValue) && typeof parsed === 'object' && parsed !== null) {
            return parsed as T;
        }
    }
    console.warn("Parsed JSON structure mismatch or not object/array, returning default value.", "String:", jsonString);
    return defaultValue;
  } catch (e) {
    console.error("Failed to parse JSON:", e, "String:", jsonString);
    return defaultValue;
  }
}

function safeFormatDateForInput(dateString: string | null | undefined): string {
    if (!dateString) return '';
    try {
        const dateObject = new Date(dateString);
        if (isNaN(dateObject.getTime())) {
            console.error("Invalid date string received:", dateString);
            return '';
        }
        const timezoneOffset = dateObject.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(dateObject.getTime() + timezoneOffset);
        return adjustedDate.toISOString().slice(0, 10);
    } catch (e) {
        console.error("Error processing date for input:", e, "Date string:", dateString);
        return '';
    }
}

function safeFormatDateForDisplay(dateString: string | null | undefined): string {
    if (!dateString) return 'Data inválida';
    try {
        const dateObject = new Date(dateString);
        if (isNaN(dateObject.getTime())) {
            console.error("Invalid date string received for display:", dateString);
            return 'Data inválida';
        }
        const timezoneOffset = dateObject.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(dateObject.getTime() + timezoneOffset);
        return adjustedDate.toLocaleDateString('pt-BR');
    } catch (e) {
        console.error("Error processing date for display:", e, "Date string:", dateString);
        return 'Erro na data';
    }
}

export default function EscalasAdminPage() {
  const [date, setDate] = useState('');
  const [period, setPeriod] = useState('');
  const [selectedSongs, setSelectedSongs] = useState<string[]>([]);
  const [selectedMembersByRole, setSelectedMembersByRole] = useState<Record<string, string[]>>({});
  const [escalas, setEscalas] = useState<Escala[]>([]);
  const [membros, setMembros] = useState<Membro[]>([]);
  const [musicas, setMusicas] = useState<Musica[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [musicSearchTerm, setMusicSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

  const getData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [resEscalas, resMembros, resMusicas] = await Promise.all([
        databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')]),
        databases.listDocuments(databaseId, membrosCollectionId),
        databases.listDocuments(databaseId, musicasCollectionId, [Query.orderAsc("title"), Query.limit(100000)]),
      ]);
      setEscalas((resEscalas.documents as unknown as Escala[]) || []);
      setMembros((resMembros.documents as unknown as Membro[]) || []);
      setMusicas((resMusicas.documents as unknown as Musica[]) || []);
    } catch (err) {
      console.error("Erro ao buscar dados:", err);
      setError("Falha ao carregar os dados. Tente recarregar a página.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getData();
  }, [getData]);

  const handleSongCheckboxChange = (songTitle: string | null) => {
    if (!songTitle) return;
    setSelectedSongs((prevSelected) =>
      prevSelected.includes(songTitle)
        ? prevSelected.filter((item) => item !== songTitle)
        : [...prevSelected, songTitle]
    );
  };

  const handleMemberCheckboxChange = (memberName: string, role: string) => {
    setSelectedMembersByRole((prevSelected) => {
      const currentSelection = prevSelected[role] || [];
      let newSelection;
      if (currentSelection.includes(memberName)) {
        newSelection = currentSelection.filter((name) => name !== memberName);
      } else {
        newSelection = [...currentSelection, memberName];
      }
      const updatedSelection = { ...prevSelected, [role]: newSelection };
      if (newSelection.length === 0) {
        delete updatedSelection[role];
      }
      return updatedSelection;
    });
  };

  const resetForm = () => {
    setDate('');
    setPeriod('');
    setSelectedSongs([]);
    setSelectedMembersByRole({});
    setMusicSearchTerm('');
    setEditId(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const membersToSave = Object.entries(selectedMembersByRole)
      .filter(([, members]) => Array.isArray(members) && members.length > 0)
      .reduce((acc, [role, members]) => {
        acc[role] = members;
        return acc;
      }, {} as Record<string, string[]>);

    const data = {
      date,
      period,
      members: JSON.stringify(membersToSave),
      songs: JSON.stringify(selectedSongs),
    };

    try {
      setIsLoading(true);
      if (editId) {
        await databases.updateDocument(databaseId, collectionId, editId, data);
        setEditId(null);
      } else {
        await databases.createDocument(databaseId, collectionId, ID.unique(), data);
      }

      resetForm();
      await getData();
    } catch (err) {
      console.error("Erro ao salvar escala:", err);
      setError("Falha ao salvar a escala. Verifique os dados e tente novamente.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleEdit = (escala: Escala) => {
    if (!escala) return;
    setEditId(escala.$id);
    setDate(safeFormatDateForInput(escala.date));
    setPeriod(escala.period || '');
    setSelectedSongs(safeJsonParse<string[]>(escala.songs, []));
    setSelectedMembersByRole(safeJsonParse<Record<string, string[]>>(escala.members, {}));
    setMusicSearchTerm('');
    setError(null);
    setShowAdvancedOptions(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!id) return;
    if (confirm('Deseja realmente excluir esta escala? Esta ação não pode ser desfeita.')) {
      setError(null);
      try {
        setIsLoading(true);
        await databases.deleteDocument(databaseId, collectionId, id);
        if (editId === id) {
            resetForm();
        }
        await getData();
      } catch (err) {
        console.error("Erro ao excluir escala:", err);
        setError("Falha ao excluir a escala.");
      } finally {
          setIsLoading(false);
      }
    }
  };

  const moveSong = (fromIndex: number, toIndex: number) => {
    const newSongs = [...selectedSongs];
    const [movedSong] = newSongs.splice(fromIndex, 1);
    newSongs.splice(toIndex, 0, movedSong);
    setSelectedSongs(newSongs);
  };

  const removeSong = (index: number) => {
    setSelectedSongs(prev => prev.filter((_, i) => i !== index));
  };

  const filteredMusicas = musicas.filter(m =>
    m?.title?.toLowerCase().includes(musicSearchTerm.toLowerCase())
  );

  if (isLoading && escalas.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header da página */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-2xl">📅</span>
            <span>Gerenciar Escalas</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Organize a equipe de louvor para os cultos e atividades
          </p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-sm font-medium text-green-800">
            {escalas.length} escala{escalas.length !== 1 ? 's' : ''} cadastrada{escalas.length !== 1 ? 's' : ''}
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
        <div className="bg-gradient-to-r from-green-50 to-blue-50 px-4 sm:px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
            {editId ? (
              <>
                <span>✏️</span>
                <span>Editar Escala</span>
                <span className="hidden sm:inline text-sm font-normal text-gray-600">- {period && date ? `${period} de ${safeFormatDateForDisplay(date)}` : 'Editando'}</span>
              </>
            ) : (
              <>
                <span>➕</span>
                <span>Nova Escala</span>
              </>
            )}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Data e Turno */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                Data do culto <span className="text-red-500">*</span>
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-2">
                Período <span className="text-red-500">*</span>
              </label>
              <select
                id="period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-colors"
                required
                disabled={isLoading}
              >
                <option value="">Selecione o período</option>
                <option value="manhã">🌅 Escola Dominical (manhã)</option>
                <option value="noite">🌙 Culto de Adoração (noite)</option>
              </select>
            </div>
          </div>

          {/* Seleção de músicas */}
          <div>
            <label htmlFor="music-search" className="block text-sm font-medium text-gray-700 mb-2">
              🎶 Músicas do repertório
            </label>
            <div className="relative mb-3">
              <input
                id="music-search"
                type="text"
                placeholder="Buscar música para adicionar..."
                value={musicSearchTerm}
                onChange={(e) => setMusicSearchTerm(e.target.value)}
                className="w-full border border-gray-300 pl-10 pr-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                disabled={isLoading}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Lista de músicas disponíveis */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
              <div className="max-h-48 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {filteredMusicas.length > 0 ? (
                    filteredMusicas.map((m) => (
                      m?.title && (
                        <label key={m.$id} className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer text-sm">
                          <input
                            type="checkbox"
                            className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-50"
                            checked={selectedSongs.includes(m.title)}
                            onChange={() => handleSongCheckboxChange(m.title)}
                            disabled={isLoading}
                          />
                          <span className="text-gray-700 truncate">{m.title}</span>
                        </label>
                      )
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 col-span-full text-center py-4">
                      {musicSearchTerm ? 'Nenhuma música encontrada.' : 'Carregando músicas...'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Ordem das músicas selecionadas */}
            {selectedSongs.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-800 mb-3 flex items-center gap-2">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Ordem de execução ({selectedSongs.length} música{selectedSongs.length !== 1 ? 's' : ''})
                </h4>
                <div className="space-y-2">
                  {selectedSongs.map((song, index) => (
                    <div key={index} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-blue-200">
                      <span className="flex-shrink-0 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
                        {index + 1}
                      </span>
                      <span className="flex-1 text-sm text-gray-700">{song}</span>
                      
                      {/* Botões de reordenação */}
                      <div className="flex gap-1">
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => moveSong(index, index - 1)}
                            className="text-gray-400 hover:text-blue-600 p-1"
                            title="Mover para cima"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                            </svg>
                          </button>
                        )}
                        {index < selectedSongs.length - 1 && (
                          <button
                            type="button"
                            onClick={() => moveSong(index, index + 1)}
                            className="text-gray-400 hover:text-blue-600 p-1"
                            title="Mover para baixo"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeSong(index)}
                          className="text-gray-400 hover:text-red-600 p-1"
                          title="Remover música"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Toggle para escalação de membros */}
          <div className="border-t border-gray-200 pt-4 sm:pt-6">
            <button 
              type="button" 
              onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
              <svg 
                className={`h-4 w-4 transform transition-transform ${showAdvancedOptions ? 'rotate-90' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              {showAdvancedOptions ? 'Ocultar escalação de membros' : 'Escalar membros por função'}
            </button>
          </div>

          {/* Escalação de membros */}
          <div className={`transition-all duration-300 ease-in-out ${showAdvancedOptions ? 'opacity-100 max-h-none' : 'opacity-0 max-h-0 overflow-hidden'}`}>
            {showAdvancedOptions && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(roleLabels).map(([role, label]) => {
                    const membrosDaFuncao = Array.isArray(membros) ? membros.filter((m) => {
                      if (!m) return false;
                      const roles = Array.isArray(m.roles) ? m.roles : typeof m.roles === 'string' ? [m.roles] : [];
                      return roles.includes(role);
                    }) : [];

                    return (
                      <div key={role} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-sm text-gray-800 mb-3 flex items-center gap-2">
                          {label}
                          {(selectedMembersByRole[role] || []).length > 0 && (
                            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                              {(selectedMembersByRole[role] || []).length}
                            </span>
                          )}
                        </h4>
                        {membrosDaFuncao.length > 0 ? (
                          <div className="space-y-2 max-h-32 overflow-y-auto">
                            {membrosDaFuncao.map((m) => (
                              m?.name && (
                                <label key={m.$id} className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer text-sm">
                                  <input
                                    type="checkbox"
                                    className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-50"
                                    checked={(selectedMembersByRole[role] || []).includes(m.name)}
                                    onChange={() => handleMemberCheckboxChange(m.name, role)}
                                    disabled={isLoading}
                                  />
                                  <span className="text-gray-700">{m.name}</span>
                                </label>
                              )
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500 italic text-center py-4">
                            {isLoading ? 'Carregando...' : 'Nenhum membro habilitado.'}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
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
                    {editId ? 'Salvando...' : 'Criando...'}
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
                    Criar Escala
                  </>
                )}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Lista de escalas */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 sm:px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
            <span>📋</span>
            <span>Escalas Cadastradas</span>
          </h2>
        </div>

        <div className="p-4 sm:p-6">
          {isLoading && escalas.length > 0 && (
            <div className="text-center py-4">
              <div className="flex justify-center mb-2">
                <svg className="animate-spin h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <p className="text-sm text-gray-600">Atualizando escalas...</p>
            </div>
          )}

          {!isLoading && escalas.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma escala cadastrada</h3>
              <p className="text-gray-500 mb-6">Comece criando sua primeira escala de louvor.</p>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {escalas.map((escala) => {
                if (!escala?.$id) return null;

                const membersByRole = safeJsonParse<Record<string, string[]>>(escala.members, {});
                const songs = safeJsonParse<string[]>(escala.songs, []);
                const displayDate = safeFormatDateForDisplay(escala.date);
                const sortedRoles = Object.keys(roleLabels);

                // Determinar o próximo culto
                const escalaDate = new Date(escala.date);
                const today = new Date();
                const isUpcoming = escalaDate >= today;
                const isPast = escalaDate < today;

                return (
                  <div key={escala.$id} className={`border rounded-xl p-4 sm:p-6 shadow-sm transition-all duration-200 ${
                    isUpcoming ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-white'
                  }`}>
                    {/* Header da escala */}
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 pb-4 border-b border-gray-200">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{displayDate}</h3>
                          {isUpcoming && (
                            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium">
                              Próximo
                            </span>
                          )}
                          {isPast && (
                            <span className="bg-gray-400 text-white text-xs px-2 py-1 rounded-full font-medium">
                              Realizado
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            {escala.period === 'manhã' ? (
                              <>
                                <span>🌅</span>
                                <span>Escola Dominical (manhã)</span>
                              </>
                            ) : (
                              <>
                                <span>🌙</span>
                                <span>Culto de Adoração (noite)</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Botões de ação */}
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleEdit(escala)}
                          className="inline-flex items-center bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                          disabled={isLoading}
                        >
                          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(escala.$id)}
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

                    {/* Conteúdo da escala */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                      {/* Músicas */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" clipRule="evenodd" />
                          </svg>
                          Músicas ({songs.length})
                        </h4>
                        {Array.isArray(songs) && songs.length > 0 ? (
                          <ol className="space-y-2">
                            {songs.map((song, index) => (
                              <li key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                                <span className="flex-shrink-0 bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full min-w-0">
                                  {index + 1}
                                </span>
                                <span className="text-sm text-gray-700 truncate">{song}</span>
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                            <div className="text-2xl mb-2">🎵</div>
                            <p className="text-sm">Nenhuma música selecionada</p>
                          </div>
                        )}
                      </div>

                      {/* Membros escalados */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
                          </svg>
                          Equipe Escalada
                        </h4>
                        {Object.keys(membersByRole).filter(role => Array.isArray(membersByRole?.[role]) && membersByRole[role].length > 0).length > 0 ? (
                          <div className="space-y-3">
                            {sortedRoles
                              .filter(role => Array.isArray(membersByRole?.[role]) && membersByRole[role].length > 0)
                              .map((role) => (
                                <div key={role} className="bg-gray-50 p-3 rounded-lg">
                                  <div className="text-xs font-medium text-gray-600 mb-1">
                                    {roleLabels[role] || role}
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {membersByRole[role].map((member, index) => (
                                      <span
                                        key={index}
                                        className="bg-white text-gray-700 px-2 py-1 rounded text-sm border border-gray-200"
                                      >
                                        {member}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                            <div className="text-2xl mb-2">👥</div>
                            <p className="text-sm">Nenhum membro escalado</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
         }
