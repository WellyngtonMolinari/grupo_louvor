'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'

const items = [
  {
    title: '👥 Membros',
    description: 'Veja quem participa do grupo de louvor',
    href: '/home/membros',
    color: 'bg-blue-100',
  },
  {
    title: '🎶 Músicas',
    description: 'Consulte a lista de músicas com tom e letra',
    href: '/home/musicas',
    color: 'bg-green-100',
  },
  {
    title: '📅 Escalas',
    description: 'Veja quem está escalado em cada culto',
    href: '/home/escalas',
    color: 'bg-yellow-100',
  },
]

export default function HomeDashboard() {
  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Bem-vindo ao Painel do IPIJac Louvor</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className={`cursor-pointer hover:shadow-lg transition ${item.color}`}>
              <CardContent className="p-6 space-y-2">
                <h2 className="text-xl font-semibold">{item.title}</h2>
                <p className="text-sm text-gray-700">{item.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  )
}
