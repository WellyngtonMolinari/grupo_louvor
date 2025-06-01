// app/page.tsx
import ScheduleCard from '@/components/ScheduleCard'
import { getSchedules, getMusics, getMembers } from '@/lib/queries'

export default async function HomePage() {
  const [schedules, musics, members] = await Promise.all([
    getSchedules(),
    getMusics(),
    getMembers(),
  ])

  // Indexar músicas por ID
  const musicMap = Object.fromEntries(musics.map((m) => [m.$id, m]))

  // Indexar membros por ID
  const memberMap = Object.fromEntries(members.map((m) => [m.$id, m.name]))

  return (
    <main className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center">
        🎶 Escalas de Louvor
      </h1>

      {schedules.map((schedule) => {
        const sessions = ['manha', 'noite'].map((period) => {
          const musicIds = schedule[`${period}_songs`] || []
          const musicList = musicIds.map((id: string) => {
            const music = musicMap[id]
            return music
              ? {
                  title: music.title,
                  key: music.key,
                  link: music.link,
                }
              : null
          }).filter(Boolean)

          const memberRoles: Record<string, string[]> = {}
          const roles = [
            'vocal',
            'bateria',
            'guitarra',
            'teclado',
            'violao',
            'contrabaixo',
            'ministrador',
            'devocionador',
            'tecnico_som',
          ]
          roles.forEach((role) => {
            const ids = schedule[`${period}_${role}`] || []
            memberRoles[role] = ids.map((id: string) => memberMap[id] || 'desconhecido')
          })

          return {
            period,
            songs: musicList,
            members: memberRoles,
          }
        })

        return (
          <ScheduleCard
            key={schedule.$id}
            date={schedule.date}
            sessions={sessions}
          />
        )
      })}
    </main>
  )
}
