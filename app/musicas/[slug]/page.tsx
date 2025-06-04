'use client'

import { useEffect, useState, useCallback } from 'react'
import { Query } from 'appwrite'
import { databases } from '@/lib/appwrite'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

const databaseId = '683a470f0024487be249'
const collectionId = '683a47460009c3f3aaba'

interface Musica {
  $id: string
  title: string
  artist?: string
  key: string
  link?: string
  lyrics?: string
  chords?: string
  bpm?: number
  capo?: number
  notes?: string
}

// Função para detectar o tipo de link
function detectLinkType(url: string): { type: 'youtube' | 'spotify' | 'other', id: string | null } {
  if (!url) return { type: 'other', id: null };
  
  // Detectar YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    let id = null;
    
    // Formato youtu.be/ID
    if (url.includes('youtu.be/')) {
      id = url.split('youtu.be/')[1]?.split('?')[0];
    } 
    // Formato youtube.com/watch?v=ID
    else if (url.includes('watch?v=')) {
      id = url.split('watch?v=')[1]?.split('&')[0];
    }
    // Formato youtube.com/embed/ID
    else if (url.includes('/embed/')) {
      id = url.split('/embed/')[1]?.split('?')[0];
    }
    
    return { type: 'youtube', id };
  }
  
  // Detectar Spotify
  if (url.includes('spotify.com')) {
    let id = null;
    
    // Formato spotify.com/track/ID
    if (url.includes('/track/')) {
      id = url.split('/track/')[1]?.split('?')[0];
    }
    
    return { type: 'spotify', id };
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

export default function MusicaDetalhesPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  
  const [musica, setMusica] = useState<Musica | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Usando useCallback para evitar o aviso do ESLint
  const getMusica = useCallback(async () => {
    if (!slug) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Buscar todas as músicas e encontrar a que corresponde ao slug
      const res = await databases.listDocuments(databaseId, collectionId);
      const musicas = res.documents as unknown as Musica[];
      
      // Encontrar a música que corresponde ao slug
      const musicaEncontrada = musicas.find(m => createSlug(m.title) === slug);
      
      if (musicaEncontrada) {
        setMusica(musicaEncontrada);
      } else {
        setError("Música não encontrada");
      }
    } catch (err) {
      console.error("Erro ao buscar música:", err);
      setError("Não foi possível carregar os detalhes da música. Por favor, tente novamente mais tarde.");
    } finally {
      setIsLoading(false);
    }
  }, [slug]); // Adicionando slug como dependência

  useEffect(() => {
    getMusica();
  }, [getMusica]); // Agora getMusica é uma dependência

  // Renderizar estado de carregamento
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-lg text-gray-600">Carregando detalhes da música...</p>
          </div>
        </div>
      </div>
    );
  }

  // Renderizar estado de erro
  if (error || !musica) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-16 bg-white rounded-lg shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="mt-4 text-xl font-semibold text-gray-800">{error || "Música não encontrada"}</h2>
            <p className="mt-2 text-gray-600">Não foi possível encontrar a música solicitada.</p>
            <button 
              onClick={() => router.push('/musicas')}
              className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Voltar para lista de músicas
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Detectar tipo de link
  const linkInfo = detectLinkType(musica.link || '');

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Navegação de volta */}
        <div className="mb-6">
          <Link 
            href="/home/musicas" 
            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Voltar para lista de músicas
          </Link>
        </div>

        {/* Cabeçalho da música */}
        <div className="bg-white shadow-sm rounded-lg overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-8 text-white">
            <h1 className="text-3xl font-bold">{musica.title}</h1>
            {musica.artist && (
              <p className="mt-2 text-xl text-blue-100">
                <span className="inline-block mr-2">🎤</span>
                {musica.artist}
              </p>
            )}
          </div>
          
          {/* Informações principais */}
          <div className="p-6">
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="bg-blue-50 px-4 py-2 rounded-full text-blue-800 font-medium">
                <span className="inline-block mr-1">🎵</span> Tom: {musica.key}
              </div>
              
              {musica.bpm !== undefined && (
                <div className="bg-purple-50 px-4 py-2 rounded-full text-purple-800 font-medium">
                  <span className="inline-block mr-1">⏱️</span> {musica.bpm} BPM
                </div>
              )}
              
              {musica.capo !== undefined && musica.capo > 0 && (
                <div className="bg-amber-50 px-4 py-2 rounded-full text-amber-800 font-medium">
                  <span className="inline-block mr-1">🎸</span> Capo: {musica.capo} casa
                </div>
              )}
              
              {musica.link && (
                <a 
                  href={musica.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`inline-flex items-center px-4 py-2 rounded-full font-medium ${
                    linkInfo.type === 'youtube' 
                      ? 'bg-red-50 text-red-800 hover:bg-red-100' 
                      : linkInfo.type === 'spotify'
                      ? 'bg-green-50 text-green-800 hover:bg-green-100'
                      : 'bg-gray-50 text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  {linkInfo.type === 'youtube' ? (
                    <>
                      <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                      </svg>
                      Ouvir no YouTube
                    </>
                  ) : linkInfo.type === 'spotify' ? (
                    <>
                      <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                      </svg>
                      Ouvir no Spotify
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                      </svg>
                      Acessar link
                    </>
                  )}
                </a>
              )}
            </div>
            
            {/* Incorporar vídeo do YouTube se disponível */}
            {linkInfo.type === 'youtube' && linkInfo.id && (
              <div className="mb-8">
                <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-lg shadow-md">
                  <iframe 
                    src={`https://www.youtube.com/embed/${linkInfo.id}`} 
                    title={`${musica.title} - YouTube`}
                    className="absolute top-0 left-0 w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}
            
            {/* Conteúdo principal */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Letra */}
              {musica.lyrics && (
                <div className="col-span-1">
                  <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="inline-block mr-2">📝</span> Letra
                  </h2>
                  <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 shadow-inner overflow-auto max-h-[600px]">
                    <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed">{musica.lyrics}</pre>
                  </div>
                </div>
              )}
              
              {/* Cifras */}
              {musica.chords && (
                <div className="col-span-1">
                  <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="inline-block mr-2">🎸</span> Cifras
                  </h2>
                  <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 shadow-inner overflow-auto max-h-[600px] font-mono">
                    <pre className="whitespace-pre-wrap text-gray-800 leading-relaxed">{musica.chords}</pre>
                  </div>
                </div>
              )}
            </div>
            
            {/* Observações */}
            {musica.notes && (
              <div className="mt-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="inline-block mr-2">📌</span> Observações
                </h2>
                <div className="bg-yellow-50 p-5 rounded-lg border border-yellow-200">
                  <p className="text-gray-800 whitespace-pre-wrap">{musica.notes}</p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Botão de voltar (rodapé) */}
        <div className="text-center mb-8">
          <Link 
            href="/home/musicas" 
            className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Voltar para lista de músicas
          </Link>
        </div>
      </div>
    </div>
  );
}
