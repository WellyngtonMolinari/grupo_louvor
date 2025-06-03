// app/admin/layout.tsx
import '../../app/globals.css'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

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
              <h1 className="text-2xl font-bold tracking-tight">Grupo de Louvor</h1>
            </div>
            <div className="text-sm bg-blue-600 px-3 py-1 rounded-full font-medium">
              Painel Administrativo
            </div>
          </div>
          
          {/* Navegação principal */}
          <NavBar />
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          {children}
        </div>
      </main>
      
      <footer className="bg-gray-800 text-gray-300 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm">
          &copy; {new Date().getFullYear()} Grupo de Louvor - Painel Administrativo
        </div>
      </footer>
    </div>
  )
}

// Componente de navegação separado para usar o hook usePathname
function NavBar() {
  const pathname = usePathname();
  
  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: 'home' },
    { href: '/admin/membros', label: 'Membros', icon: 'users' },
    { href: '/admin/musicas', label: 'Músicas', icon: 'music' },
    { href: '/admin/escalas', label: 'Escalas', icon: 'calendar' },
  ];
  
  return (
    <nav className="flex border-t border-blue-600">
      <div className="max-w-7xl mx-auto px-4 w-full">
        <div className="flex overflow-x-auto py-2 space-x-1 md:space-x-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
                            (item.href !== '/admin' && pathname?.startsWith(item.href));
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors
                  ${isActive 
                    ? 'bg-white text-blue-700 shadow-sm' 
                    : 'text-blue-100 hover:bg-blue-600 hover:text-white'}
                `}
              >
                <Icon name={item.icon} className="mr-1.5 h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

// Componente simples para ícones
function Icon({ name, className = "" }) {
  const icons = {
    home: (
      <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    ),
    users: (
      <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
    ),
    music: (
      <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13"></path>
        <circle cx="6" cy="18" r="3"></circle>
        <circle cx="18" cy="16" r="3"></circle>
      </svg>
    ),
    calendar: (
      <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line>
        <line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
      </svg>
    ),
  };

  return icons[name] || null;
}