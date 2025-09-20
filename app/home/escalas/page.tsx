'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useOfflineData } from '@/hooks/use-offline-data'
import { SyncStatus } from '@/components/sync-status'

interface Escala {
  $id: string
  date: string
  period: string
  members: string // JSON string containing role-to-names mapping (string or array of strings)
  songs: string   // JSON string containing song titles array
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

// Função para criar slug a partir do título
function createSlug(title: string): string {
  if (!title) return '';
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

// Função auxiliar para formatar nomes
function formatNames(namesInput: string | string[] | undefined | null): string {
  if (!namesInput) {
    return '';
  }

  let namesArray: string[] = [];

  if (Array.isArray(namesInput)) {
    namesArray = namesInput.map(name => String(name).trim()).filter(name => name);
  } else if (typeof namesInput === 'string') {
    namesArray = namesInput.split(',')
                           .map(name => name.trim())
                           .filter(name => name);
  } else {
      console.warn("Tipo inesperado para namesInput em formatNames:", typeof namesInput, namesInput);
      const nameAsString = String(namesInput).trim();
      return nameAsString;
  }

  if (namesArray.length === 0) {
    return '';
  }
  if (namesArray.length === 1) {
    return namesArray[0];
  }
  return namesArray.join(' e ');
}

// Helper function for safe date formatting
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
        return adjustedDate.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    } catch (e) {
        console.error("Error processing date for display:", e, "Date string:", dateString);
        return 'Erro na data';
    }
}

