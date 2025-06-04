'use client'

import { useEffect, useState } from 'react'
import { Query } from 'appwrite'
import { databases } from '@/lib/appwrite'
import Link from 'next/link'

const databaseId = '683a470f0024487be249'
const collectionId = '683a47460009c3f3aaba'

interface Musica {
  $id: string
  title: string
  artist?: string
  key: string
  link?: string
  bpm?: number
  capo?: number
}

// Função para detectar o tipo de link
function detectLinkType(url: string): { type: 'youtube' | 'spotify' | 'other', id: string | null } {
  if (!url) return { type: 'other', id: null };
  
  // Detectar YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return { type: 'youtube', id: null };
  }
  
  // Detectar Spotify
  if (url.includes('spotify.com')) {
    return { type: 'spotify', id: null };
  }
  
  // Outro tipo de link
  return { type: 'other', id: null };
}

// Função para criar slug a partir do título
function createSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD') // Normaliza caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^\w\s-]/g, '') // Remove caracteres especiais
    .replace(/\s+/g, '-') // Substitui espaços por hífens
    .replace(/--+/g, '-') // Remove hífens duplicados
    .trim(); // Remove espaços no início e fim
}

export default function MusicasPage() {
  const [musicas, setMusicas] = useState<Musica[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const getMusicas = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')])
      setMusicas(res.documents as unknown as Musica[])
    } catch (err) {
      console.error("Erro ao buscar músicas:", err)
      setError("Não foi possível carregar as músicas. Por favor, tente novamente mais tarde.")
    } finally {
      setIsLoading(false)
    }
  }

  // Filtrar músicas com base no termo de busca
  const filteredMusicas = musicas.filter(musica => 
    musica.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (musica.artist && musica.artist.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    getMusicas()
  }, [])

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Repertório</h1>
          <p className="text-gray-600">Explore nosso acervo de músicas para louvor e adoração</p>
        </div>

        {/* Campo de busca */}
        <div className="mb-8 max-w-md mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por título ou artista..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-full pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-8 text-center" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-600">Carregando músicas...</p>
          </div>
        ) : filteredMusicas.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            {searchTerm ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="mt-4 text-gray-600">Nenhuma música encontrada para &quot;{searchTerm}&quot;</p>
                <button 
                  onClick={() => setSearchTerm('')}
                  className="mt-2 text-blue-600 hover:text-blue-800"
                >
                  Limpar busca
                </button>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
                <p className="mt-4 text-gray-600">Nenhuma música cadastrada ainda</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMusicas.map((musica) => {
              const linkInfo = detectLinkType(musica.link || '');
              const slug = createSlug(musica.title);
              
              return (
                <div key={musica.$id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-800 mb-1 line-clamp-1">{musica.title}</h3>
                    
                    <div className="text-sm text-gray-600 mb-3">
                      {musica.artist && <span className="block">🎤 {musica.artist}</span>}
                      <span className="block">🎵 Tom: {musica.key}</span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex space-x-2">
                        {musica.link && (
                          <a 
                            href={musica.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-medium ${
                              linkInfo.type === 'youtube' 
                                ? 'bg-red-100 text-red-800 hover:bg-red-200' 
                                : linkInfo.type === 'spotify'
                                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                            }`}
                          >
                            {linkInfo.type === 'youtube' ? (
                              <>
                                <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                                </svg>
                                YouTube
                              </>
                            ) : linkInfo.type === 'spotify' ? (
                              <>
                                <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                                </svg>
                                Spotify
                              </>
                            ) : (
                              <>
                                <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                  <polyline points="15 3 21 3 21 9"></polyline>
                                  <line x1="10" y1="14" x2="21" y2="3"></line>
                                </svg>
                                Link
                              </>
                            )}
                          </a>
                        )}
                      </div>
                      
                      <Link 
                        href={`/musicas/${slug}`}
                        className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded-full text-sm font-medium transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Ver
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {/* Contador de resultados */}
        {!isLoading && filteredMusicas.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Exibindo {filteredMusicas.length} {filteredMusicas.length === 1 ? 'música' : 'músicas'}
            {searchTerm && ` para "${searchTerm}"`}
          </div>
        )}
      </div>
    </main>
  )
}
