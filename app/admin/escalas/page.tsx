'use client'

import { useEffect, useState, useCallback } from 'react'
import { ID, Query } from 'appwrite'
import { databases } from '@/lib/appwrite' // Assuming this path is correct
import { pushNotificationService } from '@/lib/push-notifications'

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a8300222bee5da5'
const membrosCollectionId = '683a4a00001737acf313'
const musicasCollectionId = '683a47460009c3f3aaba'

// Interfaces remain the same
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
  roles: string[] | string | null // Allow for null or single string for robustness
}

interface Musica {
  $id: string
  title: string | null // Allow for null title for robustness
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

// Helper function for safe JSON parsing with TypeScript type assertion
function safeJsonParse<T>(jsonString: string | null | undefined, defaultValue: T): T {
  if (jsonString == null) {
    return defaultValue;
  }
  try {
    const parsed = JSON.parse(jsonString);
    // Basic check if the parsed type matches the expected structure (object or array)
    if (typeof defaultValue === 'object' && defaultValue !== null) {
        if (Array.isArray(defaultValue) && Array.isArray(parsed)) {
            // Assert that the parsed array matches the expected generic type T
            return parsed as T;
        } else if (!Array.isArray(defaultValue) && typeof parsed === 'object' && parsed !== null) {
            // Assert that the parsed object matches the expected generic type T
            return parsed as T;
        }
    }
    // If the structure doesn't match (e.g., expected array, got object), return default
    console.warn("Parsed JSON structure mismatch or not object/array, returning default value.", "String:", jsonString);
    return defaultValue;
  } catch (e) {
    console.error("Failed to parse JSON:", e, "String:", jsonString);
    return defaultValue;
  }
}

// Helper function for safe date formatting
function safeFormatDateForInput(dateString: string | null | undefined): string {
    if (!dateString) return '';
    try {
        const dateObject = new Date(dateString);
        if (isNaN(dateObject.getTime())) {
            console.error("Invalid date string received:", dateString);
            return ''; // Return empty if date is invalid
        }
        // Adjust for timezone offset to prevent date shifting in the input
        const timezoneOffset = dateObject.getTimezoneOffset() * 60000; // offset in milliseconds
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
        // Adjust for timezone offset before displaying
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
  const [isLoading, setIsLoading] = useState(true); // Loading state
  const [error, setError] = useState<string | null>(null); // Error state

  const getData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [resEscalas, resMembros, resMusicas] = await Promise.all([
        databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')]),
        databases.listDocuments(databaseId, membrosCollectionId),
        databases.listDocuments(databaseId, musicasCollectionId, [Query.orderAsc("title"), Query.limit(100000)]),
      ]);
      // Add basic validation if needed before setting state
      setEscalas((resEscalas.documents as unknown as Escala[]) || []);
      setMembros((resMembros.documents as unknown as Membro[]) || []);
      setMusicas((resMusicas.documents as unknown as Musica[]) || []);
    } catch (err) {
      console.error("Erro ao buscar dados:", err);
      setError("Falha ao carregar os dados. Tente recarregar a página.");
    } finally {
      setIsLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  useEffect(() => {
    getData();
  }, [getData]); // Include getData in dependency array

  const handleSongCheckboxChange = (songTitle: string | null) => {
    if (!songTitle) return; // Don't process null titles
    setSelectedSongs((prevSelected) =>
      prevSelected.includes(songTitle)
        ? prevSelected.filter((item) => item !== songTitle)
        : [...prevSelected, songTitle] // Adds to the end, preserving order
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
      // Remove role entry if no members are selected for it
      if (newSelection.length === 0) {
        delete updatedSelection[role];
      }
      return updatedSelection;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); // Clear previous errors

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
      songs: JSON.stringify(selectedSongs), // Save the array in selection order
    };

    try {
      setIsLoading(true); // Indicate loading state
      if (editId) {
        await databases.updateDocument(databaseId, collectionId, editId, data);
        setEditId(null);
        
        // Notifica sobre atualização da escala (apenas se notificações estiverem ativas)
        try {
          const isSubscribed = await pushNotificationService.isSubscribed();
          if (isSubscribed) {
            await pushNotificationService.notifyScheduleUpdate({
              date,
              changes: ['Escala foi atualizada pelo administrador']
            });
          }
        } catch (notificationError) {
          console.warn('Erro ao enviar notificação:', notificationError);
          // Não bloqueia o fluxo principal se a notificação falhar
        }
      } else {
        await databases.createDocument(databaseId, collectionId, ID.unique(), data);
        
        // Notifica sobre nova escala criada (apenas se notificações estiverem ativas)
        try {
          const isSubscribed = await pushNotificationService.isSubscribed();
          if (isSubscribed) {
            const memberNames = Object.values(membersToSave).flat();
            await pushNotificationService.notifyNewSchedule({
              date,
              members: memberNames,
              songs: selectedSongs
            });
          }
        } catch (notificationError) {
          console.warn('Erro ao enviar notificação:', notificationError);
          // Não bloqueia o fluxo principal se a notificação falhar
        }
      }

      // Reset form
      setDate('');
      setPeriod('');
      setSelectedSongs([]);
      setSelectedMembersByRole({});
      setMusicSearchTerm('');
      
      // Refresh data - garantir que a lista seja atualizada
      await getData();
    } catch (err) {
      console.error("Erro ao salvar escala:", err);
      setError("Falha ao salvar a escala. Verifique os dados e tente novamente.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleEdit = (escala: Escala) => {
    if (!escala) return; // Basic check
    setEditId(escala.$id);
    setDate(safeFormatDateForInput(escala.date));
    setPeriod(escala.period || ''); // Ensure period is not null/undefined
    setSelectedSongs(safeJsonParse<string[]>(escala.songs, [])); // Order should be preserved from JSON
    setSelectedMembersByRole(safeJsonParse<Record<string, string[]>>(escala.members, {}));
    setMusicSearchTerm('');
    setError(null); // Clear errors when starting edit
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id: string) => {
    if (!id) return;
    if (confirm('Deseja realmente excluir esta escala? Esta ação não pode ser desfeita.')) {
      setError(null);
      try {
        setIsLoading(true);
        await databases.deleteDocument(databaseId, collectionId, id);
        // Reset form if the deleted item was being edited
        if (editId === id) {
            setEditId(null);
            setDate('');
            setPeriod('');
            setSelectedSongs([]);
            setSelectedMembersByRole({});
            setMusicSearchTerm('');
        }
        await getData(); // Refresh data
      } catch (err) {
        console.error("Erro ao excluir escala:", err);
        setError("Falha ao excluir a escala.");
      } finally {
          setIsLoading(false);
      }
    }
  };

  // Filtered music list based on search term - added safety checks
  const filteredMusicas = musicas.filter(m =>
    m?.title?.toLowerCase().includes(musicSearchTerm.toLowerCase())
  );

  // --- Render Logic --- 

  if (isLoading && escalas.length === 0) { // Show loading indicator only on initial load
      return <div className="p-8 text-center">Carregando dados...</div>;
  }

  // Display global error message
  if (error && !isLoading) { // Avoid showing error during loading unless it's a fetch error
      return <div className="p-8 text-center text-red-600 bg-red-100 border border-red-400 rounded m-4">Erro: {error}</div>;
  }

  return (
    <main className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-8 bg-gray-50 rounded-lg shadow-md">
      <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-6">📅 Gerenciar Escalas</h1>

      {/* Display error related to form submission/deletion */} 
      {error && <div className="p-3 text-center text-red-600 bg-red-100 border border-red-400 rounded m-4">Erro: {error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
        {/* Date and Period Inputs */} 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Data:</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              required
              disabled={isLoading} // Disable form elements during loading/saving
            />
          </div>
          <div>
            <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-1">Turno:</label>
            <select
              id="period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white disabled:bg-gray-100"
              required
              disabled={isLoading}
            >
              <option value="" disabled>-- Selecione o turno --</option>
              <option value="manhã">🌅 Escola Dominical (manhã)</option>
              <option value="noite">🌙 Culto de Adoração (noite)</option>
            </select>
          </div>
        </div>

        {/* Music Selection with Search */} 
        <div>
          <label htmlFor="music-search" className="block text-sm font-medium text-gray-700 mb-1">🎶 Músicas (selecione na ordem desejada):</label>
          <input
            id="music-search"
            type="text"
            placeholder="Buscar música..."
            value={musicSearchTerm}
            onChange={(e) => setMusicSearchTerm(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 mb-3 disabled:bg-gray-100"
            disabled={isLoading}
          />
          <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50">
            {filteredMusicas.length > 0 ? (
              filteredMusicas.map((m) => (
                m?.title && (
                    <label key={m.$id} className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded cursor-pointer">
                    <input
                        type="checkbox"
                        className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-50"
                        checked={selectedSongs.includes(m.title)}
                        onChange={() => handleSongCheckboxChange(m.title)}
                        disabled={isLoading}
                    />
                    <span className="text-sm text-gray-700">{m.title}</span>
                    </label>
                )
              ))
            ) : (
              <p className="text-sm text-gray-500 col-span-full text-center">{musicSearchTerm ? 'Nenhuma música encontrada.' : 'Carregando músicas...'}</p>
            )}
          </div>
           {/* Display selected songs order */}
           {selectedSongs.length > 0 && (
            <div className="mt-2 text-xs text-gray-600 border border-dashed border-gray-300 p-2 rounded">
              <span className="font-medium">Ordem selecionada:</span>
              <ol className="list-decimal list-inside pl-2 mt-1">
                {selectedSongs.map((song, index) => (
                  <li key={index}>{song}</li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Member Selection per Role (Multiple) */} 
        <div className="space-y-4">
          <p className="text-sm font-medium text-gray-700">👤 Membros por função:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(roleLabels).map(([role, label]) => {
              // Ensure membros is an array before filtering
              const membrosDaFuncao = Array.isArray(membros) ? membros.filter((m) => {
                if (!m) return false; // Skip if member object is null/undefined
                // Ensure m.roles is handled safely
                const roles = Array.isArray(m.roles) ? m.roles : typeof m.roles === 'string' ? [m.roles] : [];
                return roles.includes(role);
              }) : [];

              return (
                <div key={role} className="border border-gray-200 rounded-md p-3 bg-gray-50">
                  <label className="block font-semibold text-sm text-gray-800 mb-2">{label}</label>
                  {membrosDaFuncao.length > 0 ? (
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {membrosDaFuncao.map((m) => (
                        m?.name && (
                            <label key={m.$id} className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded cursor-pointer">
                            <input
                                type="checkbox"
                                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-50"
                                checked={(selectedMembersByRole[role] || []).includes(m.name)}
                                onChange={() => handleMemberCheckboxChange(m.name, role)}
                                disabled={isLoading}
                            />
                            <span className="text-sm text-gray-700">{m.name}</span>
                            </label>
                        )
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 italic">{isLoading ? 'Carregando...' : 'Nenhum membro habilitado.'}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Actions */} 
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setDate('');
                setPeriod('');
                setSelectedSongs([]);
                setSelectedMembersByRole({});
                setMusicSearchTerm('');
                setError(null);
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition duration-150 ease-in-out disabled:opacity-50"
              disabled={isLoading}
            >
              Cancelar Edição
            </button>
          )}
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium shadow-sm transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading} // Disable submit while loading/saving
          >
            {isLoading ? (editId ? 'Salvando...' : 'Adicionando...') : (editId ? '💾 Salvar Alterações' : '➕ Adicionar Escala')}
          </button>
        </div>
      </form>

      {/* Display Registered Schedules */} 
      <div>
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mt-10 mb-4">📋 Escalas Cadastradas:</h2>
        {isLoading && escalas.length > 0 && <p className="text-center text-gray-500">Atualizando escalas...</p>} 
        {!isLoading && escalas.length === 0 && <p className="text-center text-gray-500 mt-6">Nenhuma escala cadastrada ainda.</p>} 
        {escalas.length > 0 && (
          <ul className="space-y-4">
            {escalas.map((escala) => {
              if (!escala?.$id) return null; // Skip rendering if escala or id is missing

              const membersByRole = safeJsonParse<Record<string, string[]>>(escala.members, {});
              const songs = safeJsonParse<string[]>(escala.songs, []); // Order is preserved here
              const displayDate = safeFormatDateForDisplay(escala.date);
              const sortedRoles = Object.keys(roleLabels); // Maintain predefined order

              return (
                <li key={escala.$id} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm space-y-3">
                  {/* Schedule Header (Date, Period, Actions) */}
                  <div className="flex justify-between items-start flex-wrap gap-2 pb-2 border-b border-gray-100">
                    <div>
                      <div className="font-semibold text-gray-800">📅 Dia: <span className="font-normal">{displayDate}</span></div>
                      <div className="font-semibold text-gray-800">🕑 Turno: <span className="font-normal">{escala.period === 'manhã' ? '🌅 Manhã (EBD)' : '🌙 Noite (Culto Adoração)'}</span></div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(escala)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-xs font-medium shadow-sm transition duration-150 ease-in-out disabled:opacity-50"
                        disabled={isLoading}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(escala.$id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium shadow-sm transition duration-150 ease-in-out disabled:opacity-50"
                        disabled={isLoading}
                      >
                        🗑️ Excluir
                      </button>
                    </div>
                  </div>

                  {/* Songs List (Numbered) */}
                  <div>
                    <strong className="text-sm font-medium text-gray-700 block mb-1">🎶 Músicas (Ordem de execução):</strong>
                    {Array.isArray(songs) && songs.length > 0 ? (
                      <ol className="list-decimal list-inside space-y-0.5 pl-4 text-sm text-gray-600">
                        {songs.map((song, index) => (
                          <li key={index}>{song}</li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sm text-gray-500 italic pl-2">Nenhuma música selecionada.</p>
                    )}
                  </div>

                  {/* Members List */}
                  <div>
                    <strong className="text-sm font-medium text-gray-700 block mb-1">👤 Escalados:</strong>
                    {Object.keys(membersByRole).filter(role => Array.isArray(membersByRole?.[role]) && membersByRole[role].length > 0).length > 0 ? (
                        <ul className="ml-4 list-disc list-inside space-y-1 text-sm text-gray-600">
                        {sortedRoles
                            .filter(role => Array.isArray(membersByRole?.[role]) && membersByRole[role].length > 0)
                            .map((role) => (
                            <li key={role}>
                                <strong className="text-gray-700">{roleLabels[role] || role}:</strong> {membersByRole[role].join(', ')}
                            </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500 italic pl-2">Nenhum membro escalado.</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}