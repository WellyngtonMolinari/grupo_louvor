// app/layout.tsx
import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  icons: {
        icon: 'public/favicon.png', // Relative path to your icon in the public folder
        // For dynamic favicons based on color scheme:
        // icon: [
        //   { url: '/light-icon.png', media: '(prefers-color-scheme: light)' },
        //   { url: '/dark-icon.png', media: '(prefers-color-scheme: dark)' },
        // ],
      },
  title: 'Grupo de Louvor',
  description: 'Aplicação do Grupo de Louvor',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
