import { useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS, SESSION_COLOR } from '../data/sessions.js'
import { getExercise } from '../data/exercises.js'
import ExerciseCard from '../components/ExerciseCard.jsx'
import StickyProgress from '../components/StickyProgress.jsx'
import StickyFooter from '../components/StickyFooter.jsx'
import { currentExerciseIndex, hasTickedSets, originalExerciseId } from '../lib/draft.js'
import useElapsed from '../hooks/useElapsed.js'

export default function Workout() {
  const { type } = useParams()
  const navigate = useNavigate()
  const { draft, startWorkout, updateDraftSet, swapDraftExercise, finishWorkout, discardDraft } =
    useWorkout()

  const active = draft && draft.type === type ? draft : null
  const elapsed = useElapsed(active?.startedAt)
  const cards = useRef([])
  const positioned = useRef(false)

  // Ensure a draft exists for this workout type, without overwriting logged sets.
  useEffect(() => {
    if (!SESSIONS[type]) {
      navigate('/', { replace: true })
    } else if (!active) {
      if (hasTickedSets(draft)) navigate(`/workout/${draft.type}`, { replace: true })
      else startWorkout(type)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type])

  // On opening, jump to the exercise in progress.
  useEffect(() => {
    if (!active || positioned.current) return
    positioned.current = true
    if (hasTickedSets(active)) cards.current[currentExerciseIndex(active)]?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [active])

  if (!active) return null

  const tpl = SESSIONS[type]
  const allSets = active.exercises.flatMap((e) => e.sets)
  const done = allSets.filter((s) => s.done).length
  const total = allSets.length

  const currentEntry = active.exercises[currentExerciseIndex(active)]
  const currentName = currentEntry ? getExercise(currentEntry.exerciseId).name : tpl.title

  const handleFinish = () => {
    finishWorkout()
    navigate('/progress', { replace: true })
  }

  const handleCancel = () => {
    if (hasTickedSets(active) && !window.confirm('Discard this workout? Ticked sets will be lost.')) return
    discardDraft()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-full pb-28">
      <StickyProgress done={done} total={total} title={tpl.title} color={SESSION_COLOR[type]} onCancel={handleCancel} onBack={() => navigate('/')} elapsed={elapsed} />

      <div className="px-4 pb-1 pt-3">
        <p className="text-xs text-ink-soft">{tpl.subtitle}</p>
      </div>

      <div className="space-y-3 px-4 pt-1">
        {active.exercises.map((entry, i) => (
          <div key={`${entry.exerciseId}-${i}`} ref={(el) => (cards.current[i] = el)} className="scroll-mt-24">
            <ExerciseCard
              entry={entry}
              originalId={originalExerciseId(active, i)}
              exIndex={i}
              onSetChange={updateDraftSet}
              onSwap={swapDraftExercise}
            />
          </div>
        ))}
      </div>

      <StickyFooter currentName={currentName} done={done} total={total} onSave={handleFinish} disabled={!hasTickedSets(active)} />
    </div>
  )
}
