// app/home/layout.tsx
import { Inter } from 'next/font/google'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`min-h-screen bg-gray-50 ${inter.className}`}>
      <header className="bg-white shadow p-4 mb-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Grupo Louvor</h1>
          <nav className="flex gap-4">
            <Link href="/home" className="text-blue-600 hover:underline">Resumo</Link>
            <Link href="/home/musicas" className="text-blue-600 hover:underline">Músicas</Link>
            <Link href="/home/membros" className="text-blue-600 hover:underline">Membros</Link>
            <Link href="/home/escalas" className="text-blue-600 hover:underline">Escalas</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4">
        {children}
      </main>
    </div>
  )
}
