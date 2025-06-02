// app/layout.tsx
import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import './globals.css'


const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Grupo de Louvor',
  description: 'Painel do Grupo de Louvor',
}

export default function RootLayout({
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
              <h1 className="text-xl font-bold">Grupo Louvor</h1>
              <nav className="flex gap-4">
                <Link href="/admin" className="text-blue-600 hover:underline">Dashboard</Link>
                <Link href="/admin/membros" className="text-blue-600 hover:underline">Membros</Link>
                <Link href="/admin/musicas" className="text-blue-600 hover:underline">Músicas</Link>
                <Link href="/admin/escalas" className="text-blue-600 hover:underline">Escalas</Link>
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
