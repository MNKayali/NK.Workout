import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS, SESSION_COLOR, SESSION_ORDER } from '../data/sessions.js'
import { getExercise } from '../data/exercises.js'
import { startOfWeek } from '../lib/recovery.js'
import {
  bestSet,
  currentStreak,
  exerciseHistory,
  fmtDuration,
  fmtSet,
  readyForMore,
  recentWins,
  totalDuration,
  totalVolume,
} from '../lib/progress.js'
import { estimateCalories } from '../lib/calories.js'
import Card from '../components/Card.jsx'
import AICoach from '../components/AICoach.jsx'
import Calendar from '../components/Calendar.jsx'
import ExerciseIllustration from '../components/ExerciseIllustration.jsx'

const fmtDay = (d) =>
  new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

// One compact exercise line that opens the exercise page.
function Line({ id, detail, value }) {
  const navigate = useNavigate()
  return (
    <button onClick={() => navigate(`/exercise/${id}`)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left">
      <ExerciseIllustration exerciseId={id} className="h-9 w-9 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{getExercise(id).name}</span>
        <span className="block text-xs text-ink-soft">{detail}</span>
      </span>
      <span className="shrink-0 text-xs font-bold text-green">{value}</span>
    </button>
  )
}

function Section({ title, open, onToggle, children }) {
  return (
    <Card className="mb-3 overflow-hidden">
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-bold">
        {title}
        <span className="text-ink-soft">{open ? '▾' : '›'}</span>
      </button>
      {open && <div className="border-t border-hairline">{children}</div>}
    </Card>
  )
}

export default function Progress() {
  const { sessions, profile } = useWorkout()
  const navigate = useNavigate()
  // Kept in the address so Back returns to the same open section.
  const [params, setParams] = useSearchParams()
  const openSection = params.get('open')
  const [shown, setShown] = useState(10)

  const section = (key) => ({
    open: openSection === key,
    onToggle: () => setParams(openSection === key ? {} : { open: key }, { replace: true }),
  })

  if (sessions.length === 0) {
    return (
      <div className="px-4 pt-5">
        <h1 className="mb-4 text-[28px] font-extrabold">Progress</h1>
        <Card className="p-6 text-center text-sm text-ink-soft">No sessions yet. Start one from Home.</Card>
      </div>
    )
  }

  const weekStart = startOfWeek()
  const lastWeekStart = new Date(weekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const thisWeek = sessions.filter((s) => new Date(s.date) >= weekStart).length
  const lastWeek = sessions.filter((s) => new Date(s.date) >= lastWeekStart && new Date(s.date) < weekStart).length
  const streak = currentStreak(sessions)
  const wins = recentWins(sessions)
  const ready = readyForMore(sessions)
  const ordered = [...sessions].sort((a, b) => new Date(b.date) - new Date(a.date))
  const trackedIds = [...new Set(ordered.flatMap((s) => s.exercises.map((e) => e.exerciseId)))].filter(getExercise)
  const calories = sessions.reduce((sum, s) => sum + (estimateCalories(s, profile) || 0), 0)
  const totals = [
    ['Sessions', sessions.length],
    ['Time trained', fmtDuration(totalDuration(sessions))],
    ['Weight lifted', `${(totalVolume(sessions) / 1000).toFixed(1)} tonnes`],
    ['Calories (estimate)', profile?.weightKg ? `~${calories.toLocaleString('en-GB')} kcal` : 'Add your weight in Profile'],
  ]

  const headline = wins.length
    ? `${wins.length} ${wins.length === 1 ? 'lift' : 'lifts'} up in the last 30 days`
    : thisWeek
      ? `${thisWeek} ${thisWeek === 1 ? 'session' : 'sessions'} in the bag this week`
      : 'Time for the first session of the week'

  return (
    <div className="px-4 pb-8 pt-5">
      <h1 className="mb-4 text-[28px] font-extrabold">Progress</h1>

      <Card className="mb-3 p-4">
        <p className="text-xl font-extrabold leading-snug">{headline}</p>
        <p className="mt-1 text-xs text-ink-soft">
          This week {thisWeek}/3 · last week {lastWeek} · {streak}-week streak
        </p>
      </Card>

      {wins.length > 0 && (
        <Card className="mb-3 py-1">
          <h2 className="px-4 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-ink-soft">Top wins</h2>
          {wins.slice(0, 3).map((w) => (
            <Line key={w.id} id={w.id} detail={`${w.from} → ${w.to} ${w.unit}`} value={`+${Number((w.to - w.from).toFixed(1))} ${w.unit}`} />
          ))}
        </Card>
      )}

      {ready.length > 0 && (
        <Card className="mb-3 py-1">
          <h2 className="px-4 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-ink-soft">Ready for more weight</h2>
          {ready.slice(0, 3).map((r) => (
            <Line key={r.id} id={r.id} detail="You hit all your reps" value={`Try ${r.nextWeight} kg`} />
          ))}
        </Card>
      )}

      <AICoach />

      <Section title={`All exercises (${trackedIds.length})`} {...section('exercises')}>
        {SESSION_ORDER.map((type) => {
          const ids = trackedIds.filter((id) => ordered.find((s) => s.exercises.some((e) => e.exerciseId === id))?.type === type)
          if (!ids.length) return null
          return (
            <div key={type}>
              <h3 className="px-4 pt-3 text-xs font-bold uppercase" style={{ color: SESSION_COLOR[type] }}>
                {SESSIONS[type].title}
              </h3>
              {ids.map((id) => {
                const best = bestSet(exerciseHistory(sessions, id))
                return <Line key={id} id={id} detail={best ? `Best ${fmtSet(best, getExercise(id))}` : 'No completed sets'} value="›" />
              })}
            </div>
          )
        })}
      </Section>

      <Section title="Calendar" {...section('calendar')}>
        <div className="p-4">
          <Calendar sessions={sessions} onSelectDay={(list) => navigate(`/session/${list[0].id}`)} />
        </div>
      </Section>

      <Section title={`History (${sessions.length})`} {...section('history')}>
        {ordered.slice(0, shown).map((s) => (
          <button key={s.id} onClick={() => navigate(`/session/${s.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: SESSION_COLOR[s.type] }} />
            <span className="flex-1 text-sm font-bold">{SESSIONS[s.type].title}</span>
            <span className="text-xs text-ink-soft">
              {fmtDay(s.date)}
              {s.durationSec ? ` · ${fmtDuration(s.durationSec)}` : ''}
            </span>
          </button>
        ))}
        {shown < ordered.length && (
          <button onClick={() => setShown(shown + 20)} className="w-full py-3 text-xs font-bold text-blue">
            Show more
          </button>
        )}
      </Section>

      <Section title="All-time totals" {...section('totals')}>
        {totals.map(([label, value]) => (
          <div key={label} className="flex justify-between px-4 py-3 text-sm">
            <span className="text-ink-soft">{label}</span>
            <span className="font-bold">{value}</span>
          </div>
        ))}
      </Section>
    </div>
  )
}
