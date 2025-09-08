'use client'

import { useEffect, useState } from 'react'
import { ID, Query } from 'appwrite'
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
  lyrics?: string
  chords?: string
  bpm?: number
  capo?: number
  notes?: string
  slug: string
}

// Função para detectar o tipo de link
function detectLinkType(url: string): { type: 'youtube' | 'spotify' | 'other', id: string | null } {
  if (!url) return { type: 'other', id: null };

  // Detectar YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    let id = null;

    if (url.includes('youtu.be/')) {
      id = url.split('youtu.be/')[1]?.split('?')[0];
    } 
    else if (url.includes('watch?v=')) {
      id = url.split('watch?v=')[1]?.split('&')[0];
    }
    else if (url.includes('/embed/')) {
      id = url.split('/embed/')[1]?.split('?')[0];
    }

    return { type: 'youtube', id };
  }

  // Detectar Spotify
  if (url.includes('spotify.com')) {
    let id = null;

    if (url.includes('/track/')) {
      id = url.split('/track/')[1]?.split('?')[0];
    }

    return { type: 'spotify', id };
  }

  return { type: 'other', id: null };
}

// Função para criar slug a partir do título
function createSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

export default function MusicasAdminPage() {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [key, setKey] = useState('')
  const [link, setLink] = useState('')
  const [lyrics, setLyrics] = useState('')
  const [chords, setChords] = useState('')
  const [bpm, setBpm] = useState<number | undefined>(undefined)
  const [capo, setCapo] = useState<number | undefined>(undefined)
  const [notes, setNotes] = useState('')
  const [musicas, setMusicas] = useState<Musica[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAdvancedFields, setShowAdvancedFields] = useState(false)

  const getMusicas = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc("$createdAt"), Query.limit(100000)])
      setMusicas(res.documents as unknown as Musica[])
    } catch (err) {
      console.error("Erro ao buscar músicas:", err)
      setError("Falha ao carregar as músicas. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null);

    const generatedSlug = createSlug(title);

    const data: Partial<Musica> = { 
      title,
      key,
      slug: generatedSlug
    }

    if (artist.trim()) data.artist = artist.trim();
    if (link.trim()) data.link = link.trim();
    if (lyrics.trim()) data.lyrics = lyrics.trim();
    if (chords.trim()) data.chords = chords.trim();
    if (bpm !== undefined) data.bpm = bpm;
    if (capo !== undefined) data.capo = capo;
    if (notes.trim()) data.notes = notes.trim();

    try {
      setIsLoading(true);

      if (editId) {
        await databases.updateDocument(databaseId, collectionId, editId, data)
        setEditId(null)
      } else {
        await databases.createDocument(databaseId, collectionId, ID.unique(), data)
      }

      resetForm();
      getMusicas()
    } catch (err) {
      console.error("Erro ao salvar música:", err)
      setError("Falha ao salvar a música. Verifique se todos os campos necessários existem no banco de dados.")
    } finally {
      setIsLoading(false);
    }
  }

  const resetForm = () => {
    setTitle('')
    setArtist('')
    setKey('')
    setLink('')
    setLyrics('')
    setChords('')
    setBpm(undefined)
    setCapo(undefined)
    setNotes('')
    setEditId(null)
  }

  const handleEdit = (musica: Musica) => {
    setEditId(musica.$id)
    setTitle(musica.title)
    setArtist(musica.artist || '')
    setKey(musica.key)
    setLink(musica.link || '')
    setLyrics(musica.lyrics || '')
    setChords(musica.chords || '')
    setBpm(musica.bpm)
    setCapo(musica.capo)
    setNotes(musica.notes || '')
    setShowAdvancedFields(true)

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta música? Esta ação não pode ser desfeita.')) {
      setError(null);
      try {
        setIsLoading(true);
        await databases.deleteDocument(databaseId, collectionId, id)

        if (editId === id) {
          resetForm();
        }

        getMusicas()
      } catch (err) {
        console.error("Erro ao excluir música:", err)
        setError("Falha ao excluir a música.")
      } finally {
        setIsLoading(false);
      }
    }
  }

  const filteredMusicas = musicas.filter(musica => 
    musica.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (musica.artist && musica.artist.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    getMusicas()
  }, [])

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header da página - melhor responsividade */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-2xl">🎵</span>
            <span>Gerenciar Músicas</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Adicione, edite e organize o repertório do grupo de louvor
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <span className="text-sm font-medium text-blue-800">
            {musicas.length} música{musicas.length !== 1 ? 's' : ''} cadastrada{musicas.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Alert de erro - melhorado */}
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

      {/* Formulário - layout melhorado */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 sm:px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
            {editId ? (
              <>
                <span>✏️</span>
                <span>Editar Música</span>
                <span className="hidden sm:inline text-sm font-normal text-gray-600">- {title}</span>
              </>
            ) : (
              <>
                <span>➕</span>
                <span>Nova Música</span>
              </>
            )}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Campos básicos - grid responsivo */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="lg:col-span-1">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Título da música <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Ex: Como É Bom"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
                disabled={isLoading}
              />
            </div>

            <div className="lg:col-span-1">
              <label htmlFor="artist" className="block text-sm font-medium text-gray-700 mb-2">
                Artista/Compositor
              </label>
              <input
                id="artist"
                type="text"
                placeholder="Ex: Hillsong United"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Tom e Link */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label htmlFor="key" className="block text-sm font-medium text-gray-700 mb-2">
                Tom <span className="text-red-500">*</span>
              </label>
              <select
                id="key"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-colors"
                required
                disabled={isLoading}
              >
                <option value="">Selecione o tom</option>
                <option value="C">C (Dó)</option>
                <option value="C#">C# (Dó#)</option>
                <option value="D">D (Ré)</option>
                <option value="D#">D# (Ré#)</option>
                <option value="E">E (Mi)</option>
                <option value="F">F (Fá)</option>
                <option value="F#">F# (Fá#)</option>
                <option value="G">G (Sol)</option>
                <option value="G#">G# (Sol#)</option>
                <option value="A">A (Lá)</option>
                <option value="A#">A# (Lá#)</option>
                <option value="B">B (Si)</option>
              </select>
            </div>

            <div>
              <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-2">
                Link de referência
              </label>
              <input
                id="link"
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                disabled={isLoading}
              />
              {link && (
                <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
                  {detectLinkType(link).type === 'youtube' ? (
                    <>
                      <span className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded-full">
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                        </svg>
                        YouTube
                      </span>
                    </>
                  ) : detectLinkType(link).type === 'spotify' ? (
                    <>
                      <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                        </svg>
                        Spotify
                      </span>
                    </>
                  ) : (
                    <span className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      🔗 Link externo
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Toggle para campos avançados */}
          <div className="border-t border-gray-200 pt-4 sm:pt-6">
            <button 
              type="button" 
              onClick={() => setShowAdvancedFields(!showAdvancedFields)}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
              <svg 
                className={`h-4 w-4 transform transition-transform ${showAdvancedFields ? 'rotate-90' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              {showAdvancedFields ? 'Ocultar campos avançados' : 'Mostrar campos avançados'}
            </button>
          </div>

          {/* Campos avançados - animação suave */}
          <div className={`transition-all duration-300 ease-in-out ${showAdvancedFields ? 'opacity-100 max-h-none' : 'opacity-0 max-h-0 overflow-hidden'}`}>
            {showAdvancedFields && (
              <div className="space-y-4 sm:space-y-6 pt-4 border-t border-gray-100">
                {/* BPM e Capotraste */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label htmlFor="bpm" className="block text-sm font-medium text-gray-700 mb-2">
                      BPM (batidas por minuto)
                    </label>
                    <input
                      id="bpm"
                      type="number"
                      placeholder="Ex: 120"
                      value={bpm === undefined ? '' : bpm}
                      onChange={(e) => setBpm(e.target.value ? parseInt(e.target.value) : undefined)}
                      min="40"
                      max="240"
                      className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      disabled={isLoading}
                    />
                  </div>

                  <div>
                    <label htmlFor="capo" className="block text-sm font-medium text-gray-700 mb-2">
                      Capotraste (casa)
                    </label>
                    <input
                      id="capo"
                      type="number"
                      placeholder="Ex: 3"
                      value={capo === undefined ? '' : capo}
                      onChange={(e) => setCapo(e.target.value ? parseInt(e.target.value) : undefined)}
                      min="0"
                      max="12"
                      className="w-full border border-gray-300 px-3 sm:px-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Letra */}
                <div>
                  <label htmlFor="lyrics" className="block text-sm font-medium text-gray-700 mb-2">
                    Letra da música
                  </label>
                  <textarea
                    id="lyrics"
                    placeholder="Cole aqui a letra da música..."
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    className="w-full border border-gray-300 px-3 sm:px-4 py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm resize-y transition-colors"
                    rows={6}
                    disabled={isLoading}
                  />
                </div>

                {/* Cifras */}
                <div>
                  <label htmlFor="chords" className="block text-sm font-medium text-gray-700 mb-2">
                    Cifras
                  </label>
                  <textarea
                    id="chords"
                    placeholder="Cole aqui as cifras da música..."
                    value={chords}
                    onChange={(e) => setChords(e.target.value)}
                    className="w-full border border-gray-300 px-3 sm:px-4 py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm resize-y transition-colors"
                    rows={6}
                    disabled={isLoading}
                  />
                </div>

                {/* Observações */}
                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Observações
                  </label>
                  <textarea
                    id="notes"
                    placeholder="Observações adicionais, dicas para execução, etc."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-gray-300 px-3 sm:px-4 py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y transition-colors"
                    rows={3}
                    disabled={isLoading}
                  />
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
                    Salvando...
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
                    Adicionar Música
                  </>
                )}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Lista de músicas */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        {/* Header da lista */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 sm:px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center gap-2">
              <span>🎶</span>
              <span>Músicas Cadastradas</span>
            </h2>

            {/* Campo de busca melhorado */}
            <div className="relative w-full sm:w-auto">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Buscar música ou artista..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-72 border border-gray-300 pl-10 pr-4 py-2 sm:py-3 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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

        {/* Conteúdo da lista */}
        <div className="p-4 sm:p-6">
          {isLoading && musicas.length === 0 ? (
            <div className="text-center py-12">
              <div className="flex justify-center">
                <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <p className="text-gray-500 mt-4">Carregando músicas...</p>
            </div>
          ) : filteredMusicas.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎵</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'Nenhuma música encontrada' : 'Nenhuma música cadastrada'}
              </h3>
              <p className="text-gray-500">
                {searchTerm 
                  ? 'Tente ajustar sua busca ou limpar o filtro.' 
                  : 'Comece adicionando sua primeira música ao repertório.'}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Limpar busca
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-6">
              {filteredMusicas.map((musica) => {
                const slug = musica.slug;
                const linkInfo = detectLinkType(musica.link || '');

                return (
                  <div key={musica.$id} className="border border-gray-200 rounded-xl p-4 sm:p-6 bg-white hover:shadow-md transition-all duration-200">
                    {/* Header da música */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-semibold text-gray-900 truncate mb-2">
                          {musica.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                          {musica.artist && (
                            <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full">
                              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                              </svg>
                              {musica.artist}
                            </span>
                          )}
                          <span className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265L11.5 8.5h4.25a1 1 0 01.949 1.316l-3 9A1 1 0 0112.75 19H7.5a1 1 0 01-1-1v-5.5H4a1 1 0 01-.949-1.316l3-9A1 1 0 017 2h4.25a1 1 0 01.066.051z" clipRule="evenodd" />
                            </svg>
                            Tom: {musica.key}
                          </span>
                          {musica.bpm && (
                            <span className="flex items-center gap-1 bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                              </svg>
                              {musica.bpm} BPM
                            </span>
                          )}
                          {musica.capo !== undefined && musica.capo > 0 && (
                            <span className="flex items-center gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                              🎸 Capo: {musica.capo}ª casa
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Botões de ação - layout responsivo */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      {/* Link para ouvir a música */}
                      {musica.link && (
                        <a 
                          href={musica.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-colors ${
                            linkInfo.type === 'youtube' 
                              ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200' 
                              : linkInfo.type === 'spotify'
                              ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                              : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                          }`}
                        >
                          {linkInfo.type === 'youtube' ? (
                            <>
                              <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                              </svg>
                              Assistir no YouTube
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
                              <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <line x1="10" y1="14" x2="21" y2="3"></line>
                              </svg>
                              Abrir Link
                            </>
                          )}
                        </a>
                      )}

                      <Link 
                        href={`/musicas/${slug}`}
                        className="inline-flex items-center justify-center bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Visualizar
                      </Link>

                      <button
                        onClick={() => handleEdit(musica)}
                        className="inline-flex items-center justify-center bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200 px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Editar
                      </button>

                      <button
                        onClick={() => handleDelete(musica.$id)}
                        className="inline-flex items-center justify-center bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Excluir
                      </button>
                    </div>

                    {/* Seção de detalhes colapsável */}
                    <details className="mt-4 group">
                      <summary className="cursor-pointer list-none">
                        <div className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                          <span className="text-sm font-medium text-gray-700">Mostrar detalhes adicionais</span>
                          <svg className="h-4 w-4 text-gray-500 transform transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </summary>
                      
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg border-l-4 border-blue-200">
                        <div className="space-y-4">
                          {musica.lyrics && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                <span>📝</span>
                                Letra
                              </h4>
                              <div className="bg-white p-4 rounded-lg border border-gray-200 max-h-64 overflow-y-auto">
                                <pre className="text-sm whitespace-pre-wrap font-mono text-gray-700">{musica.lyrics}</pre>
                              </div>
                            </div>
                          )}

                          {musica.chords && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                <span>🎸</span>
                                Cifras
                              </h4>
                              <div className="bg-white p-4 rounded-lg border border-gray-200 max-h-64 overflow-y-auto">
                                <pre className="text-sm whitespace-pre-wrap font-mono text-gray-700">{musica.chords}</pre>
                              </div>
                            </div>
                          )}

                          {musica.notes && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                                <span>💡</span>
                                Observações
                              </h4>
                              <div className="bg-white p-4 rounded-lg border border-gray-200">
                                <p className="text-sm text-gray-700">{musica.notes}</p>
                              </div>
                            </div>
                          )}

                          {!musica.lyrics && !musica.chords && !musica.notes && (
                            <div className="text-center py-8 text-gray-500">
                              <div className="text-4xl mb-2">📭</div>
                              <p className="text-sm">Nenhum detalhe adicional disponível.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </details>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
