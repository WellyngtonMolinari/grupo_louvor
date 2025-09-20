
'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card' // Assuming Card components are available
import { motion } from 'framer-motion'
import { Users, Music, Calendar, Home } from 'lucide-react' // Using lucide-react for icons
import { PushNotificationSetup } from '@/components/push-notification-setup'

// Define the structure for dashboard items, including icons
const items = [
  {
    title: 'Membros',
    description: 'Veja todos os integrantes do grupo de louvor.',
    href: '/home/membros',
    icon: Users,
    color: 'from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200',
  },
  {
    title: 'Músicas',
    description: 'Explore o repertório completo de músicas.',
    href: '/home/musicas',
    icon: Music,
    color: 'from-green-50 to-green-100 hover:from-green-100 hover:to-green-200',
  },
  {
    title: 'Escalas',
    description: 'Acompanhe as próximas escalas e seu histórico.',
    href: '/home/escalas',
    icon: Calendar,
    color: 'from-yellow-50 to-yellow-100 hover:from-yellow-100 hover:to-yellow-200',
  },
  // Example: Add a link to profile if needed
  // {
  //   title: 'Meu Perfil',
  //   description: 'Gerencie suas informações pessoais.',
  //   href: '/home/perfil',
  //   icon: UserCircle,
  //   color: 'from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200',
  // },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2, // Add a small delay for the container itself
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
}

export default function HomeDashboardImproved() {
  // Placeholder for user name - replace with actual user data fetching if available
  const userName = "Membro"; 

  return (
    <motion.main
      className="p-4 md:p-6 max-w-4xl mx-auto space-y-8" // Increased max-width and spacing
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
        {/* Welcome Section */}
        <motion.div 
          className="bg-gradient-to-r from-green-600 to-teal-700 text-white p-6 rounded-lg shadow-md" 
          variants={itemVariants}
        >
          <div className="flex items-center space-x-3">
            <Home size={32} />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Bem-vindo(a), {userName}!</h1>
              <p className="text-sm md:text-base text-green-100 mt-1">
                Este é o seu painel do Grupo de Louvor da IPI Jac. Explore as seções abaixo.
              </p>
            </div>
          </div>
        </motion.div>
  
        {/* Dashboard Cards Grid */}
        <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-4" variants={itemVariants}>
          {items.map((item) => (
            <Link key={item.title} href={item.href}>
              <Card className={`h-full transition-colors duration-300 bg-gradient-to-br ${item.color}`}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <item.icon className="w-8 h-8" />
                    <div>
                      <h2 className="font-semibold text-xl">{item.title}</h2>
                      <p className="text-gray-600 mt-1">{item.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </motion.div>

        {/* Push Notification Setup */}
        <motion.div variants={itemVariants}>
          <PushNotificationSetup />
        </motion.div>
      </motion.main>

 
      )
    } 