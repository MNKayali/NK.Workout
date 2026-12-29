import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS, SESSION_COLOR } from '../data/sessions.js'
import { getExercise } from '../data/exercises.js'
import { estimateCalories } from '../lib/calories.js'
import { fmtDuration } from '../lib/progress.js'
import Card from '../components/Card.jsx'
import ExerciseIllustration from '../components/ExerciseIllustration.jsx'
import EquipmentChip from '../components/EquipmentChip.jsx'
import SetRow from '../components/SetRow.jsx'

const accentFor = (ex) =>
  ex.groups[0] === 'legs' ? 'green' : ex.groups[0] === 'back' || ex.groups[0] === 'arms' ? 'orange' : 'blue'

export default function SessionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sessions, updateSessionSet, removeSessionExercise, deleteSession, profile } = useWorkout()
  const session = sessions.find((s) => s.id === id)

  // Redirect if the session is gone (e.g. deleted, or all exercises removed).
  useEffect(() => {
    if (!session) navigate('/progress', { replace: true })
  }, [session, navigate])
  if (!session) return null

  const tpl = SESSIONS[session.type]
  const calories = estimateCalories(session, profile)
  const handleDelete = () => {
    if (window.confirm('Delete this whole session?')) {
      deleteSession(session.id)
      navigate('/progress')
    }
  }

  return (
    <div className="px-4 pt-5 pb-8">
      <button onClick={() => navigate(-1)} className="mb-3 text-sm font-semibold text-blue">‹ Back</button>

      <header className="mb-4 flex items-center gap-3">
        <span className="h-10 w-1.5 rounded-full" style={{ background: SESSION_COLOR[session.type] }} />
        <div>
          <h1 className="text-2xl font-extrabold">{tpl.title}</h1>
          <p className="text-sm text-ink-soft">
            {new Date(session.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </header>

      {(session.durationSec || calories != null || !profile?.weightKg) && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {session.durationSec ? (
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold shadow-[var(--shadow-card)]">
              <span className="text-ink-soft">Duration </span>
              <span style={{ color: 'var(--color-blue)' }}>{fmtDuration(session.durationSec)}</span>
            </span>
          ) : null}
          {calories != null ? (
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold shadow-[var(--shadow-card)]">
              <span className="text-ink-soft">Calories </span>
              <span style={{ color: 'var(--color-green)' }}>~{calories} kcal</span>
            </span>
          ) : session.durationSec && !profile?.weightKg ? (
            <button
              onClick={() => navigate('/profile')}
              className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink-soft shadow-[var(--shadow-card)] active:scale-95 transition"
            >
              Add weight to see calories
            </button>
          ) : null}
        </div>
      )}

      <p className="mb-3 text-xs text-ink-soft">Edit weights or reps below — changes save automatically.</p>

      <div className="space-y-3">
        {session.exercises.map((entry, exIndex) => {
          const ex = getExercise(entry.exerciseId)
          if (!ex) return null
          return (
            <Card key={`${entry.exerciseId}-${exIndex}`} className="p-3.5">
              <div className="mb-2.5 flex items-center gap-3">
                <ExerciseIllustration exerciseId={entry.exerciseId} accent={accentFor(ex)} className="h-14 w-14 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold leading-tight">{ex.name}</div>
                  <div className="mt-1">
                    <EquipmentChip machine={ex.machine} accent={accentFor(ex)} />
                  </div>
                </div>
                <button
                  onClick={() => {
                    const last = session.exercises.length === 1 ? ' This also deletes the session.' : ''
                    if (window.confirm(`Remove ${ex.name} from this session?${last}`)) {
                      removeSessionExercise(session.id, exIndex)
                    }
                  }}
                  aria-label="remove exercise"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-canvas text-ink-soft active:scale-95"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-2">
                {entry.sets.map((set, j) => (
                  <SetRow
                    key={j}
                    index={j}
                    set={set}
                    exercise={ex}
                    onChange={(patch) => updateSessionSet(session.id, exIndex, j, patch)}
                  />
                ))}
              </div>
            </Card>
          )
        })}
      </div>

      <button
        onClick={handleDelete}
        className="mt-6 w-full rounded-2xl border border-orange/30 bg-orange/5 py-3 text-sm font-bold text-orange active:scale-[0.99] transition"
      >
        Delete session
      </button>
    </div>
  )
}
