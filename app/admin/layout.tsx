// app/admin/layout.tsx
import '../../app/globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Administração - Grupo de Louvor',
  description: 'Painel de administração para gerenciamento do Grupo de Louvor',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={`min-h-screen bg-gray-100 ${inter.className}`}>
      <header className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto">
          {/* Logo e título principal */}
          <div className="py-4 px-6 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
              <h1 className="text-2xl font-bold tracking-tight">IPI Jac Louvor</h1>
            </div>
            <div className="text-sm bg-blue-600 px-3 py-1 rounded-full font-medium">
              ADMINISTRADOR
            </div>
          </div>
          
          {/* Navegação principal */}
          <ClientNavBar />
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          {children}
        </div>
      </main>
      
      <footer className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-md py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm">
          <p className="italic mb-2">&ldquo;Cantarei ao Senhor enquanto viver, louvarei meu Deus até meu último suspiro.&rdquo; Salmos 104:33</p>
          &copy; {new Date().getFullYear()} IPI Jac Louvor 


        </div>
      </footer>
    </div>
  )
}

// Importamos o componente de navegação do cliente de um arquivo separado
import ClientNavBar from './client-components'