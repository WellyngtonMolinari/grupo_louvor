
'use client'

import { useEffect, useState, useMemo } from 'react'
import { Query } from 'appwrite'
import { databases } from '@/lib/appwrite'
import { Card, CardContent } from '@/components/ui/card' // Assuming Card components
import { Input } from '@/components/ui/input' // Assuming Input component
import { Badge } from '@/components/ui/badge' // Assuming Badge component
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select' // Assuming Select components
import { motion, AnimatePresence } from 'framer-motion'
import { User, Search, Filter, Loader2, Users } from 'lucide-react' // Icons

const databaseId = '683a470f0024487be249'
const collectionId = '683a4a00001737acf313'

interface Membro {
  $id: string
  name: string
  roles: string[] // Array of role values (e.g., ['vocal', 'violao'])
  // Add optional avatar field if you have it in your database
  // avatarUrl?: string 
}

const roleOptions = [
  { label: 'Todas as Funções', value: 'all' }, // Add 'all' option
  { label: '🎤 Vocal', value: 'vocal' },
  { label: '🎸 Violão', value: 'violão' },
  { label: '🎸 Guitarra', value: 'guitarra' },
  { label: '🎸 Baixo', value: 'baixo' },
  { label: '🎹 Teclado', value: 'teclado' },
  { label: '🥁 Bateria', value: 'bateria' },
  { label: '🙌 Ministrador', value: 'ministrador' },
  { label: '🙏 Devocionador', value: 'devocionador' },
  { label: '🔊 Técnico de som', value: 'técnico' },
]

// Helper to get role label from value
const getRoleLabel = (value: string): string => {
  return roleOptions.find(opt => opt.value === value)?.label || value;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
}

export default function MembrosUsuarioPageImproved() {
  const [membros, setMembros] = useState<Membro[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState('all') // Default to 'all'
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const getMembros = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const res = await databases.listDocuments(databaseId, collectionId, [
          Query.orderAsc('name') // Keep ordering by name
        ])
        setMembros(res.documents as unknown as Membro[])
      } catch (err) {
        console.error("Erro ao buscar membros:", err)
        setError("Não foi possível carregar os membros. Tente novamente.")
      } finally {
        setIsLoading(false)
      }
    }
    getMembros()
  }, [])

  // Memoized filtered members list
  const filteredMembros = useMemo(() => {
    return membros.filter(membro => {
      const nameMatch = membro.name.toLowerCase().includes(searchTerm.toLowerCase())
      const roleMatch = selectedRole === 'all' || membro.roles.includes(selectedRole)
      return nameMatch && roleMatch
    })
  }, [membros, searchTerm, selectedRole])

  return (
    <motion.main 
      className="p-4 md:p-6 max-w-5xl mx-auto space-y-6" // Wider container
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center">
          <Users className="mr-3 h-7 w-7 text-blue-600" /> Membros do Louvor
        </h1>
        {/* Add a count display? */}
        {/* {!isLoading && <span className="text-sm text-gray-500">({filteredMembros.length} encontrados)</span>} */}
      </div>

      {/* Search and Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sticky top-0 bg-gray-100 py-3 z-10 rounded-md px-2 -mx-2 shadow-sm">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Buscar membro por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 w-full"
            aria-label="Buscar membro"
          />
        </div>

        {/* Role Filter Select */}
        <div className="relative">
           <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
           <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-full pl-9" aria-label="Filtrar por função">
              <SelectValue placeholder="Filtrar por função..." />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="ml-3 text-gray-600">Carregando membros...</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
         <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-center" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {/* Members List / Empty State */}
      {!isLoading && !error && (
        filteredMembros.length === 0 ? (
          <motion.div 
            className="text-center py-12 bg-white rounded-lg shadow-sm border border-dashed border-gray-300"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Users className="h-12 w-12 mx-auto text-gray-400" />
            <p className="mt-4 text-gray-600 font-medium">
              {membros.length > 0 ? 'Nenhum membro encontrado com os filtros atuais.' : 'Nenhum membro cadastrado ainda.'}
            </p>
            {membros.length > 0 && (
              <p className="text-sm text-gray-500 mt-1">Tente ajustar a busca ou o filtro de função.</p>
            )}
          </motion.div>
        ) : (
          <motion.ul 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5" 
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            <AnimatePresence>
              {filteredMembros.map((membro) => (
                <motion.li 
                  key={membro.$id} 
                  variants={itemVariants}
                  layout // Animate layout changes when filtering
                  exit="exit"
                >
                  <Card className="h-full overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 bg-white">
                    <CardContent className="p-4 flex flex-col h-full">
                      <div className="flex items-center mb-3">
                        {/* Avatar Placeholder */}
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center mr-4 flex-shrink-0">
                          {/* You can replace this with an img tag if you have avatarUrl */} 
                          {/* <img src={membro.avatarUrl} alt={membro.name} className="w-full h-full rounded-full object-cover" /> */}
                          <User className="h-6 w-6 text-gray-500" /> 
                        </div>
                        <h2 className="text-lg font-semibold text-gray-800 truncate" title={membro.name}>{membro.name}</h2>
                      </div>
                      
                      <div className="mt-auto pt-3 border-t border-gray-100">
                        <h3 className="text-xs font-medium text-gray-500 mb-2">Funções:</h3>
                        {membro.roles && membro.roles.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {membro.roles.map((roleValue) => (
                              <Badge key={roleValue} variant="secondary" className="text-xs px-2 py-0.5">
                                {getRoleLabel(roleValue)}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">Nenhuma função atribuída.</p>
                        )}
                      </div>
                      
                      {/* Future stats placeholder - kept from original */}
                      {/* <div className="mt-3 text-xs text-gray-400 italic">
                        Estatísticas em breve...
                      </div> */}
                    </CardContent>
                  </Card>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )
      )}
    </motion.main>
  )
}

