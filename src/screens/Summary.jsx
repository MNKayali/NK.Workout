import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS } from '../data/sessions.js'
import { getExercise } from '../data/exercises.js'
import { fmtDuration, fmtSet, newRecords, totalVolume } from '../lib/progress.js'
import Card from '../components/Card.jsx'

// Shown straight after finishing a workout.
export default function Summary() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sessions } = useWorkout()
  const session = sessions.find((s) => s.id === id)

  useEffect(() => {
    if (!session) navigate('/', { replace: true })
    else window.scrollTo(0, 0)
  }, [session, navigate])
  if (!session) return null

  const records = newRecords(sessions, session)
  const sets = session.exercises.flatMap((e) => e.sets).filter((s) => s.done).length
  const stats = [
    [fmtDuration(session.durationSec), 'Time'],
    [sets, 'Sets'],
    [`${totalVolume([session]).toLocaleString('en-GB')} kg`, 'Lifted'],
  ]

  return (
    <div className="px-4 pb-8 pt-10">
      <div className="mb-6 animate-pop text-center">
        <div className="text-5xl">{records.length ? '🏆' : '💪'}</div>
        <h1 className="mt-3 text-[28px] font-extrabold">{SESSIONS[session.type].title} done</h1>
        {records.length > 0 && (
          <p className="text-sm font-semibold text-green">
            {records.length} new {records.length === 1 ? 'record' : 'records'}
          </p>
        )}
      </div>

      <Card className="mb-4 flex divide-x divide-hairline">
        {stats.map(([value, label]) => (
          <div key={label} className="flex-1 px-2 py-3 text-center">
            <div className="text-lg font-extrabold">{value}</div>
            <div className="text-[11px] font-medium text-ink-soft">{label}</div>
          </div>
        ))}
      </Card>

      {records.length > 0 && (
        <Card className="mb-4 divide-y divide-hairline">
          {records.map((r) => (
            <div key={r.id} className="px-4 py-3">
              <div className="text-sm font-bold">{getExercise(r.id).name}</div>
              <div className="text-xs text-ink-soft">
                {fmtSet(r.before, getExercise(r.id))} → <span className="font-bold text-green">{fmtSet(r.now, getExercise(r.id))}</span>
              </div>
            </div>
          ))}
        </Card>
      )}

      <button onClick={() => navigate('/', { replace: true })} className="w-full rounded-2xl bg-blue py-3 text-sm font-bold text-white">
        Done
      </button>
      <button onClick={() => navigate(`/session/${session.id}`)} className="mt-3 w-full text-sm font-semibold text-blue">
        Check or edit sets
      </button>
    </div>
  )
}
