'use client'

import { useEffect, useState, useCallback } from 'react'
import { databases } from '@/lib/appwrite'
import { Query } from 'appwrite'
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
  slug: string
}

// Algoritmo de Transposição de Acordes
const NOTAS_CROMATICAS = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
];

const EQUIVALENCIAS_ENARMONICAS = {
  'C#': 'Db', 'Db': 'C#',
  'D#': 'Eb', 'Eb': 'D#',
  'F#': 'Gb', 'Gb': 'F#',
  'G#': 'Ab', 'Ab': 'G#',
  'A#': 'Bb', 'Bb': 'A#'
};

const TONS_MAIORES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const TONS_MENORES = ['Cm', 'C#m', 'Dm', 'D#m', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'A#m', 'Bm'];

function normalizarNota(nota: string): string {
  nota = nota.trim().toUpperCase();
  const conversoes: { [key: string]: string } = {
    'DO': 'C', 'RE': 'D', 'MI': 'E', 'FA': 'F', 'SOL': 'G', 'LA': 'A', 'SI': 'B'
  };
  return conversoes[nota] || nota;
}

function obterIndiceNota(nota: string): number {
  nota = normalizarNota(nota);
  let indice = NOTAS_CROMATICAS.indexOf(nota);
  if (indice === -1 && EQUIVALENCIAS_ENARMONICAS[nota as keyof typeof EQUIVALENCIAS_ENARMONICAS]) {
    indice = NOTAS_CROMATICAS.indexOf(EQUIVALENCIAS_ENARMONICAS[nota as keyof typeof EQUIVALENCIAS_ENARMONICAS]);
  }
  return indice;
}

function transporNota(nota: string, semitons: number): string {
  const indiceOriginal = obterIndiceNota(nota);
  if (indiceOriginal === -1) return nota;
  const novoIndice = (indiceOriginal + semitons + 12) % 12;
  return NOTAS_CROMATICAS[novoIndice];
}

