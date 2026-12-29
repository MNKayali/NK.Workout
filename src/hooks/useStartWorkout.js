import { useNavigate } from 'react-router-dom'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { SESSIONS } from '../data/sessions.js'
import { hasTickedSets } from '../lib/draft.js'

// Start a session, resuming rather than overwriting an unfinished one.
export default function useStartWorkout() {
  const { draft, startWorkout } = useWorkout()
  const navigate = useNavigate()

  return (type) => {
    if (draft?.type !== type) {
      if (
        hasTickedSets(draft) &&
        !window.confirm(
          `Your ${SESSIONS[draft.type].title} is unfinished. Discard it and start ${SESSIONS[type].title}?`,
        )
      )
        return
      startWorkout(type)
    }
    navigate(`/workout/${type}`)
  }
}
