
'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card' // Assuming Card components
import { motion } from 'framer-motion'
import { Users, Music, Calendar, LayoutDashboard, BarChart3 } from 'lucide-react' // Using lucide-react icons

// Define the structure for dashboard items, including icons
const adminItems = [
  {
    title: 'Gerenciar Membros',
    description: 'Adicione, edite ou remova membros do grupo.',
    href: '/admin/membros',
    icon: Users,
    color: 'from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200',
  },
  {
    title: 'Gerenciar Músicas',
    description: 'Adicione ou edite músicas no repertório.',
    href: '/admin/musicas',
    icon: Music,
    color: 'from-indigo-50 to-indigo-100 hover:from-indigo-100 hover:to-indigo-200', // Adjusted color
  },
  {
    title: 'Gerenciar Escalas',
    description: 'Crie, edite e visualize as escalas de louvor.',
    href: '/admin/escalas',
    icon: Calendar,
    color: 'from-cyan-50 to-cyan-100 hover:from-cyan-100 hover:to-cyan-200', // Adjusted color
  },
  // Example: Add a link for future statistics or reports
  // {
  //   title: 'Relatórios',
  //   description: 'Visualize estatísticas de participação e repertório.',
  //   href: '/admin/relatorios',
  //   icon: BarChart3,
  //   color: 'from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200',
  // },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
}

export default function AdminDashboardImproved() {
  // Placeholder for admin name - replace with actual data fetching
  const adminName = "Admin"; 

  return (
    <motion.main
      className="p-4 md:p-6 max-w-4xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Admin Welcome Section */}
      <motion.div 
        className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 rounded-lg shadow-lg" // Stronger admin colors
        variants={itemVariants}
      >
        <div className="flex items-center space-x-4">
          <LayoutDashboard size={36} />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Painel de Administração</h1>
            <p className="text-sm md:text-base text-blue-100 mt-1">
              Bem-vindo(a), {adminName}. Gerencie o Grupo de Louvor a partir daqui.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Quick Access Links / Core Functions */}
      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6" 
        variants={containerVariants} // Apply stagger to the grid
      >
        {adminItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.href}
              variants={itemVariants}
              whileHover={{ scale: 1.04, y: -2, transition: { type: 'spring', stiffness: 300 } }} // Enhanced hover
              whileTap={{ scale: 0.97 }}
            >
              <Link href={item.href} passHref>
                <Card 
                  className={`cursor-pointer h-full flex flex-col justify-between overflow-hidden transition-all duration-300 ease-in-out shadow-md hover:shadow-xl bg-gradient-to-br ${item.color}`}
                >
                  <CardContent className="p-5 md:p-6 flex-grow">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg md:text-xl font-semibold text-gray-800">{item.title}</h2>
                      <Icon className="h-7 w-7 text-gray-600 opacity-80" />
                    </div>
                    <p className="text-sm text-gray-700">{item.description}</p>
                  </CardContent>
                  <div className="bg-black bg-opacity-[0.03] text-xs px-4 py-1.5 text-right text-gray-500 font-medium border-t border-black border-opacity-5">
                    Acessar →
                  </div>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Optional: Section for Quick Stats or Recent Activity */}
      {/* 
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white shadow-sm">
              <CardHeader>
                  <CardTitle className="text-lg flex items-center"><BarChart3 className="mr-2 h-5 w-5 text-blue-600"/> Estatísticas Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-600">
                  <p><strong>Membros Ativos:</strong> [Número]</p>
                  <p><strong>Músicas Cadastradas:</strong> [Número]</p>
                  <p><strong>Próxima Escala:</strong> [Data]</p>
              </CardContent>
          </Card>
          <Card className="bg-white shadow-sm">
              <CardHeader>
                  <CardTitle className="text-lg">Atividade Recente</CardTitle>
              </CardHeader>
              <CardContent>
                  <p className="text-sm text-gray-500">Nenhuma atividade recente.</p>
                  {/* Placeholder for recent admin actions 
              </CardContent>
          </Card>
      </motion.div>
      

      */}
    </motion.main>
  )
}
