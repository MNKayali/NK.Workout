import Card from './Card.jsx'
import ExerciseIllustration from './ExerciseIllustration.jsx'
import { getExercise } from '../data/exercises.js'

// A closed exercise on the Workout screen.
export default function ExerciseRow({ entry, onOpen }) {
  const ex = getExercise(entry.exerciseId)
  if (!ex) return null
  const done = entry.sets.filter((s) => s.done).length
  const complete = done === entry.sets.length

  return (
    <Card as="button" onClick={onOpen} className={`flex w-full items-center gap-3 p-3 text-left ${complete ? 'opacity-60' : ''}`}>
      <ExerciseIllustration exerciseId={entry.exerciseId} className="h-12 w-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold">{ex.name}</div>
        <div className="truncate text-xs text-ink-soft">{ex.machine}</div>
      </div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${complete ? 'bg-green text-white' : 'bg-canvas text-ink-soft'}`}>
        {complete ? '✓' : `${done}/${entry.sets.length}`}
      </span>
    </Card>
  )
}
