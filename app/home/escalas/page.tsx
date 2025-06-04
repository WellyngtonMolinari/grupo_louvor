
'use client'

import { useEffect, useState } from 'react'
import { databases } from '@/lib/appwrite'
import { Query } from 'appwrite'
import Link from 'next/link'

const databaseId = '683a470f0024487be249'
const escalasCollection = '683a4a8300222bee5da5'
const musicasCollection = '683a47460009c3f3aaba'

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
  if (!title) return ''; // Handle null or empty titles
  return title
    .toLowerCase()
    .normalize('NFD') // Normaliza caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^\w\s-]/g, '') // Remove caracteres especiais
    .replace(/\s+/g, '-') // Substitui espaços por hífens
    .replace(/--+/g, '-') // Remove hífens duplicados
    .trim(); // Remove espaços no início e fim
}

// Função auxiliar para formatar nomes (agora lida com string ou array)
function formatNames(namesInput: string | string[] | undefined | null): string {
  if (!namesInput) {
    return '';
  }

  let namesArray: string[] = [];

  if (Array.isArray(namesInput)) {
    // Se for um array de nomes
    namesArray = namesInput.map(name => String(name).trim()).filter(name => name);
  } else if (typeof namesInput === 'string') {
    // Se for uma string, tenta separar por vírgula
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
  // Junta múltiplos nomes com ' e '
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
        // Adjust for timezone offset before displaying
        const timezoneOffset = dateObject.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(dateObject.getTime() + timezoneOffset);
        // Use options for consistent formatting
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
  const [escalas, setEscalas] = useState<Escala[]>([])
  const [musicas, setMusicas] = useState<Record<string, Musica>>({}) // Store musicas as object for faster lookup
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Buscar escalas
        const escalasResponse = await databases.listDocuments(databaseId, escalasCollection, [
          Query.orderDesc('$createdAt'),
        ])

        // Buscar músicas e transformá-las em um objeto para lookup rápido
        const musicasResponse = await databases.listDocuments(databaseId, musicasCollection)
        const musicasMap = (musicasResponse.documents as unknown as Musica[]).reduce((acc, m) => {
            if (m.$id && m.title) { // Ensure id and title exist
                acc[m.title.toLowerCase()] = m; // Use lowercase title as key for case-insensitive lookup
            }
            return acc;
        }, {} as Record<string, Musica>);

        setEscalas(escalasResponse.documents as unknown as Escala[])
        setMusicas(musicasMap)
      } catch (err) {
        console.error("Erro ao buscar dados:", err)
        setError("Não foi possível carregar as escalas. Por favor, tente novamente mais tarde.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Função para encontrar a música pelo título (case-insensitive)
  const findMusicaByTitle = (title: string): Musica | undefined => {
    if (!title) return undefined;
    return musicas[title.toLowerCase()];
  }

  // Renderizar esqueletos de carregamento
  const renderSkeletons = () => {
    return Array(3).fill(0).map((_, index) => (
      // Adjusted skeleton to match new card size
      <li key={`skeleton-${index}`} className="border rounded-lg p-6 md:p-8 shadow-sm bg-white animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-6"></div> {/* Increased height/margin */}
        <div className="space-y-4"> {/* Increased spacing */}
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-3"></div> {/* Increased height/margin */}
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-6 bg-gray-200 rounded w-2/3"></div>
        </div>
        <div className="mt-5 space-y-4"> {/* Increased spacing */}
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-3"></div> {/* Increased height/margin */}
          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          <div className="h-6 bg-gray-200 rounded w-2/5"></div>
        </div>
      </li>
    ))
  }

  return (
    <main className="max-w-3xl mx-auto p-4 space-y-6 md:space-y-8"> {/* Increased spacing on larger screens */}
      <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800">📋 Resumo das Escalas</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {isLoading ? (
        <ul className="space-y-6 md:space-y-8"> {/* Increased spacing */}
          {renderSkeletons()}
        </ul>
      ) : escalas.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="mt-4 text-gray-600">Nenhuma escala cadastrada ainda.</p>
        </div>
      ) : (
        <ul className="space-y-6 md:space-y-8"> {/* Increased spacing */}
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

            return (
              <li
                key={escala.$id}
                {/* SIGNIFICANTLY INCREASED PADDING AND SPACING */}
                className="border border-gray-200 rounded-lg p-6 md:p-8 shadow-sm bg-white hover:shadow-md transition-shadow duration-300 space-y-5 md:space-y-6" 
              >
                {/* Header: Date and Period */}
                {/* INCREASED PADDING AND FONT SIZE */}
                <div className="font-semibold text-xl md:text-2xl bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-md"> 
                  <span className="mr-2">📅</span>
                  {displayDate} - {escala.period === 'manhã'
                    ? <span className="text-amber-600">🌅 Manhã (EBD)</span>
                    : <span className="text-indigo-600">🌙 Noite (Culto Adoração)</span>}
                </div>

                {/* Music Section - ORDERED LIST */}
                <div>
                  {/* INCREASED FONT SIZE AND MARGIN */}
                  <strong className="flex items-center text-lg md:text-xl text-teal-700 mb-3"> 
                    <span className="mr-2">🎶</span> Músicas (Ordem de execução):
                  </strong>
                  {Array.isArray(songs) && songs.length > 0 ? (
                    // INCREASED SPACING AND BASE FONT SIZE, ADDED LEADING
                    <ol className="ml-6 list-decimal list-inside space-y-2 text-base leading-relaxed text-gray-700"> 
                      {songs.map((songTitle: string, i: number) => {
                        const musica = findMusicaByTitle(songTitle)
                        const slug = musica ? createSlug(musica.title) : createSlug(songTitle)
                        return (
                          <li key={i} className="group">
                            <Link
                              href={`/musicas/${slug}`}
                              className="inline-flex items-center hover:text-teal-600 transition-colors group-hover:underline"
                            >
                              {songTitle}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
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
                    <p className="ml-6 text-base text-gray-500 italic">Nenhuma música selecionada.</p>
                  )}
                </div>

                {/* Team Section */}
                <div>
                  {/* INCREASED FONT SIZE AND MARGIN */}
                  <strong className="flex items-center text-lg md:text-xl text-teal-700 mb-3"> 
                    <span className="mr-2">👥</span> Equipe escalada:
                  </strong>
                  {/* INCREASED GAP AND BASE FONT SIZE, ADDED LEADING */}
                  <ul className="ml-6 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-base leading-relaxed text-gray-700"> 
                    {sortedRoles
                      .filter(role => {
                          const memberValue = members[role];
                          return formatNames(memberValue); // Filter roles that actually have formatted names
                      })
                      .map((role) => {
                        const memberValue = members[role];
                        const formattedNames = formatNames(memberValue);
                        return (
                          <li key={role} className="flex items-start">
                            <span className="font-medium mr-2 whitespace-nowrap">{roleLabels[role] || role}:</span>
                            <span>{formattedNames}</span>
                          </li>
                        );
                    })}
                    {/* Show message if no members were assigned */}
                    {sortedRoles.filter(role => formatNames(members[role])).length === 0 && (
                         <li className="text-gray-500 italic col-span-full">Nenhum membro escalado.</li>
                    )}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}