import { useNavigate, useSearchParams } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { EXERCISES } from '../data/exercises.js'
import { GROUPS } from '../data/muscles.js'
import { bestSet, exerciseHistory, fmtSet } from '../lib/progress.js'
import Card from '../components/Card.jsx'
import ExerciseIllustration from '../components/ExerciseIllustration.jsx'

const TABS = [{ id: 'all', label: 'All' }, ...GROUPS, { id: 'cardio', label: 'Cardio' }]

const inGroup = (ex, group) =>
  group === 'all' || (group === 'cardio' ? !!ex.cardio : !ex.cardio && ex.groups[0] === group)

// The exercise library.
export default function Equipment() {
  const navigate = useNavigate()
  const { sessions } = useWorkout()
  const [params, setParams] = useSearchParams()
  const group = params.get('group') || 'all'
  const items = Object.values(EXERCISES).filter((e) => inGroup(e, group))

  return (
    <div className="px-4 pt-5">
      <h1 className="mb-4 text-[28px] font-extrabold">Exercises</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setParams(t.id === 'all' ? {} : { group: t.id }, { replace: true })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${group === t.id ? 'bg-blue text-white' : 'bg-surface text-ink-soft'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {items.map((e) => {
          const best = e.cardio ? null : bestSet(exerciseHistory(sessions, e.id))
          return (
            <Card key={e.id} as="button" onClick={() => navigate(`/exercise/${e.id}`)} className="flex w-full items-center gap-3 p-3 text-left active:scale-[0.99] transition">
              <ExerciseIllustration exerciseId={e.id} className="h-14 w-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{e.name}</div>
                <div className="truncate text-xs text-ink-soft">{e.machine}</div>
                {best && <div className="text-[11px] font-semibold text-green">Best {fmtSet(best, e)}</div>}
              </div>
              <span className="shrink-0 text-ink-soft/50">›</span>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
