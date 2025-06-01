// components/ScheduleCard.tsx
import { FC } from 'react'

type Props = {
  date: string
  sessions: {
    period: 'manha' | 'noite'
    members: Record<string, string[]>
    songs: {
      title: string
      key: string
      link?: string
    }[]
  }[]
}

const ScheduleCard: FC<Props> = ({ date, sessions }) => {
  const formatPeriod = (p: 'manha' | 'noite') =>
    p === 'manha' ? 'Escola Dominical (manhã)' : 'Culto (noite)'

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
    })

  return (
    <div className="bg-white shadow-md rounded-2xl p-4 mb-4">
      <h2 className="text-lg font-bold mb-2">
        {formatDate(date)}
      </h2>

      {sessions.map((session, idx) => (
        <div key={idx} className="mb-4">
          <h3 className="text-md font-semibold text-indigo-600 mb-1">
            {formatPeriod(session.period)}
          </h3>

          <div className="mb-2">
            <h4 className="font-medium">🎵 Músicas:</h4>
            <ul className="list-disc list-inside">
              {session.songs.map((song, i) => (
                <li key={i}>
                  {song.title} ({song.key}){' '}
                  {song.link && (
                    <a
                      href={song.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline ml-1"
                    >
                      ouvir
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-medium">👥 Escala:</h4>
            <ul className="ml-2">
              {Object.entries(session.members).map(([role, names]) => (
                <li key={role}>
                  <span className="capitalize font-semibold">{role}:</span>{' '}
                  {names.join(', ')}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ScheduleCard
