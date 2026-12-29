// Export / import of training history as a JSON file.
import { SESSIONS } from '../data/sessions.js'

export function makeBackupFile(sessions, profile) {
  const body = JSON.stringify({ app: 'nk-gym', exportedAt: new Date().toISOString(), sessions, profile })
  const name = `nk-gym-backup-${new Date().toISOString().slice(0, 10)}.json`
  return new File([body], name, { type: 'application/json' })
}

const isSet = (s) => !!s && Number.isFinite(s.weight) && Number.isFinite(s.reps)

const isSession = (s) =>
  !!s &&
  typeof s.id === 'string' &&
  Object.hasOwn(SESSIONS, s.type) &&
  !Number.isNaN(Date.parse(s.date)) &&
  Array.isArray(s.exercises) &&
  s.exercises.every(
    (e) => typeof e?.exerciseId === 'string' && Array.isArray(e.sets) && e.sets.every(isSet),
  )

// Returns { sessions, profile }, or throws if the file is not a usable backup.
export function parseBackup(text) {
  const data = JSON.parse(text)
  if (data?.app !== 'nk-gym' || !Array.isArray(data.sessions) || !data.sessions.every(isSession)) {
    throw new Error('Not a backup file')
  }
  return { sessions: data.sessions, profile: data.profile || {} }
}
