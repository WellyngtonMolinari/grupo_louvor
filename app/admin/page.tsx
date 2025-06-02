// app/admin/page.tsx

'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'

const items = [
  {
    title: '👤 Membros',
    description: 'Gerencie os membros do grupo',
    href: '/admin/membros',
    color: 'bg-blue-100',
  },
  {
    title: '🎵 Músicas',
    description: 'Adicione ou edite músicas',
    href: '/admin/musicas',
    color: 'bg-green-100',
  },
  {
    title: '📆 Escalas',
    description: 'Crie e organize escalas',
    href: '/admin/escalas',
    color: 'bg-yellow-100',
  },
]

export default function AdminDashboard() {
  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Painel de Administração</h1>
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
