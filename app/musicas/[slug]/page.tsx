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

function imprimirLetra(musica: Musica) {
  if (!musica.lyrics) {
    alert('Esta música não possui letra cadastrada.');
    return;
  }

  const conteudoImpressao = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Letra - ${musica.title}</title>
      <style>
        body {
          font-family: 'Georgia', serif;
          margin: 40px;
          line-height: 1.8;
          color: #333;
        }
        .cabecalho {
          text-align: center;
          margin-bottom: 40px;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 30px;
        }
        .titulo {
          font-size: 28px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #1e40af;
        }
        .artista {
          font-size: 20px;
          color: #6b7280;
          margin-bottom: 10px;
          font-style: italic;
        }
        .informacoes {
          font-size: 16px;
          color: #374151;
          font-weight: 600;
        }
        .letra {
          white-space: pre-wrap;
          font-size: 16px;
          line-height: 2;
          text-align: left;
          max-width: 800px;
          margin: 0 auto;
        }
        .rodape {
          text-align: center;
          margin-top: 50px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 12px;
          color: #9ca3af;
        }
        @media print {
          body { margin: 20px; }
          .cabecalho { page-break-after: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="cabecalho">
        <div class="titulo">${musica.title}</div>
        ${musica.artist ? `<div class="artista">${musica.artist}</div>` : ''}
        <div class="informacoes">
          Tom: ${musica.key}
          ${musica.capo && musica.capo > 0 ? ` • Capotraste: ${musica.capo}ª casa` : ''}
          ${musica.bpm ? ` • ${musica.bpm} BPM` : ''}
        </div>
      </div>
      <div class="letra">${musica.lyrics}</div>
      <div class="rodape">
        IPI Jac Louvor • ${new Date().toLocaleDateString('pt-BR')}
      </div>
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

function imprimirCifra(musica: Musica, cifraTransposta: string, tomTransposto: string) {
  if (!cifraTransposta) {
    alert('Esta música não possui cifra cadastrada.');
    return;
  }

  const conteudoImpressao = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Cifra - ${musica.title}</title>
      <style>
        body {
          font-family: 'Courier New', monospace;
          margin: 40px;
          line-height: 1.6;
          color: #333;
        }
        .cabecalho {
          text-align: center;
          margin-bottom: 40px;
          border-bottom: 3px solid #059669;
          padding-bottom: 30px;
          font-family: 'Arial', sans-serif;
        }
        .titulo {
          font-size: 28px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #047857;
        }
        .artista {
          font-size: 20px;
          color: #6b7280;
          margin-bottom: 10px;
          font-style: italic;
        }
        .informacoes {
          font-size: 16px;
          color: #374151;
          font-weight: 600;
        }
        .cifra {
          white-space: pre-wrap;
          font-size: 13px;
          line-height: 1.8;
          font-family: 'Courier New', monospace;
          background-color: #f9fafb;
          padding: 30px;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }
        .rodape {
          text-align: center;
          margin-top: 50px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 12px;
          color: #9ca3af;
          font-family: 'Arial', sans-serif;
        }
        @media print {
          body { margin: 20px; }
          .cabecalho { page-break-after: avoid; }
          .cifra { background-color: white; }
        }
      </style>
    </head>
    <body>
      <div class="cabecalho">
        <div class="titulo">${musica.title}</div>
        ${musica.artist ? `<div class="artista">${musica.artist}</div>` : ''}
        <div class="informacoes">
          Tom: ${tomTransposto}
          ${musica.bpm ? ` • ${musica.bpm} BPM` : ''}
          ${musica.capo && musica.capo > 0 ? ` • Capotraste: ${musica.capo}ª casa` : ''}
        </div>
      </div>
      <div class="cifra">${cifraTransposta}</div>
      <div class="rodape">
        IPI Jac Louvor • ${new Date().toLocaleDateString('pt-BR')}
      </div>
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
  const [transposicaoAtual, setTransposicaoAtual] = useState(0);
  const [tomSelecionado, setTomSelecionado] = useState('');
  const [activeTab, setActiveTab] = useState<'letra' | 'cifra' | 'info'>('letra');

  const getMusica = useCallback(async () => {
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
        
        // Definir aba ativa baseada no conteúdo disponível
        if (musicaData.lyrics) {
          setActiveTab('letra');
        } else if (musicaData.chords) {
          setActiveTab('cifra');
        } else {
          setActiveTab('info');
        }
      } else {
        setError("Música não encontrada");
      }
    } catch (err) {
      console.error("Erro ao buscar música:", err);
      setError("Não foi possível carregar os detalhes da música. Tente novamente mais tarde.");
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <svg className="animate-spin h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Carregando música...</h2>
          <p className="text-gray-600">Aguarde um momento</p>
        </div>
      </div>
    );
  }

  if (error || !musica) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center px-4">
        <div className="text-center bg-white rounded-2xl p-8 shadow-xl max-w-md w-full">
          <div className="text-6xl mb-6">🎵</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || "Música não encontrada"}</h2>
          <p className="text-gray-600 mb-8">Não foi possível encontrar a música solicitada.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => router.back()}
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Voltar
            </button>
            <Link 
              href="/home/musicas"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors text-center"
            >
              Ver todas as músicas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const linkInfo = detectLinkType(musica.link || '');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Navegação de volta */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
          >
            <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Voltar
          </button>
        </div>

        {/* Header da música */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          {/* Header com gradiente */}
          <div className="relative bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 px-6 sm:px-8 py-8 sm:py-12">
            {/* Padrão decorativo */}
            <div className="absolute inset-0 bg-black bg-opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M20 20c0-8.8-7.2-16-16-16v32c8.8 0 16-7.2 16-16zm16 0c0 8.8-7.2 16-16 16V4c8.8 0 16 7.2 16 16z'/%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </div>

            <div className="relative">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                {musica.title}
              </h1>
              {musica.artist && (
                <p className="text-xl sm:text-2xl text-blue-100 mb-4 font-medium">
                  {musica.artist}
                </p>
              )}
              
              {/* Tags de informações */}
              <div className="flex flex-wrap gap-3">
                <span className="bg-white bg-opacity-20 backdrop-blur-sm text-white px-4 py-2 rounded-full font-medium text-sm">
                  Tom: {tomTransposto}
                  {transposicaoAtual !== 0 && (
                    <span className="ml-2 bg-blue-400 bg-opacity-50 px-2 py-1 rounded">
                      {transposicaoAtual > 0 ? '+' : ''}{transposicaoAtual}
                    </span>
                  )}
                </span>
                
                {musica.bpm && (
                  <span className="bg-white bg-opacity-20 backdrop-blur-sm text-white px-4 py-2 rounded-full font-medium text-sm">
                    {musica.bpm} BPM
                  </span>
                )}
                
                {musica.capo && musica.capo > 0 && (
                  <span className="bg-white bg-opacity-20 backdrop-blur-sm text-white px-4 py-2 rounded-full font-medium text-sm">
                    Capo: {musica.capo}ª casa
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Incorporar vídeo do YouTube */}
          {linkInfo.type === 'youtube' && linkInfo.id && (
            <div className="px-6 sm:px-8 py-6 bg-gray-50 border-b">
              <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-xl shadow-lg">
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

          {/* Navegação por abas */}
          <div className="border-b border-gray-200">
            <nav className="px-6 sm:px-8">
              <div className="flex space-x-8">
                {musica.lyrics && (
                  <button
                    onClick={() => setActiveTab('letra')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === 'letra'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } transition-colors`}
                  >
                    Letra
                  </button>
                )}
                
                {musica.chords && (
                  <button
                    onClick={() => setActiveTab('cifra')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm ${
                      activeTab === 'cifra'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } transition-colors`}
                  >
                    Cifra
                  </button>
                )}
                
                <button
                  onClick={() => setActiveTab('info')}
                  className={`py-4 px-2 border-b-2 font-medium text-sm ${
                    activeTab === 'info'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } transition-colors`}
                >
                  Informações
                </button>
              </div>
            </nav>
          </div>

          {/* Conteúdo das abas */}
          <div className="px-6 sm:px-8 py-6 sm:py-8">
            {/* Aba Letra */}
            {activeTab === 'letra' && musica.lyrics && (
              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
                  <h2 className="text-2xl font-bold text-gray-900">Letra</h2>
                  <button
                    onClick={() => imprimirLetra(musica)}
                    className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                  >
                    <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Imprimir Cifra {transposicaoAtual !== 0 && `(${tomTransposto})`}
                  </button>
                </div>

                {/* Controles de Transposição */}
                <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 sm:p-6 border border-indigo-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-2v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-2c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-2" />
                    </svg>
                    Transposição de Tom
                  </h3>
                  
                  <div className="flex flex-wrap gap-3 items-center">
                    {/* Botões de ajuste */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">Ajustar:</span>
                      <button
                        onClick={() => alterarTransposicao(-1)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm"
                      >
                        -½ tom
                      </button>
                      
                      <button
                        onClick={() => alterarTransposicao(1)}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm"
                      >
                        +½ tom
                      </button>
                    </div>

                    {/* Seletor de tom */}
                    <div className="flex items-center gap-2">
                      <label htmlFor="tom-select" className="text-sm font-medium text-gray-700">
                        Tom:
                      </label>
                      <select
                        id="tom-select"
                        value={tomSelecionado}
                        onChange={(e) => selecionarTom(e.target.value)}
                        className="border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                      >
                        {obterTodosOsTons().map((tom) => (
                          <option key={tom} value={tom}>
                            {tom}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Botão de reset */}
                    {transposicaoAtual !== 0 && (
                      <button
                        onClick={resetarTransposicao}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm"
                      >
                        Resetar
                      </button>
                    )}
                  </div>

                  {/* Indicador de transposição */}
                  {transposicaoAtual !== 0 && (
                    <div className="mt-4 p-3 bg-blue-100 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Transposição atual:</strong> {transposicaoAtual > 0 ? '+' : ''}{transposicaoAtual} semitons
                        <span className="ml-2">({musica.key} → {tomTransposto})</span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 rounded-xl p-6 sm:p-8 border border-gray-200 max-h-[600px] overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-mono text-gray-800 leading-relaxed text-sm sm:text-base">
                    {cifraTransposta}
                  </pre>
                </div>
              </div>
            )}

            {/* Aba Informações */}
            {activeTab === 'info' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Informações da Música</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Informações básicas */}
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalhes</h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-gray-600">Título</dt>
                        <dd className="text-base text-gray-900">{musica.title}</dd>
                      </div>
                      {musica.artist && (
                        <div>
                          <dt className="text-sm font-medium text-gray-600">Artista</dt>
                          <dd className="text-base text-gray-900">{musica.artist}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-sm font-medium text-gray-600">Tom original</dt>
                        <dd className="text-base text-gray-900">{musica.key}</dd>
                      </div>
                      {musica.bpm && (
                        <div>
                          <dt className="text-sm font-medium text-gray-600">BPM</dt>
                          <dd className="text-base text-gray-900">{musica.bpm}</dd>
                        </div>
                      )}
                      {musica.capo && musica.capo > 0 && (
                        <div>
                          <dt className="text-sm font-medium text-gray-600">Capotraste</dt>
                          <dd className="text-base text-gray-900">{musica.capo}ª casa</dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  {/* Links e ações */}
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Links e Ações</h3>
                    <div className="space-y-4">
                      {musica.link && (
                        <div>
                          <label className="text-sm font-medium text-gray-600 block mb-2">Link de referência</label>
                          <a 
                            href={musica.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className={`inline-flex items-center px-4 py-3 rounded-lg font-medium transition-colors w-full ${
                              linkInfo.type === 'youtube' 
                                ? 'bg-red-50 text-red-800 hover:bg-red-100 border border-red-200' 
                                : linkInfo.type === 'spotify'
                                ? 'bg-green-50 text-green-800 hover:bg-green-100 border border-green-200'
                                : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
                            }`}
                          >
                            {linkInfo.type === 'youtube' ? (
                              <>
                                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
                                </svg>
                                Assistir no YouTube
                              </>
                            ) : linkInfo.type === 'spotify' ? (
                              <>
                                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                                </svg>
                                Ouvir no Spotify
                              </>
                            ) : (
                              <>
                                <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                Abrir Link Externo
                              </>
                            )}
                            <svg className="h-4 w-4 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </a>
                        </div>
                      )}

                      {/* Botões de impressão */}
                      <div>
                        <label className="text-sm font-medium text-gray-600 block mb-2">Opções de impressão</label>
                        <div className="space-y-2">
                          {musica.lyrics && (
                            <button
                              onClick={() => imprimirLetra(musica)}
                              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center"
                            >
                              <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                              </svg>
                              Imprimir Letra
                            </button>
                          )}
                          {musica.chords && (
                            <button
                              onClick={() => imprimirCifra(musica, cifraTransposta, tomTransposto)}
                              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center"
                            >
                              <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                              </svg>
                              Imprimir Cifra {transposicaoAtual !== 0 && `(${tomTransposto})`}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Observações */}
                {musica.notes && (
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Observações</h3>
                    <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200">
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                        {musica.notes}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Botão de navegação (rodapé) */}
        <div className="text-center">
          <Link 
            href="/home/musicas" 
            className="inline-flex items-center bg-white hover:bg-gray-50 text-gray-900 px-6 py-3 rounded-xl font-medium transition-colors shadow-lg border border-gray-200"
          >
            <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-2v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-2c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-2" />
            </svg>
            Ver todas as músicas
          </Link>
        </div>
      </div>
    </div>
  );
}a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Imprimir Letra
                  </button>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-6 sm:p-8 border border-gray-200 max-h-[600px] overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed text-base sm:text-lg">
                    {musica.lyrics}
                  </pre>
                </div>
              </div>
            )}

            {/* Aba Cifra */}
            {activeTab === 'cifra' && musica.chords && (
              <div>
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start mb-6 gap-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Cifra
                    {transposicaoAtual !== 0 && (
                      <span className="ml-3 text-base bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                        Tom: {tomTransposto}
                      </span>
                    )}
                  </h2>
                  
                  <button
                    onClick={() => imprimirCifra(musica, cifraTransposta, tomTransposto)}
                    className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                  >
                    <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4
