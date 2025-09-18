// app/home/layout.tsx
import '../../app/globals.css'
import { Inter } from 'next/font/google'
import HomeClientNavBar from './client-components'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'IPI Jac - Grupo de Louvor',
  description: 'Painel do Grupo de Louvor da IPI Jac',
}

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // MUDANÇA 1: Adicione 'flex flex-col' para ativar o layout flexbox vertical
    <div className={`min-h-screen flex flex-col bg-gray-100 ${inter.className}`}>
      <header className="bg-gradient-to-r from-green-600 to-teal-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto">
          <div className="py-4 px-6 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
              <h1 className="text-2xl font-bold tracking-tight">IPI Jac Louvor</h1>
            </div>
          </div>
          <HomeClientNavBar />
        </div>
      </header>

      {/* MUDANÇA 2: Adicione 'flex-1' para que esta seção cresça e ocupe o espaço vazio */}
      <main className="flex-1 px-4 py-8">
        {children}
      </main>

      {/* MUDANÇA 3: Remova 'mt-auto', pois não é mais necessário com flexbox */}
      <footer className="bg-gradient-to-r from-green-600 to-teal-700 text-white shadow-md py-4">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm">
          <p className="italic mb-2">&ldquo;Cantarei ao Senhor enquanto viver, louvarei meu Deus até meu último suspiro.&rdquo; Salmos 104:33</p>
          &copy; {new Date().getFullYear()}. IPI Jac Louvor
        </div>
      </footer>
    </div>
  )
}