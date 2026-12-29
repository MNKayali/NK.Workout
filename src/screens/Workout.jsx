import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS, SESSION_COLOR } from '../data/sessions.js'
import { getExercise } from '../data/exercises.js'
import ExerciseCard from '../components/ExerciseCard.jsx'
import StickyProgress from '../components/StickyProgress.jsx'
import StickyFooter from '../components/StickyFooter.jsx'
import { currentExerciseIndex, hasTickedSets, originalExerciseId } from '../lib/draft.js'
import RestTimer from '../components/RestTimer.jsx'
import ExerciseRow from '../components/ExerciseRow.jsx'
import useElapsed from '../hooks/useElapsed.js'

export default function Workout() {
  const { type } = useParams()
  const navigate = useNavigate()
  const { draft, startWorkout, updateDraftSet, swapDraftExercise, finishWorkout, discardDraft } =
    useWorkout()

  const active = draft && draft.type === type ? draft : null
  const elapsed = useElapsed(active?.startedAt)
  const cards = useRef([])
  // Only one exercise is open at a time.
  const [openIndex, setOpenIndex] = useState(() => (active ? currentExerciseIndex(active) : 0))
  const [restUntil, setRestUntil] = useState(null)
  const scrollPending = useRef(!!active && hasTickedSets(active))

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

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Bring the open exercise into view after it has been chosen.
  useEffect(() => {
    if (!scrollPending.current) return
    scrollPending.current = false
    cards.current[openIndex]?.scrollIntoView()
  }, [openIndex])

  if (!active) return null

  const tpl = SESSIONS[type]
  const allSets = active.exercises.flatMap((e) => e.sets)
  const done = allSets.filter((s) => s.done).length
  const total = allSets.length

  const currentEntry = active.exercises[currentExerciseIndex(active)]
  const currentName = currentEntry ? getExercise(currentEntry.exerciseId).name : tpl.title

  const handleFinish = () => {
    const id = finishWorkout()
    navigate(`/summary/${id}`, { replace: true })
  }

  const open = (i) => {
    scrollPending.current = true
    setOpenIndex(i)
  }

  // Ticking a set starts the rest timer; finishing an exercise opens the next one.
  const handleSetChange = (exIndex, setIndex, patch) => {
    updateDraftSet(exIndex, setIndex, patch)
    if (!patch.done) return
    const exercises = active.exercises.map((e, i) =>
      i !== exIndex ? e : { ...e, sets: e.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) },
    )
    const allDone = exercises.every((e) => e.sets.every((s) => s.done))
    if (!allDone && !getExercise(exercises[exIndex].exerciseId).cardio) setRestUntil(Date.now() + 90000)
    if (!allDone && exercises[exIndex].sets.every((s) => s.done)) {
      const after = exercises.findIndex((e, i) => i > exIndex && e.sets.some((s) => !s.done))
      open(after >= 0 ? after : exercises.findIndex((e) => e.sets.some((s) => !s.done)))
    }
  }

  const handleCancel = () => {
    if (hasTickedSets(active) && !window.confirm('Discard this workout? Ticked sets will be lost.')) return
    discardDraft()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-full pb-44">
      <StickyProgress done={done} total={total} title={tpl.title} color={SESSION_COLOR[type]} onCancel={handleCancel} onBack={() => navigate('/')} elapsed={elapsed} />

      <div className="px-4 pb-1 pt-3">
        <p className="text-xs text-ink-soft">{tpl.subtitle}</p>
      </div>

      <div className="space-y-3 px-4 pt-1">
        {active.exercises.map((entry, i) => (
          <div key={`${entry.exerciseId}-${i}`} ref={(el) => (cards.current[i] = el)} className="scroll-mt-24">
            {i === openIndex ? (
              <ExerciseCard
                entry={entry}
                originalId={originalExerciseId(active, i)}
                exIndex={i}
                onSetChange={handleSetChange}
                onSwap={swapDraftExercise}
              />
            ) : (
              <ExerciseRow entry={entry} onOpen={() => open(i)} />
            )}
          </div>
        ))}
      </div>

      {restUntil && <RestTimer until={restUntil} onChange={setRestUntil} />}

      <StickyFooter currentName={currentName} done={done} total={total} onSave={handleFinish} disabled={!hasTickedSets(active)} />
    </div>
  )
}
