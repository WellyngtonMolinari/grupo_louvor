'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { Users, Music, Calendar, LayoutDashboard, BarChart3, Settings, Bell, FileText } from 'lucide-react'
import { useEffect, useState } from 'react'

// Configurações do Appwrite
const collectionId = '683a4a8300222bee5da5'
const membrosCollectionId = '683a4a00001737acf313'
const musicasCollectionId = '683a47460009c3f3aaba'

// Define the structure for dashboard items, including icons
const adminItems = [
  {
    title: 'Gerenciar Membros',
    description: 'Adicione, edite ou remova membros da equipe de louvor.',
    href: '/admin/membros',
    icon: Users,
    color: 'from-blue-100 to-blue-200 hover:from-blue-200 hover:to-blue-300',
    category: 'primary',
    stats: { count: 0, label: 'membros' },
    collectionId: membrosCollectionId
  },
  {
    title: 'Gerenciar Músicas',
    description: 'Organize o repertório e adicione novas músicas.',
    href: '/admin/musicas',
    icon: Music,
    color: 'from-indigo-100 to-indigo-200 hover:from-indigo-200 hover:to-indigo-300',
    category: 'primary',
    stats: { count: 0, label: 'músicas' },
    collectionId: musicasCollectionId
  },
  {
    title: 'Gerenciar Escalas',
    description: 'Crie e organize as escalas de culto e eventos.',
    href: '/admin/escalas',
    icon: Calendar,
    color: 'from-emerald-100 to-emerald-200 hover:from-emerald-200 hover:to-emerald-300',
    category: 'primary',
    stats: { count: 0, label: 'escalas' },
    collectionId: collectionId
  },
]

// Futuras funcionalidades - preparado para expansão
const futureItems = [
  {
    title: 'Relatórios',
    description: 'Visualize estatísticas e relatórios de participação.',
    href: '/admin/relatorios',
    icon: BarChart3,
    color: 'from-violet-100 to-violet-200 hover:from-violet-200 hover:to-violet-300',
    category: 'future',
    comingSoon: true
  },
  {
    title: 'Configurações',
    description: 'Ajuste configurações do sistema e preferências.',
    href: '/admin/configuracoes',
    icon: Settings,
    color: 'from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300',
    category: 'future',
    comingSoon: true
  },
  {
    title: 'Notificações',
    description: 'Gerencie lembretes e comunicações da equipe.',
    href: '/admin/notificacoes',
    icon: Bell,
    color: 'from-amber-100 to-amber-200 hover:from-amber-200 hover:to-amber-300',
    category: 'future',
    comingSoon: true
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
}

const headerVariants = {
  hidden: { opacity: 0, y: -30 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      type: 'spring', 
      stiffness: 100, 
      damping: 15,
      delay: 0.1 
    } 
  },
}

