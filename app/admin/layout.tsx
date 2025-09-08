// app/admin/layout.tsx
import '../../app/globals.css'
import { Inter } from 'next/font/google'
import ClientNavBar from './client-components'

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
    <div className={`min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 ${inter.className}`}>
      {/* Header com melhor responsividade */}
      <header className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto">
          {/* Logo e título principal - melhor layout mobile */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
            <div className="flex items-center space-x-2 min-w-0 flex-1">
              <div className="flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-8 sm:w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18V5l12-2v13"></path>
                  <circle cx="6" cy="18" r="3"></circle>
                  <circle cx="18" cy="16" r="3"></circle>
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight truncate">
                  IPI Jac Louvor
                </h1>
                <div className="text-xs sm:text-sm text-blue-100 sm:hidden">
                  Administração
                </div>
              </div>
            </div>
            
            {/* Badge de admin - responsivo */}
            <div className="flex-shrink-0 ml-4">
              <div className="hidden sm:block text-xs sm:text-sm bg-blue-600 bg-opacity-80 backdrop-blur-sm px-2 sm:px-3 py-1 rounded-full font-medium border border-blue-400 border-opacity-30">
                ADMINISTRADOR
              </div>
              <div className="sm:hidden text-xs bg-blue-600 bg-opacity-80 backdrop-blur-sm px-2 py-1 rounded-full font-medium border border-blue-400 border-opacity-30">
                ADMIN
              </div>
            </div>
          </div>
          
          {/* Navegação principal */}
          <div className="border-t border-blue-600 border-opacity-30">
            <ClientNavBar />
          </div>
        </div>
      </header>
      
      {/* Main content com melhor espaçamento */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </div>
      </main>
      
      {/* Footer melhorado */}
      <footer className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white shadow-lg mt-8 sm:mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="text-center">
            {/* Versículo bíblico */}
            <div className="mb-4">
              <p className="italic text-sm sm:text-base text-blue-100 leading-relaxed max-w-3xl mx-auto">
                &ldquo;Cantarei ao Senhor enquanto viver, louvarei meu Deus até meu último suspiro.&rdquo;
              </p>
              <p className="text-xs sm:text-sm text-blue-300 mt-2 font-medium">
                Salmos 104:33
              </p>
            </div>
            
            {/* Copyright e links */}
            <div className="pt-4 border-t border-blue-600 border-opacity-30">
              <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4 text-xs sm:text-sm text-blue-200">
                <span>&copy; {new Date().getFullYear()} IPI Jac Louvor</span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1">
                  <svg className="h-3 w-3 sm:h-4 sm:w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  Feito com amor para a obra de Deus
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
