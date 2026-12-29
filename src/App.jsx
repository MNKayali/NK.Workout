import { useEffect, useRef } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useWorkout } from './store/WorkoutContext.jsx'
import { isRecent } from './lib/draft.js'
import BottomNav from './components/BottomNav.jsx'
import Home from './screens/Home.jsx'
import Workout from './screens/Workout.jsx'
import Progress from './screens/Progress.jsx'
import Muscles from './screens/Muscles.jsx'
import Equipment from './screens/Equipment.jsx'
import SessionDetail from './screens/SessionDetail.jsx'
import Profile from './screens/Profile.jsx'
import Exercise from './screens/Exercise.jsx'
import Summary from './screens/Summary.jsx'

export default function App() {
  const { pathname } = useLocation()
  const hideNav = pathname.startsWith('/workout') || pathname.startsWith('/summary')
  const { draft } = useWorkout()
  const navigate = useNavigate()
  const launched = useRef(false)

  // If the phone closed the app mid-workout, reopen straight into it.
  useEffect(() => {
    if (launched.current) return
    launched.current = true
    if ((pathname === '/' || pathname === '/index.html') && isRecent(draft)) {
      navigate(`/workout/${draft.type}`)
    }
  }, [draft, pathname, navigate])

  return (
    <div className={`mx-auto min-h-full max-w-md bg-canvas${!hideNav ? ' pt-[env(safe-area-inset-top)]' : ''}`}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/workout/:type" element={<Workout />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/muscles" element={<Muscles />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/session/:id" element={<SessionDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/exercise/:id" element={<Exercise />} />
        <Route path="/summary/:id" element={<Summary />} />
        <Route path="*" element={<Home />} />
      </Routes>
      {!hideNav && <div className="h-[calc(5rem+env(safe-area-inset-bottom))]" aria-hidden />}
      {!hideNav && <BottomNav />}
    </div>
  )
}