export default function AdminDashboardOptimized() {
  const adminName = "Administrador"
  const [stats, setStats] = useState({
    membros: 0,
    musicas: 0,
    escalas: 0
  })

  // Função para buscar dados do Appwrite (placeholder - implementar com SDK do Appwrite)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Aqui você implementaria as chamadas reais para o Appwrite
        // Exemplo:
        // const membrosData = await databases.listDocuments(databaseId, membrosCollectionId)
        // const musicasData = await databases.listDocuments(databaseId, musicasCollectionId)
        // const escalasData = await databases.listDocuments(databaseId, collectionId)
        
        // Por enquanto, usando dados de exemplo
        setStats({
          membros: 12, // membrosData.total
          musicas: 45, // musicasData.total
          escalas: 8   // escalasData.total
        })
      } catch (error) {
        console.error('Erro ao buscar estatísticas:', error)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <motion.main
        className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Header de boas-vindas - TRANSPARÊNCIA CORRIGIDA */}
        <motion.div 
          className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl shadow-lg"
          variants={headerVariants}
        >
          {/* Padrão decorativo de fundo - OPACIDADE AUMENTADA */}
          <div className="absolute inset-0 bg-white bg-opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.2'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>
          
          <div className="relative p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="bg-white bg-opacity-25 backdrop-blur-sm p-3 rounded-xl">
                  <LayoutDashboard size={32} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Painel Administrativo</h1>
                  <p className="text-blue-100 mt-1 text-sm sm:text-base">
                    Bem-vindo, {adminName}. Gerencie o Grupo de Louvor IPI Jac.
                  </p>
                </div>
              </div>
              
              {/* Data e hora atual */}
              <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3 text-right">
                <p className="text-xs text-blue-100 uppercase tracking-wider font-medium">Hoje</p>
                <p className="text-lg font-semibold text-white">
                  {new Date().toLocaleDateString('pt-BR', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long' 
                  })}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Seção de estatísticas rápidas - CORES MAIS VISÍVEIS */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6"
          variants={itemVariants}
        >
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Membros</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.membros}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Músicas Cadastradas</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.musicas}</p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Music className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Escalas Ativas</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.escalas}</p>
              </div>
              <div className="bg-emerald-100 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Funcionalidades principais - CORES MAIS DEFINIDAS */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-600 w-1 h-6 rounded-full"></div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Gerenciamento Principal</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {adminItems.map((item) => {
              const Icon = item.icon;
              const itemStats = item.collectionId === membrosCollectionId ? stats.membros :
                              item.collectionId === musicasCollectionId ? stats.musicas :
                              item.collectionId === collectionId ? stats.escalas : 0;
              
              return (
                <motion.div
                  key={item.href}
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.02, 
                    y: -4,
                    transition: { type: 'spring', stiffness: 300, damping: 20 } 
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link href={item.href}>
                    <Card className={`cursor-pointer h-full overflow-hidden transition-all duration-300 ease-in-out shadow-md hover:shadow-lg bg-gradient-to-br ${item.color} border border-gray-200`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="bg-white bg-opacity-90 backdrop-blur-sm p-3 rounded-xl shadow-sm">
                            <Icon className="h-6 w-6 text-gray-700" />
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-gray-800">{itemStats}</div>
                            <div className="text-xs text-gray-600 uppercase tracking-wider">{item.stats?.label}</div>
                          </div>
                        </div>
                        
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">{item.title}</h3>
                          <p className="text-sm text-gray-700 leading-relaxed">{item.description}</p>
                        </div>

                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-300">
                          <span className="text-xs font-medium text-gray-600">Clique para acessar</span>
                          <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Funcionalidades futuras - CORES MAIS VISÍVEIS */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-violet-600 w-1 h-6 rounded-full"></div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Próximas Funcionalidades</h2>
            <span className="bg-violet-100 text-violet-700 text-xs font-medium px-2 py-1 rounded-full">
              Em breve
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {futureItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.href}
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.01, 
                    transition: { type: 'spring', stiffness: 300, damping: 20 } 
                  }}
                >
                  <Card className={`h-full overflow-hidden transition-all duration-300 ease-in-out shadow-md bg-gradient-to-br ${item.color} border border-gray-200 opacity-90`}>
                    <CardContent className="p-6 relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="bg-white bg-opacity-80 backdrop-blur-sm p-3 rounded-xl">
                          <Icon className="h-6 w-6 text-gray-600" />
                        </div>
                        {item.comingSoon && (
                          <span className="bg-gradient-to-r from-violet-600 to-violet-700 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                            EM BREVE
                          </span>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">{item.title}</h3>
                        <p className="text-sm text-gray-700 leading-relaxed">{item.description}</p>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-300">
                        <span className="text-xs font-medium text-gray-600">Funcionalidade planejada</span>
                        <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Seção de ajuda e suporte - CORES MAIS DEFINIDAS */}
        <motion.div 
          variants={itemVariants}
          className="bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-gray-200"
        >
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Precisa de Ajuda?</h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Este sistema foi desenvolvido para facilitar o gerenciamento do Grupo de Louvor. 
              Use os menus acima para navegar entre as diferentes funcionalidades.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Guia de Uso
              </button>
              <button className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors">
                Suporte Técnico
              </button>
            </div>
          </div>
        </motion.div>

        {/* Footer - CORES MAIS DEFINIDAS */}
        <motion.div 
          variants={itemVariants}
          className="text-center py-8 border-t border-gray-200"
        >
          <p className="text-sm text-gray-600">
            Sistema de Gerenciamento • IPI Jac Louvor • Versão 1.0
          </p>
          <p className="text-xs text-gray-500 mt-2">
            &quot;Louvai ao Senhor, porque ele é bom, porque a sua misericórdia dura para sempre.&quot; - Salmos 136:1
          </p>
        </motion.div>
      </motion.main>
    </div>
  )
}

