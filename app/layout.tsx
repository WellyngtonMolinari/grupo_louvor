// app/layout.tsx

import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import { headers } from 'next/headers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Grupo de Louvor',
  description: 'Painel do Grupo de Louvor',
}

function CommonHeader() {
  return (
    <header className="bg-white shadow p-4 mb-6">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">Grupo Louvor</h1>
        <nav className="flex gap-4">
          <Link href="/">Resumo</Link>
          <Link href="/musicas">Músicas</Link>
          <Link href="/membros">Membros</Link>
        </nav>
      </div>
    </header>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = headers().get('x-invoke-path') || ''

  const isAdmin = pathname.startsWith('/admin')

  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {/* Só mostra a header comum se NÃO estiver em /admin */}
          {!isAdmin && <CommonHeader />}
          <main className="max-w-5xl mx-auto px-4">{children}</main>
        </div>
      </body>
    </html>
  )
}