function extrairNotaFundamental(acorde: string): string {
  acorde = acorde.trim();
  const match = acorde.match(/^([A-G][#b]?)/);
  return match ? match[1] : acorde;
}

function extrairExtensaoAcorde(acorde: string): string {
  const notaFundamental = extrairNotaFundamental(acorde);
  return acorde.substring(notaFundamental.length);
}

function transporAcorde(acorde: string, semitons: number): string {
  if (!acorde || acorde.trim() === '') return acorde;
  const notaFundamental = extrairNotaFundamental(acorde);
  const extensao = extrairExtensaoAcorde(acorde);
  const notaTransposta = transporNota(notaFundamental, semitons);
  return notaTransposta + extensao;
}

function transporCifra(cifra: string, semitons: number): string {
  if (!cifra || semitons === 0) return cifra;
  const padraoAcorde = /\b([A-G][#b]?)([^A-G\s]*?)(?=\s|$|[A-G][#b]?)/g;
  return cifra.replace(padraoAcorde, (match, notaFundamental, extensao) => {
    const acordeCompleto = notaFundamental + extensao;
    return transporAcorde(acordeCompleto, semitons);
  });
}

function transporTom(tomOriginal: string, semitons: number): string {
  if (tomOriginal.endsWith('m')) {
    const notaFundamental = tomOriginal.slice(0, -1);
    const notaTransposta = transporNota(notaFundamental, semitons);
    return notaTransposta + 'm';
  }
  return transporNota(tomOriginal, semitons);
}

function obterTodosOsTons(): string[] {
  return [...TONS_MAIORES, ...TONS_MENORES];
}

function calcularDiferencaSemitons(tomOriginal: string, tomDestino: string): number {
  const indiceOriginal = obterIndiceNota(tomOriginal.replace('m', ''));
  const indiceDestino = obterIndiceNota(tomDestino.replace('m', ''));
  
  if (indiceOriginal === -1 || indiceDestino === -1) return 0;
  
  let diferenca = indiceDestino - indiceOriginal;
  if (diferenca > 6) diferenca -= 12;
  else if (diferenca < -6) diferenca += 12;
  
  return diferenca;
}

function detectLinkType(url: string): { type: 'youtube' | 'spotify' | 'other', id: string | null } {
  if (!url) return { type: 'other', id: null };

  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    let id = null;
    if (url.includes('youtu.be/')) {
      id = url.split('youtu.be/')[1]?.split('?')[0];
    } else if (url.includes('watch?v=')) {
      id = url.split('watch?v=')[1]?.split('&')[0];
    } else if (url.includes('/embed/')) {
      id = url.split('/embed/')[1]?.split('?')[0];
    }
    return { type: 'youtube', id };
  }

  if (url.includes('spotify.com')) {
    let id = null;
    if (url.includes('/track/')) {
      id = url.split('/track/')[1]?.split('?')[0];
    }
    return { type: 'spotify', id };
  }

  return { type: 'other', id: null };
}

function imprimirConteudo(musica: Musica, conteudo: string, tipo: 'letra' | 'cifra', tomTransposto?: string) {
  const titulo = tipo === 'letra' ? 'Letra' : 'Cifra';
  const fontFamily = tipo === 'letra' ? 'Arial, sans-serif' : "'Courier New', monospace";
  
  const conteudoImpressao = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${titulo} - ${musica.title}</title>
      <style>
        body {
          font-family: ${fontFamily};
          margin: 20px;
          line-height: ${tipo === 'letra' ? '1.6' : '1.4'};
        }
        .cabecalho {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
          font-family: Arial, sans-serif;
        }
        .titulo {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        .artista {
          font-size: 18px;
          color: #666;
          margin-bottom: 5px;
        }
        .informacoes {
          font-size: 16px;
          color: #333;
          font-weight: bold;
        }
        .conteudo {
          white-space: pre-wrap;
          font-size: ${tipo === 'letra' ? '14px' : '12px'};
          line-height: ${tipo === 'letra' ? '1.8' : '1.6'};
          font-family: ${fontFamily};
        }
        @media print {
          body { margin: 0; }
          .cabecalho { page-break-after: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="cabecalho">
        <div class="titulo">${musica.title}</div>
        ${musica.artist ? `<div class="artista">Artista: ${musica.artist}</div>` : ''}
        <div class="informacoes">
          Tom: ${tomTransposto || musica.key}
          ${musica.bpm ? ` | BPM: ${musica.bpm}` : ''}
          ${musica.capo && musica.capo > 0 ? ` | Capo: ${musica.capo} casa` : ''}
        </div>
      </div>
      <div class="conteudo">${conteudo}</div>
    </body>
    </html>
  `;

  const janelaImpressao = window.open('', '_blank');
  if (janelaImpressao) {
    janelaImpressao.document.write(conteudoImpressao);
    janelaImpressao.document.close();
    janelaImpressao.focus();
    janelaImpressao.print();
  }
}

export default function MusicaDetalhesPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [musica, setMusica] = useState<Musica | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'lyrics' | 'chords' | 'info'>('lyrics');
  const [isLyricsExpanded, setIsLyricsExpanded] = useState(false);
  const [isChordsExpanded, setIsChordsExpanded] = useState(false);
  
  // Estados para transposição
  const [transposicaoAtual, setTransposicaoAtual] = useState(0);
  const [tomSelecionado, setTomSelecionado] = useState('');

  // Definir aba inicial baseada no conteúdo disponível
  useEffect(() => {
    if (musica) {
      if (musica.lyrics) {
        setActiveTab('lyrics');
      } else if (musica.chords) {
        setActiveTab('chords');
      } else {
        setActiveTab('info');
      }
    }
  }, [musica]);
    if (!slug) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await databases.listDocuments(
        databaseId, 
        collectionId, 
        [Query.equal('slug', slug)]
      );

      if (res.documents.length > 0) {
        const musicaData = res.documents[0] as unknown as Musica;
        setMusica(musicaData);
        setTomSelecionado(musicaData.key);
      } else {
        setError("Música não encontrada");
      }
    } catch (err) {
      console.error("Erro ao buscar música:", err);
      setError("Não foi possível carregar os detalhes da música. Por favor, tente novamente mais tarde.");
    } finally {
      setIsLoading(false);
    }
      }, [slug]);

  // Definir aba inicial baseada no conteúdo disponível
  useEffect(() => {
    if (musica) {
      if (musica.lyrics) {
        setActiveTab('lyrics');
      } else if (musica.chords) {
        setActiveTab('chords');
      } else {
        setActiveTab('info');
      }
    }
  }, [musica]);

  useEffect(() => {
    getMusica();
  }, [getMusica]);

  const alterarTransposicao = (semitons: number) => {
    const novaTransposicao = transposicaoAtual + semitons;
    setTransposicaoAtual(novaTransposicao);
    
    if (musica) {
      const novoTom = transporTom(musica.key, novaTransposicao);
      setTomSelecionado(novoTom);
    }
  };

  useEffect(() => {
    if (musica) {
      const tomCalculado = transporTom(musica.key, transposicaoAtual);
      if (tomCalculado !== tomSelecionado) {
        setTomSelecionado(tomCalculado);
      }
    }
  }, [transposicaoAtual, musica, tomSelecionado]);

  const selecionarTom = (novoTom: string) => {
    if (musica) {
      const diferenca = calcularDiferencaSemitons(musica.key, novoTom);
      setTransposicaoAtual(diferenca);
      setTomSelecionado(novoTom);
    }
  };

  const resetarTransposicao = () => {
    setTransposicaoAtual(0);
    if (musica) {
      setTomSelecionado(musica.key);
    }
  };

  const tomTransposto = musica ? transporTom(musica.key, transposicaoAtual) : '';
  const cifraTransposta = musica?.chords ? transporCifra(musica.chords, transposicaoAtual) : '';
  const linkInfo = detectLinkType(musica?.link || '');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-6 text-lg text-gray-600 font-medium">Carregando música...</p>
        </div>
      </div>
    );
  }

  if (error || !musica) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{error || "Música não encontrada"}</h2>
          <p className="text-gray-600 mb-6">Não foi possível encontrar a música solicitada.</p>
          <button 
            onClick={() => router.push('/musicas')}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg transition-all duration-200 transform hover:scale-105"
          >
            Voltar para lista
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header com navegação */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-medium transition-colors duration-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Voltar
          </button>
        </div>

        {/* Hero Section */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-3xl overflow-hidden mb-8 border border-white/50">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-bold mb-3 leading-tight">{musica.title}</h1>
              {musica.artist && (
                <p className="text-xl text-indigo-100 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                  {musica.artist}
                </p>
              )}
              
              {/* Tags de informação */}
              <div className="flex flex-wrap gap-3">
                <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium">
                  🎵 {tomTransposto}
                  {transposicaoAtual !== 0 && (
                    <span className="ml-1 text-xs bg-white/30 px-2 py-1 rounded">
                      {transposicaoAtual > 0 ? '+' : ''}{transposicaoAtual}
                    </span>
                  )}
                </span>
                
                {musica.bpm !== undefined && (
                  <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium">
                    ⏱️ {musica.bpm} BPM
                  </span>
                )}
                
                {musica.capo !== undefined && musica.capo > 0 && (
                  <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium">
                    🎸 Capo {musica.capo}ª
                  </span>
                )}
                
                {musica.link && (
                  <a 
                    href={musica.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 inline-flex items-center"
                  >
                    {linkInfo.type === 'youtube' ? (
                      <>
                        <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                        </svg>
                        YouTube
                      </>
                    ) : linkInfo.type === 'spotify' ? (
                      <>
                        <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
                        </svg>
                        Spotify
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Link
                      </>
                    )}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* YouTube embed */}
          {linkInfo.type === 'youtube' && linkInfo.id && (
            <div className="p-6 bg-gradient-to-b from-gray-50 to-white">
              <div className="relative aspect-video rounded-xl overflow-hidden shadow-lg">
                <iframe 
                  src={`https://www.youtube.com/embed/${linkInfo.id}`} 
                  title={`${musica.title} - YouTube`}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-3xl overflow-hidden border border-white/50">
          <div className="border-b border-gray-200">
            <nav className="flex px-8">
              {musica.lyrics && (
                <button
                  onClick={() => setActiveTab('lyrics')}
                  className={`py-4 px-4 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'lyrics'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Letra
                  </div>
                </button>
              )}
              
              {musica.chords && (
                <button
                  onClick={() => setActiveTab('chords')}
                  className={`py-4 px-4 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'chords'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l6-6v7c0 1-1 1-1 1H9z" />
                    </svg>
                    Cifra
                    {transposicaoAtual !== 0 && (
                      <span className="ml-2 text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded">
                        {tomTransposto}
                      </span>
                    )}
                  </div>
                </button>
              )}
              
              <button
                onClick={() => setActiveTab('info')}
                className={`py-4 px-4 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'info'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Informações
                </div>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {/* Aba da Letra */}
            {activeTab === 'lyrics' && musica.lyrics && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Letra da Música
                  </h2>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsLyricsExpanded(!isLyricsExpanded)}
                      className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center ${
                        isLyricsExpanded 
                          ? 'bg-red-500 hover:bg-red-600 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      }`}
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isLyricsExpanded ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        )}
                      </svg>
                      {isLyricsExpanded ? 'Minimizar' : 'Expandir'}
                    </button>
                    <button
                      onClick={() => imprimirConteudo(musica, musica.lyrics || '', 'letra')}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg transition-all duration-200 hover:scale-105 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      Imprimir
                    </button>
                  </div>
                </div>
                
                <div className={`bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-inner transition-all duration-300 ${
                  isLyricsExpanded 
                    ? 'fixed inset-4 z-50 overflow-auto' 
                    : ''
                }`}>
                  {isLyricsExpanded && (
                    <div className="flex justify-between items-center mb-4 sticky top-0 bg-white/90 backdrop-blur-sm rounded-xl p-3 border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-800">Letra - {musica.title}</h3>
                      <button
                        onClick={() => setIsLyricsExpanded(false)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors duration-200"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}
                  <div className={`custom-scrollbar ${isLyricsExpanded ? '' : 'max-h-96 overflow-y-auto'}`}>
                    <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed text-base">{musica.lyrics}</pre>
                  </div>
                </div>
              </div>
            )}

            {/* Aba da Cifra */}
            {activeTab === 'chords' && musica.chords && (
              <div className="space-y-6">
                {/* Controles de Transposição */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200/50">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l6-6v7c0 1-1 1-1 1H9z" />
                    </svg>
                    Transposição
                  </h3>
                  
                  <div className="flex flex-wrap gap-4 items-center">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => alterarTransposicao(-1)}
                        className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center font-bold transition-all duration-200 hover:scale-105 shadow-lg"
                      >
                        −
                      </button>
                      <button
                        onClick={() => alterarTransposicao(1)}
                        className="w-10 h-10 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center font-bold transition-all duration-200 hover:scale-105 shadow-lg"
                      >
                        +
                      </button>
                    </div>

                    <select
                      value={tomSelecionado}
                      onChange={(e) => selecionarTom(e.target.value)}
                      className="px-4 py-2 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                    >
                      {obterTodosOsTons().map((tom) => (
                        <option key={tom} value={tom}>{tom}</option>
                      ))}
                    </select>

                    {transposicaoAtual !== 0 && (
                      <button
                        onClick={resetarTransposicao}
                        className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  {transposicaoAtual !== 0 && (
                    <div className="mt-4 p-3 bg-blue-100 rounded-xl">
                      <p className="text-sm text-blue-800 font-medium">
                        Transposto: {musica.key} → {tomTransposto} ({transposicaoAtual > 0 ? '+' : ''}{transposicaoAtual} semitons)
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l6-6v7c0 1-1 1-1 1H9z" />
                    </svg>
                    Cifra
                    {transposicaoAtual !== 0 && (
                      <span className="ml-2 text-sm bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                        {tomTransposto}
                      </span>
                    )}
                  </h2>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsChordsExpanded(!isChordsExpanded)}
                      className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center ${
                        isChordsExpanded 
                          ? 'bg-red-500 hover:bg-red-600 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      }`}
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isChordsExpanded ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        )}
                      </svg>
                      {isChordsExpanded ? 'Minimizar' : 'Expandir'}
                    </button>
                    <button
                      onClick={() => imprimirConteudo(musica, cifraTransposta, 'cifra', tomTransposto)}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg transition-all duration-200 hover:scale-105 flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      Imprimir
                    </button>
                  </div>
                </div>
                
                <div className={`bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-inner transition-all duration-300 ${
                  isChordsExpanded 
                    ? 'fixed inset-4 z-50 overflow-auto' 
                    : ''
                }`}>
                  {isChordsExpanded && (
                    <div className="flex justify-between items-center mb-4 sticky top-0 bg-white/90 backdrop-blur-sm rounded-xl p-3 border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-800">Cifra - {musica.title} ({tomTransposto})</h3>
                      <button
                        onClick={() => setIsChordsExpanded(false)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors duration-200"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}
                  <div className={`custom-scrollbar ${isChordsExpanded ? '' : 'max-h-96 overflow-y-auto'}`}>
                    <pre className="whitespace-pre-wrap font-mono text-gray-800 leading-relaxed text-sm">{cifraTransposta}</pre>
                  </div>
                </div>
              </div>
            )}-all duration-200 hover:scale-105 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                          </svg>
                          Imprimir
                        </button>
                      </div>
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-inner">
                        <div className="max-h-96 overflow-y-auto custom-scrollbar">
                          <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed text-base">{musica.lyrics}</pre>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cifra */}
                  {musica.chords && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l6-6v7c0 1-1 1-1 1H9z" />
                          </svg>
                          Cifra
                          {transposicaoAtual !== 0 && (
                            <span className="ml-2 text-sm bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                              {tomTransposto}
                            </span>
                          )}
                        </h2>
                        <button
                          onClick={() => imprimirConteudo(musica, cifraTransposta, 'cifra', tomTransposto)}
                          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg transition-all duration-200 hover:scale-105 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                          </svg>
                          Imprimir
                        </button>
                      </div>
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-inner">
                        <div className="max-h-96 overflow-y-auto custom-scrollbar">
                          <pre className="whitespace-pre-wrap font-mono text-gray-800 leading-relaxed text-sm">{cifraTransposta}</pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            {/* Aba de Informações */}
            {activeTab === 'info' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Informações Técnicas */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-6 border border-blue-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2-2V7a2 2 0 012-2h2a2 2 0 002 2v2a2 2 0 002 2h2a2 2 0 012-2V7a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 00-2 2h-2a2 2 0 00-2 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2z" />
                      </svg>
                      Técnicas
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Tom Original:</span>
                        <span className="font-semibold text-blue-800 bg-blue-200 px-2 py-1 rounded">{musica.key}</span>
                      </div>
                      {musica.bpm !== undefined && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">BPM:</span>
                          <span className="font-semibold text-purple-800 bg-purple-200 px-2 py-1 rounded">{musica.bpm}</span>
                        </div>
                      )}
                      {musica.capo !== undefined && musica.capo > 0 && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Capo:</span>
                          <span className="font-semibold text-amber-800 bg-amber-200 px-2 py-1 rounded">{musica.capo}ª casa</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Tom Atual:</span>
                        <span className="font-semibold text-green-800 bg-green-200 px-2 py-1 rounded">{tomTransposto}</span>
                      </div>
                    </div>
                  </div>

                  {/* Conteúdo Disponível */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl p-6 border border-green-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Conteúdo
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Letra:</span>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${
                          musica.lyrics ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {musica.lyrics ? 'Disponível' : 'Não disponível'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Cifra:</span>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${
                          musica.chords ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {musica.chords ? 'Disponível' : 'Não disponível'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Link:</span>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${
                          musica.link ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {musica.link ? 'Disponível' : 'Não disponível'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Observações:</span>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${
                          musica.notes ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {musica.notes ? 'Disponível' : 'Não disponível'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ações Rápidas */}
                  <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl p-6 border border-purple-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Ações
                    </h3>
                    <div className="space-y-3">
                      {musica.lyrics && (
                        <button
                          onClick={() => setActiveTab('lyrics')}
                          className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-medium transition-colors duration-200 flex items-center justify-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                          Ver Letra
                        </button>
                      )}
                      {musica.chords && (
                        <button
                          onClick={() => setActiveTab('chords')}
                          className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl font-medium transition-colors duration-200 flex items-center justify-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l6-6v7c0 1-1 1-1 1H9z" />
                          </svg>
                          Ver Cifra
                        </button>
                      )}
                      {musica.lyrics && (
                        <button
                          onClick={() => imprimirConteudo(musica, musica.lyrics || '', 'letra')}
                          className="w-full bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium transition-colors duration-200 flex items-center justify-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                          </svg>
                          Imprimir Letra
                        </button>
                      )}
                      {musica.chords && (
                        <button
                          onClick={() => imprimirConteudo(musica, cifraTransposta, 'cifra', tomTransposto)}
                          className="w-full bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-xl font-medium transition-colors duration-200 flex items-center justify-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                          </svg>
                          Imprimir Cifra
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Observações */}
                {musica.notes && (
                  <div className="bg-gradient-to-br from-yellow-50 to-orange-100 rounded-2xl p-6 border border-yellow-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      Observações
                    </h3>
                    <div className="bg-white/70 rounded-xl p-4">
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{musica.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <Link 
            href="/home/musicas" 
            className="inline-flex items-center bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-medium shadow-xl transition-all duration-200 hover:scale-105"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            Ver todas as músicas
          </Link>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}
