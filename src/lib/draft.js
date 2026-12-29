// Helpers for the unfinished workout ("draft").
import { SESSIONS } from '../data/sessions.js'

const RESUME_WINDOW_MS = 12 * 60 * 60 * 1000

export const hasTickedSets = (draft) =>
  !!draft?.exercises.some(
    (e) =>
      e.sets.some((s) => s.done) ||
      Object.values(e.stash || {}).some((sets) => sets.some((s) => s.done)),
  )

// Recent enough to reopen automatically when the app starts.
export const isRecent = (draft) =>
  !!draft &&
  !!SESSIONS[draft.type] &&
  Date.now() - new Date(draft.updatedAt || draft.startedAt) < RESUME_WINDOW_MS

// First exercise with a set still to do.
export function currentExerciseIndex(draft) {
  const i = draft.exercises.findIndex((e) => e.sets.some((s) => !s.done))
  return i >= 0 ? i : draft.exercises.length - 1
}

// The exercise a slot started with, before any swaps.
export const originalExerciseId = (draft, index) =>
  draft.exercises[index].originalId ||
  SESSIONS[draft.type]?.exercises[index] ||
  draft.exercises[index].exerciseId
