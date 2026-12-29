import { useNavigate } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { getExercise } from '../data/exercises.js'
import { recoverySnapshot, startOfWeek } from '../lib/recovery.js'
import Card from '../components/Card.jsx'
import BodyDiagram from '../components/BodyDiagram.jsx'
import RecoveryGrid from '../components/RecoveryGrid.jsx'

export default function Muscles() {
  const { sessions } = useWorkout()
  const navigate = useNavigate()

  const weekStart = startOfWeek()
  const trainedRegions = new Set()
  sessions
    .filter((s) => new Date(s.date) >= weekStart)
    .forEach((s) =>
      s.exercises.forEach((e) => {
        const ex = getExercise(e.exerciseId)
        if (ex?.cardio) return // cardio finishers don't count as resistance work
        ex?.regions.forEach((r) => trainedRegions.add(r))
      }),
    )

  const snapshot = recoverySnapshot(sessions)

  return (
    <div className="px-4 pt-5">
      <h1 className="mb-4 text-[28px] font-extrabold">Muscles</h1>

      <Card className="mb-5 p-4">
        <h2 className="mb-1 text-sm font-bold">This week's training</h2>
        <p className="mb-2 text-xs text-ink-soft">Highlighted muscles worked since Monday</p>
        <BodyDiagram regions={trainedRegions} accent="blue" showBack className="mx-auto h-56 w-auto" />
      </Card>

      <h2 className="mb-2.5 text-lg font-bold">Recovery</h2>
      <p className="-mt-1.5 mb-2.5 text-xs text-ink-soft">Tap a muscle to see its exercises.</p>
      <RecoveryGrid snapshot={snapshot} onSelect={(id) => navigate(`/equipment?group=${id}`)} />
    </div>
  )
}
