import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import {
  loadState,
  saveState,
  newId,
  buildWorkoutDraft,
  lastLogForExercise,
  finishedExercises,
  loadProfile,
  saveProfile,
} from '../lib/storage.js'
import { getExercise } from '../data/exercises.js'
import { originalExerciseId } from '../lib/draft.js'

const DRAFT_KEY = 'nk_gym_v3_draft'

const WorkoutContext = createContext(null)

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function makeExerciseEntry(state, exerciseId) {
  const ex = getExercise(exerciseId)
  const prior = lastLogForExercise(state, exerciseId)
  const weight = prior ? prior.weight : ex.defaultWeight
  const reps = prior ? prior.reps : ex.defaultReps
  return {
    exerciseId,
    machine: ex.machine,
    sets: Array.from({ length: ex.sets }, () => ({ weight, reps, done: false })),
  }
}

// Swap the exercise in one slot. The slot remembers its original exercise, and the sets
// of every exercise tried in it, so switching back restores what was already ticked.
function swapEntry(state, entry, index, newExerciseId) {
  if (newExerciseId === entry.exerciseId) return entry
  const originalId = originalExerciseId(state.draft, index)
  const { [newExerciseId]: saved, ...stash } = entry.stash || {}
  stash[entry.exerciseId] = entry.sets
  const next = makeExerciseEntry(state, newExerciseId)
  return { ...next, sets: saved || next.sets, originalId, stash }
}

function reducer(state, action) {
  switch (action.type) {
    case 'START_WORKOUT':
      return { ...state, draft: buildWorkoutDraft(state, action.workoutType) }

    case 'DISCARD_DRAFT':
      return { ...state, draft: null }

    case 'UPDATE_DRAFT_SET': {
      if (!state.draft) return state
      const exercises = state.draft.exercises.map((e, i) =>
        i !== action.exIndex
          ? e
          : {
              ...e,
              sets: e.sets.map((s, j) =>
                j !== action.setIndex ? s : { ...s, ...action.patch },
              ),
            },
      )
      return { ...state, draft: { ...state.draft, exercises, updatedAt: new Date().toISOString() } }
    }

    case 'SWAP_DRAFT_EXERCISE': {
      if (!state.draft) return state
      const exercises = state.draft.exercises.map((e, i) =>
        i !== action.exIndex ? e : swapEntry(state, e, i, action.newExerciseId),
      )
      return { ...state, draft: { ...state.draft, exercises, updatedAt: new Date().toISOString() } }
    }

    case 'FINISH_WORKOUT': {
      if (!state.draft) return state
      const exercises = finishedExercises(state.draft)
      if (!exercises.some((e) => e.sets.some((s) => s.done))) return state
      const { updatedAt, ...draft } = state.draft
      const startedAt = draft.startedAt || draft.date
      // A workout resumed hours later ends at the last set logged, not when it was saved.
      const idle = updatedAt && Date.now() - new Date(updatedAt) > 60 * 60 * 1000
      const endedAt = idle ? updatedAt : new Date().toISOString()
      const durationSec = Math.max(0, Math.round((new Date(endedAt) - new Date(startedAt)) / 1000))
      const session = { id: action.id, ...draft, exercises, endedAt, durationSec }
      return { ...state, sessions: [session, ...state.sessions], draft: null }
    }

    case 'IMPORT_BACKUP': {
      const known = new Set(state.sessions.map((s) => s.id))
      const added = action.backup.sessions.filter((s) => !known.has(s.id))
      return {
        ...state,
        sessions: [...state.sessions, ...added].sort((x, y) => new Date(y.date) - new Date(x.date)),
        profile: { ...action.backup.profile, ...state.profile },
      }
    }

    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.patch } }

    case 'DELETE_SESSION':
      return {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== action.id),
      }

    case 'UPDATE_SESSION_SET': {
      const sessions = state.sessions.map((s) =>
        s.id !== action.sessionId
          ? s
          : {
              ...s,
              exercises: s.exercises.map((e, i) =>
                i !== action.exIndex
                  ? e
                  : {
                      ...e,
                      sets: e.sets.map((set, j) =>
                        j !== action.setIndex ? set : { ...set, ...action.patch },
                      ),
                    },
              ),
            },
      )
      return { ...state, sessions }
    }

    case 'REMOVE_SESSION_EXERCISE': {
      const sessions = state.sessions
        .map((s) =>
          s.id !== action.sessionId
            ? s
            : { ...s, exercises: s.exercises.filter((_, i) => i !== action.exIndex) },
        )
        .filter((s) => s.exercises.length > 0)
      return { ...state, sessions }
    }

    default:
      return state
  }
}

function init() {
  const persisted = loadState()
  return { sessions: persisted.sessions, draft: loadDraft(), profile: loadProfile() }
}

export function WorkoutProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init)

  // Persist sessions and the in-progress draft separately.
  useEffect(() => {
    saveState({ sessions: state.sessions })
  }, [state.sessions])

  useEffect(() => {
    try {
      if (state.draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(state.draft))
      else localStorage.removeItem(DRAFT_KEY)
    } catch {
      /* ignore */
    }
  }, [state.draft])

  useEffect(() => {
    saveProfile(state.profile)
  }, [state.profile])

  const value = useMemo(
    () => ({
      sessions: state.sessions,
      draft: state.draft,
      profile: state.profile,
      setProfile: (patch) => dispatch({ type: 'SET_PROFILE', patch }),
      startWorkout: (workoutType) => dispatch({ type: 'START_WORKOUT', workoutType }),
      discardDraft: () => dispatch({ type: 'DISCARD_DRAFT' }),
      updateDraftSet: (exIndex, setIndex, patch) =>
        dispatch({ type: 'UPDATE_DRAFT_SET', exIndex, setIndex, patch }),
      swapDraftExercise: (exIndex, newExerciseId) =>
        dispatch({ type: 'SWAP_DRAFT_EXERCISE', exIndex, newExerciseId }),
      finishWorkout: () => {
        const id = newId()
        dispatch({ type: 'FINISH_WORKOUT', id })
        return id
      },
      importBackup: (backup) => dispatch({ type: 'IMPORT_BACKUP', backup }),
      deleteSession: (id) => dispatch({ type: 'DELETE_SESSION', id }),
      updateSessionSet: (sessionId, exIndex, setIndex, patch) =>
        dispatch({ type: 'UPDATE_SESSION_SET', sessionId, exIndex, setIndex, patch }),
      removeSessionExercise: (sessionId, exIndex) =>
        dispatch({ type: 'REMOVE_SESSION_EXERCISE', sessionId, exIndex }),
    }),
    [state.sessions, state.draft, state.profile],
  )

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext)
  if (!ctx) throw new Error('useWorkout must be used within WorkoutProvider')
  return ctx
}
