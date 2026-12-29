import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { getExercise } from '../data/exercises.js'
import { bestSet, exerciseHistory, fmtSet, suggestNextWeight } from '../lib/progress.js'
import Card from '../components/Card.jsx'
import ExerciseIllustration from '../components/ExerciseIllustration.jsx'
import StrengthChart from '../components/StrengthChart.jsx'

const fmtDay = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

// Instructions, record and history for one exercise.
export default function Exercise() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sessions } = useWorkout()
  const [metric, setMetric] = useState('weight')
  const ex = getExercise(id)

  const back = (
    <button onClick={() => navigate(-1)} className="mb-3 text-sm font-semibold text-blue">
      ‹ Back
    </button>
  )
  if (!ex) return <div className="px-4 pt-5">{back}<p>Exercise not found.</p></div>

  const history = exerciseHistory(sessions, id)
  const best = bestSet(history)
  const suggestion = suggestNextWeight(sessions, id)

  return (
    <div className="px-4 pb-8 pt-5">
      {back}
      <ExerciseIllustration exerciseId={id} variant="banner" className="mb-3 h-48 w-full rounded-2xl" />
      <h1 className="text-2xl font-extrabold leading-tight">{ex.name}</h1>
      <p className="mb-3 text-sm text-ink-soft">{ex.machine}</p>

      <Card className="mb-3 p-4">
        <p className="text-sm leading-snug">{ex.tip}</p>
        {ex.note && <p className="mt-2 text-xs font-semibold text-ink-soft">{ex.note.text}</p>}
      </Card>

      {best && !ex.cardio && (
        <Card className="mb-3 p-4">
          <div className="text-xs font-medium text-ink-soft">Your record</div>
          <div className="text-2xl font-extrabold text-green">{fmtSet(best, ex)}</div>
          {suggestion && <p className="mt-1 text-xs">{suggestion.text}</p>}
        </Card>
      )}

      {history.length === 0 ? (
        <Card className="p-4 text-center text-sm text-ink-soft">Not logged yet.</Card>
      ) : (
        <>
          <Card className="mb-3 p-4">
            {!ex.cardio && !ex.bodyweight && (
              <div className="mb-2 flex justify-end gap-1">
                {['weight', 'volume'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMetric(m)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${metric === m ? 'bg-blue text-white' : 'bg-canvas text-ink-soft'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
            <StrengthChart sessions={sessions} exerciseId={id} metric={metric} />
          </Card>
          <Card className="divide-y divide-hairline">
            {history
              .slice(-5)
              .reverse()
              .map((h) => (
                <button key={h.id} onClick={() => navigate(`/session/${h.id}`)} className="flex w-full gap-3 px-4 py-3 text-left text-xs">
                  <span className="w-12 shrink-0 font-bold">{fmtDay(h.date)}</span>
                  <span className="text-ink-soft">{h.sets.map((s) => fmtSet(s, ex)).join(', ')}</span>
                </button>
              ))}
          </Card>
        </>
      )}
    </div>
  )
}
