export const metadata = {
  title: 'Painel Administrativo',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="min-h-screen bg-gray-50">
          <header className="bg-white shadow p-4 mb-6">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
              <h1 className="text-xl font-bold">Administração</h1>
              <nav className="flex gap-4">
                <a href="/admin">Dashboard</a>
                <a href="/admin/membros">Membros</a>
                <a href="/admin/musicas">Músicas</a>
                <a href="/admin/escalas">Escalas</a>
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