export default function ResumoEscalasPage() {
  const { data: escalas, loading: isLoadingEscalas, error: escalasError } = useOfflineData<Escala>('escalas')
  const { data: musicasArray, loading: isLoadingMusicas, error: musicasError } = useOfflineData<Musica>('musicas')
  
  const [musicas, setMusicas] = useState<Record<string, Musica>>({})
  const [expandedCard, setExpandedCard] = useState<string | null>(null)
  const isLoading = isLoadingEscalas || isLoadingMusicas
  const error = escalasError || musicasError

  // Transform musicas array to object for faster lookup
  useEffect(() => {
    const musicasMap = musicasArray.reduce((acc, m) => {
      if (m.$id && m.title) {
        acc[m.title.toLowerCase()] = m;
      }
      return acc;
    }, {} as Record<string, Musica>);
    setMusicas(musicasMap);
  }, [musicasArray]);

  // Função para encontrar a música pelo título
  const findMusicaByTitle = (title: string): Musica | undefined => {
    if (!title) return undefined;
    return musicas[title.toLowerCase()];
  }

  // Toggle card expansion
  const toggleCard = (id: string) => {
    setExpandedCard(expandedCard === id ? null : id)
  }

  // Renderizar esqueletos de carregamento
  const renderSkeletons = () => {
    return Array(3).fill(0).map((_, index) => (
      <li key={`skeleton-${index}`} className="bg-white rounded-2xl shadow-sm animate-pulse overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="h-7 bg-gray-200 rounded-lg w-3/4 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded-lg w-1/2"></div>
        </div>
        <div className="px-5 pb-5 sm:px-6 sm:pb-6 space-y-3">
          <div className="h-5 bg-gray-200 rounded w-2/3"></div>
          <div className="h-5 bg-gray-200 rounded w-1/2"></div>
          <div className="h-5 bg-gray-200 rounded w-3/4"></div>
        </div>
      </li>
    ))
  }

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 sm:space-y-7">
      {/* Header com título e sincronização */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">📋</span>
          <span>Resumo das Escalas</span>
        </h1>
        <SyncStatus />
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl text-base sm:text-lg" role="alert">
          <span className="block">{error}</span>
        </div>
      )}

      {/* Lista de escalas */}
      {isLoading ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-7">
          {renderSkeletons()}
        </ul>
      ) : escalas.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="mt-5 text-xl sm:text-2xl text-gray-500">Nenhuma escala cadastrada ainda.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-7">
          {escalas.map((escala) => {
            let members: Record<string, string | string[]> = {};
            let songs: string[] = [];
            try {
              members = JSON.parse(escala.members || '{}');
              songs = JSON.parse(escala.songs || '[]');
            } catch (parseError) {
              console.error(`Erro ao parsear JSON da escala ${escala.$id}:`, parseError);
            }

            const sortedRoles = Object.keys(roleLabels)
            const displayDate = safeFormatDateForDisplay(escala.date)
            const isExpanded = expandedCard === escala.$id
            const hasMembers = sortedRoles.some(role => formatNames(members[role]))

            return (
              <li
                key={escala.$id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
              >
                {/* Header do Card - Sempre visível */}
                <button
                  onClick={() => toggleCard(escala.$id)}
                  className="w-full text-left focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-inset"
                >
                  <div className={`p-5 sm:p-6 ${escala.period === 'manhã' 
                    ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100' 
                    : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100'}`}>
                    
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 text-xl sm:text-2xl font-semibold text-gray-800 mb-2">
                          <span>📅</span>
                          <span>{displayDate}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {escala.period === 'manhã' ? (
                            <span className="inline-flex items-center gap-2 text-base sm:text-lg text-amber-700 font-medium">
                              <span>🌅</span> Manhã (EBD)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-base sm:text-lg text-indigo-700 font-medium">
                              <span>🌙</span> Noite (Culto)
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {/* Ícone de expandir/recolher */}
                      <div className="flex-shrink-0">
                        <svg 
                          className={`w-6 h-6 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>

                    {/* Preview compacto - sempre visível */}
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center gap-3 text-sm sm:text-base text-gray-600">
                        <span>🎵</span>
                        <span className="truncate">
                          {songs.length > 0 ? `${songs.length} música${songs.length !== 1 ? 's' : ''}` : 'Sem músicas'}
                        </span>
                      </div>
                      {hasMembers && (
                        <div className="flex items-center gap-3 text-sm sm:text-base text-gray-600">
                          <span>👥</span>
                          <span className="truncate">
                            {sortedRoles.filter(role => formatNames(members[role])).length} {sortedRoles.filter(role => formatNames(members[role])).length !== 1 ? 'funções' : 'função'} preenchida{sortedRoles.filter(role => formatNames(members[role])).length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>

                {/* Conteúdo expandido - Cada card funciona independentemente */}
                <div 
                  className={`border-t border-gray-100 transition-all duration-300 ease-in-out ${
                    isExpanded 
                      ? 'max-h-screen opacity-100 visible' 
                      : 'max-h-0 opacity-0 invisible overflow-hidden'
                  }`}
                  style={{
                    transitionProperty: 'max-height, opacity, visibility',
                    maxHeight: isExpanded ? '1000px' : '0px'
                  }}
                >
                  <div className={`p-5 sm:p-6 space-y-6 ${isExpanded ? '' : 'pointer-events-none'}`}>
                      {/* Seção de Músicas */}
                      <div>
                        <h3 className="flex items-center gap-3 text-lg sm:text-xl font-semibold text-gray-700 mb-4">
                          <span>🎶</span> Músicas (Ordem)
                        </h3>
                        {Array.isArray(songs) && songs.length > 0 ? (
                          <ol className="space-y-3 ml-8">
                            {songs.map((songTitle: string, i: number) => {
                              const musica = findMusicaByTitle(songTitle)
                              const slug = musica ? createSlug(musica.title) : createSlug(songTitle)
                              return (
                                <li key={i} className="flex items-start gap-3 text-base sm:text-lg">
                                  <span className="text-gray-400 font-medium mt-1 text-lg">{i + 1}.</span>
                                  <Link
                                    href={`/musicas/${slug}`}
                                    className="text-teal-600 hover:text-teal-700 font-medium underline-offset-2 hover:underline active:scale-95 transition-transform inline-flex items-center gap-2 leading-relaxed"
                                  >
                                    <span className="break-words">{songTitle}</span>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-4 w-4 flex-shrink-0"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                  </Link>
                                </li>
                              )
                            })}
                          </ol>
                        ) : (
                          <p className="text-base text-gray-500 italic ml-8">Nenhuma música selecionada.</p>
                        )}
                      </div>

                      {/* Seção de Equipe */}
                      <div>
                        <h3 className="flex items-center gap-3 text-lg sm:text-xl font-semibold text-gray-700 mb-4">
                          <span>👥</span> Equipe Escalada
                        </h3>
                        {hasMembers ? (
                          <div className="space-y-3 ml-8">
                            {sortedRoles
                              .filter(role => formatNames(members[role]))
                              .map((role) => {
                                const memberValue = members[role];
                                const formattedNames = formatNames(memberValue);
                                return (
                                  <div key={role} className="flex items-start gap-3 text-base sm:text-lg leading-relaxed">
                                    <span className="font-medium text-gray-700 whitespace-nowrap">
                                      {roleLabels[role] || role}:
                                    </span>
                                    <span className="text-gray-600 break-words">{formattedNames}</span>
                                  </div>
                                );
                            })}
                          </div>
                        ) : (
                          <p className="text-base text-gray-500 italic ml-8">Nenhum membro escalado.</p>
                        )}
                      </div>
                    </div>
                  </div>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}