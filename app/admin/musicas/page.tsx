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
  artist?: string // Campo de artista adicionado
  key: string
  link?: string // Link agora é opcional
  lyrics?: string // Letra agora é opcional
  chords?: string // Cifras agora são opcionais
  bpm?: number // Novo campo opcional para BPM
  capo?: number // Novo campo opcional para capotraste
  notes?: string // Novo campo opcional para observações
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
      const res = await databases.listDocuments(databaseId, collectionId, [Query.orderDesc('$createdAt')])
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
    
    // Preparar dados, incluindo campos opcionais apenas se tiverem valor
    const data: Partial<Musica> = { 
      title, 
      key 
    }
    
    // Adicionar campos opcionais apenas se tiverem valor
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
        // Atualizar música existente
        await databases.updateDocument(databaseId, collectionId, editId, data)
        setEditId(null)
      } else {
        // Criar nova música
        await databases.createDocument(databaseId, collectionId, ID.unique(), data)
      }

      // Limpar formulário e atualizar lista
      resetForm();
      getMusicas()
    } catch (err) {
      console.error("Erro ao salvar música:", err)
      setError("Falha ao salvar a música. Verifique se todos os campos necessários existem no banco de dados (title, key, artist, link, lyrics, chords, bpm, capo, notes).")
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
    setShowAdvancedFields(true) // Mostrar campos avançados ao editar
    
    // Rolar para o topo para ver o formulário
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta música? Esta ação não pode ser desfeita.')) {
      setError(null);
      try {
        setIsLoading(true);
        await databases.deleteDocument(databaseId, collectionId, id)
        
        // Se estiver editando a música que foi excluída, limpar o formulário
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

  // Filtrar músicas com base no termo de busca
  const filteredMusicas = musicas.filter(musica => 
    musica.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (musica.artist && musica.artist.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    getMusicas()
  }, [])

  return (
    <main className="p-4 md:p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">🎵 Gerenciar Músicas</h1>
        <div className="text-sm text-gray-500">{musicas.length} músicas cadastradas</div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">{editId ? '✏️ Editar Música' : '➕ Adicionar Nova Música'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Título da música - obrigatório */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Título <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Nome da música"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
                disabled={isLoading}
              />
            </div>
            
            {/* Artista - opcional */}
            <div>
              <label htmlFor="artist" className="block text-sm font-medium text-gray-700 mb-1">
                Artista
              </label>
              <input
                id="artist"
                type="text"
                placeholder="Nome do artista/banda"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              />
            </div>
          </div>
          
          {/* Tom - obrigatório */}
          <div>
            <label htmlFor="key" className="block text-sm font-medium text-gray-700 mb-1">
              Tom <span className="text-red-500">*</span>
            </label>
            <select
              id="key"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white"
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
          
          {/* Link - opcional */}
          <div>
            <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-1">
              Link (YouTube ou Spotify)
            </label>
            <input
              id="link"
              type="url"
              placeholder="https://..."
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
            {link && (
              <div className="mt-1 text-xs text-gray-500">
                {detectLinkType(link).type === 'youtube' ? '🎬 Link do YouTube detectado' : 
                 detectLinkType(link).type === 'spotify' ? '🎧 Link do Spotify detectado' : 
                 '🔗 Link externo'}
              </div>
            )}
          </div>
          
          <div className="border-t border-gray-200 pt-4">
            <button 
              type="button" 
              onClick={() => setShowAdvancedFields(!showAdvancedFields)}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
            >
              {showAdvancedFields ? '▼ Ocultar campos avançados' : '▶ Mostrar campos avançados'}
            </button>
          </div>
          
          {showAdvancedFields && (
            <>
              {/* Campos extras agora incluem BPM e Capo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* BPM - opcional */}
                <div>
                  <label htmlFor="bpm" className="block text-sm font-medium text-gray-700 mb-1">
                    BPM (opcional)
                  </label>
                  <input
                    id="bpm"
                    type="number"
                    placeholder="Batidas por minuto"
                    value={bpm === undefined ? '' : bpm}
                    onChange={(e) => setBpm(e.target.value ? parseInt(e.target.value) : undefined)}
                    min="40"
                    max="240"
                    className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading}
                  />
                </div>
                
                {/* Capotraste - opcional */}
                <div>
                  <label htmlFor="capo" className="block text-sm font-medium text-gray-700 mb-1">
                    Capotraste (nº casa - opcional)
                  </label>
                  <input
                    id="capo"
                    type="number"
                    placeholder="Casa do capotraste"
                    value={capo === undefined ? '' : capo}
                    onChange={(e) => setCapo(e.target.value ? parseInt(e.target.value) : undefined)}
                    min="0"
                    max="12"
                    className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              {/* Letra - opcional */}
              <div>
                <label htmlFor="lyrics" className="block text-sm font-medium text-gray-700 mb-1">
                  Letra da música (opcional)
                </label>
                <textarea
                  id="lyrics"
                  placeholder="Digite a letra da música aqui..."
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 font-mono"
                  rows={6}
                  disabled={isLoading}
                />
              </div>
              
              {/* Cifras - opcional */}
              <div>
                <label htmlFor="chords" className="block text-sm font-medium text-gray-700 mb-1">
                  Cifras (opcional)
                </label>
                <textarea
                  id="chords"
                  placeholder="Digite as cifras aqui..."
                  value={chords}
                  onChange={(e) => setChords(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 font-mono"
                  rows={6}
                  disabled={isLoading}
                />
              </div>
              
              {/* Observações - opcional */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Observações (opcional)
                </label>
                <textarea
                  id="notes"
                  placeholder="Observações adicionais, dicas para execução, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full border border-gray-300 px-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  disabled={isLoading}
                />
              </div>
            </>
          )}
          
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition duration-150 ease-in-out disabled:opacity-50"
                disabled={isLoading}
              >
                Cancelar Edição
              </button>
            )}
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm font-medium shadow-sm transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Salvando...' : editId ? '💾 Salvar Alterações' : '➕ Adicionar Música'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-xl font-semibold">🎶 Músicas Cadastradas</h2>
          
          {/* Campo de busca */}
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              placeholder="Buscar música ou artista..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 border border-gray-300 pl-9 pr-3 py-2 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        {isLoading && musicas.length === 0 ? (
          <div className="text-center py-12 text-gray-500">Carregando músicas...</div>
        ) : filteredMusicas.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            {searchTerm ? 'Nenhuma música encontrada para esta busca.' : 'Nenhuma música cadastrada ainda.'}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredMusicas.map((musica) => {
              const linkInfo = detectLinkType(musica.link || '');
              const slug = createSlug(musica.title);
              
              return (
                <div key={musica.$id} className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
                  <div className="flex flex-col gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">{musica.title}</h3>
                      <div className="text-md text-gray-600 mt-1">
                        {musica.artist && <span className="mr-4">🎤 {musica.artist}</span>}
                        <span className="mr-4">🎵 Tom: {musica.key}</span>
                      </div>
                    </div>
                    
                    {/* Botões em disposição vertical no mobile, horizontal no desktop */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      {/* Link para ouvir a música */}
                      {musica.link && (
                        <a 
                          href={musica.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`inline-flex items-center justify-center px-3 py-1 rounded-full ${
                            linkInfo.type === 'youtube' 
                              ? 'bg-red-100 text-red-800 hover:bg-red-200' 
                              : linkInfo.type === 'spotify'
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                          }`}
                        >
                          {linkInfo.type === 'youtube' ? (
                            <>
                              <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                              </svg>
                              YouTube
                            </>
                          ) : linkInfo.type === 'spotify' ? (
                            <>
                              <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                              </svg>
                              Spotify
                            </>
                          ) : (
                            <>
                              <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <line x1="10" y1="14" x2="21" y2="3"></line>
                              </svg>
                              Link
                            </>
                          )}
                        </a>
                      )}
                      
                      {/* Botão para futura página de visualização */}
                      <Link 
                        href={`/home/musicas/${slug}`} // Caminho para página exclusiva
                        className="inline-flex items-center justify-center bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Ver
                      </Link>
                      
                      <button
                        onClick={() => handleEdit(musica)}
                        className="inline-flex items-center justify-center bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-full text-sm font-medium"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Editar
                      </button>
                      
                      <button
                        onClick={() => handleDelete(musica.$id)}
                        className="inline-flex items-center justify-center bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-full text-sm font-medium"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Excluir
                      </button>
                    </div>
                  </div>
                  
                  {/* Conteúdo colapsável */}
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900 p-2 bg-gray-50 rounded">
                      Mostrar detalhes
                    </summary>
                    <div className="mt-4 space-y-4 pl-3 border-l-2 border-gray-200">
                      {/* Informações extras */}
                      {(musica.bpm !== undefined || (musica.capo !== undefined && musica.capo > 0)) && (
                        <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                          {musica.bpm !== undefined && (
                            <span className="bg-gray-100 px-2 py-1 rounded">⏱️ {musica.bpm} BPM</span>
                          )}
                          {musica.capo !== undefined && musica.capo > 0 && (
                            <span className="bg-gray-100 px-2 py-1 rounded">🎸 Capo: {musica.capo} casa</span>
                          )}
                        </div>
                      )}
                      
                      {musica.lyrics && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700">Letra:</h4>
                          <pre className="mt-2 bg-gray-50 p-4 text-sm whitespace-pre-wrap rounded border border-gray-200 max-h-80 overflow-y-auto font-mono">{musica.lyrics}</pre>
                        </div>
                      )}
                      
                      {musica.chords && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700">Cifras:</h4>
                          <pre className="mt-2 bg-gray-50 p-4 text-sm whitespace-pre-wrap rounded border border-gray-200 max-h-80 overflow-y-auto font-mono">{musica.chords}</pre>
                        </div>
                      )}
                      
                      {musica.notes && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700">Observações:</h4>
                          <p className="mt-2 text-sm text-gray-600 bg-gray-50 p-4 rounded border border-gray-200">{musica.notes}</p>
                        </div>
                      )}
                      
                      {!musica.lyrics && !musica.chords && !musica.notes && !musica.bpm && !(musica.capo !== undefined && musica.capo > 0) && (
                        <p className="text-sm text-gray-500 italic p-4">Nenhum detalhe adicional disponível.</p>
                      )}
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  )
}
