'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Definindo os tipos de ícones permitidos
type IconName = 'home' | 'users' | 'music' | 'calendar';

// Definindo o tipo para os itens de navegação
type NavItem = {
  href: string;
  label: string;
  icon: IconName; // Garantindo que icon seja do tipo IconName
};

// Componente de navegação que usa o hook usePathname (deve ser client component)
export default function ClientNavBar() {
  const pathname = usePathname();
  
  // Definindo o array com tipagem explícita
  const navItems: NavItem[] = [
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

// Componente simples para ícones com tipagem adequada
function Icon({ name, className = "" }: { name: IconName; className?: string }) {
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