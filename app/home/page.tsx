'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { motion } from 'framer-motion'

const items = [
  {
    title: '👤 Membros',
    description: 'Veja todos os integrantes do grupo de louvor',
    href: '/home/membros',
    color: 'bg-blue-100',
  },
  {
    title: '🎵 Músicas',
    description: 'Visualize todas as músicas disponíveis',
    href: '/home/musicas',
    color: 'bg-green-100',
  },
  {
    title: '📆 Escalas',
    description: 'Acompanhe as escalas de cada domingo',
    href: '/home/escalas',
    color: 'bg-yellow-100',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120 } },
}

export default function HomeDashboard() {
  return (
    <motion.main
      className="p-6 max-w-3xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.h1
        className="text-2xl font-bold mb-6"
        variants={cardVariants}
      >
        Página Inicial
      </motion.h1>
      <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <motion.div
            key={item.href}
            variants={cardVariants}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link href={item.href}>
              <Card className={`cursor-pointer hover:shadow-lg transition ${item.color}`}>
                <CardContent className="p-6 space-y-2">
                  <h2 className="text-xl font-semibold">{item.title}</h2>
                  <p className="text-sm text-gray-700">{item.description}</p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </motion.main>
  )
}
