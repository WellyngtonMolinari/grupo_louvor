import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Painel Administrativo',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow p-4 mb-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Administração</h1>
          <nav className="flex gap-4 text-sm">
            <Link href="/admin" className="text-blue-600 hover:underline">Dashboard</Link>
            <Link href="/admin/membros" className="text-blue-600 hover:underline">Membros</Link>
            <Link href="/admin/musicas" className="text-blue-600 hover:underline">Músicas</Link>
            <Link href="/admin/escalas" className="text-blue-600 hover:underline">Escalas</Link>
            <Link href="/" className="text-gray-600 hover:underline">Sair do Admin</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4">
        {children}
      </main>
    </div>
  )
}