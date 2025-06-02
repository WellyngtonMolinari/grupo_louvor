// app/admin/layout.tsx

import '../../app/globals.css'
import { Inter } from 'next/font/google'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Administração - Grupo de Louvor',
  description: 'Painel de administração',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          <header className="bg-white shadow p-4 mb-6">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
              <h1 className="text-xl font-bold">Administração</h1>
              <nav className="flex gap-4">
                <Link href="/admin">Dashboard</Link>
                <Link href="/admin/membros">Membros</Link>
                <Link href="/admin/musicas">Músicas</Link>
                <Link href="/admin/escalas">Escalas</Link>
              </nav>
            </div>
          </header>
          <main className="max-w-5xl mx-auto px-4">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}