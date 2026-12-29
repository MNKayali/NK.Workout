import { useNavigate } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS, SESSION_COLOR } from '../data/sessions.js'
import { recommendSessions, startOfWeek } from '../lib/recovery.js'
import useStartWorkout from '../hooks/useStartWorkout.js'
import Card from '../components/Card.jsx'
import ExerciseIllustration from '../components/ExerciseIllustration.jsx'

const GOAL = 3

const fmtDay = (d) =>
  new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

function lastDone(time) {
  if (!time) return 'not done yet'
  const midnight = (t) => new Date(t).setHours(0, 0, 0, 0)
  const days = Math.round((midnight(Date.now()) - midnight(time)) / 86400000)
  return days <= 0 ? 'done today' : days === 1 ? 'last done yesterday' : `last done ${days} days ago`
}

export default function Home() {
  const { sessions, draft } = useWorkout()
  const navigate = useNavigate()
  const begin = useStartWorkout()

  const weekStart = startOfWeek()
  const thisWeek = sessions.filter((s) => new Date(s.date) >= weekStart).length
  const recent = [...sessions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3)
  const trainedToday = recent[0] && new Date(recent[0].date).toDateString() === new Date().toDateString()
  const [top, ...others] = recommendSessions(sessions)

  return (
    <div className="px-4 pt-5">
      <header className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-ink-soft">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="text-[28px] font-extrabold leading-tight">Hi Nabil 👋</h1>
        </div>
        <button
          onClick={() => navigate('/profile')}
          aria-label="Profile and backup"
          className="mt-1 grid h-9 w-9 place-items-center rounded-full bg-surface text-ink-soft shadow-[var(--shadow-card)] active:scale-95 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
          </svg>
        </button>
      </header>

      <div className="mb-4 flex items-center gap-2">
        {Array.from({ length: GOAL }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < thisWeek ? 'bg-green' : 'bg-hairline'}`} />
        ))}
        <span className="ml-1 text-xs font-semibold text-ink-soft">
          {thisWeek}/{GOAL} this week
        </span>
      </div>

      {draft && SESSIONS[draft.type] && (
        <Card as="button" onClick={() => navigate(`/workout/${draft.type}`)} className="mb-4 flex w-full items-center gap-3 p-4 text-left active:scale-[0.99] transition">
          <span className="h-12 w-1.5 shrink-0 rounded-full" style={{ background: SESSION_COLOR[draft.type] }} />
          <div className="min-w-0 flex-1">
            <div className="text-base font-bold">Unfinished {SESSIONS[draft.type].title}</div>
            <div className="text-xs text-ink-soft">
              {fmtDay(draft.date)} · {draft.exercises.flatMap((e) => e.sets).filter((s) => s.done).length} sets done
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-blue px-4 py-2 text-sm font-bold text-white">Resume</span>
        </Card>
      )}

      <Card className="overflow-hidden">
        <ExerciseIllustration exerciseId={SESSIONS[top.type].exercises[0]} variant="banner" className="h-40 w-full" />
        <div className="p-4">
          <div className="text-xs font-bold uppercase tracking-wide" style={{ color: SESSION_COLOR[top.type] }}>
            {trainedToday ? 'Next up' : 'Today'}
          </div>
          <h2 className="text-2xl font-extrabold">{top.title}</h2>
          <p className="text-xs text-ink-soft">{SESSIONS[top.type].subtitle}</p>
          <p className="mb-3 text-xs text-ink-soft">
            Muscles {top.avgReady}% ready · {lastDone(top.last)}
          </p>
          <button onClick={() => begin(top.type)} className="w-full rounded-2xl py-3 text-sm font-bold text-white active:scale-[0.99] transition" style={{ background: SESSION_COLOR[top.type] }}>
            Start {top.title}
          </button>
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {others.map((s) => (
          <Card key={s.type} as="button" onClick={() => begin(s.type)} className="p-3 text-left active:scale-[0.98] transition">
            <span className="mb-2 block h-1.5 w-8 rounded-full" style={{ background: SESSION_COLOR[s.type] }} />
            <div className="text-sm font-bold">{s.title}</div>
            <div className="text-xs text-ink-soft">{s.avgReady}% ready</div>
          </Card>
        ))}
      </div>

      {recent.length > 0 && (
        <>
          <h2 className="mb-2.5 mt-6 text-lg font-bold">Recent</h2>
          <Card className="divide-y divide-hairline">
            {recent.map((s) => (
              <button key={s.id} onClick={() => navigate(`/session/${s.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: SESSION_COLOR[s.type] }} />
                <span className="flex-1 text-sm font-bold">{SESSIONS[s.type].title}</span>
                <span className="text-xs text-ink-soft">{fmtDay(s.date)}</span>
              </button>
            ))}
          </Card>
        </>
      )}
    </div>
  )
}
