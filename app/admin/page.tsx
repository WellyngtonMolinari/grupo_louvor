'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { Users, Music, Calendar, BarChart3, Settings, Bell, FileText } from 'lucide-react'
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

 

export default function AdminDashboardOptimized() {
   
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
 
        </motion.div>
      </motion.main>
    </div>
  )
}

