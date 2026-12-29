import { useState } from 'react'
import { useWorkout } from '../store/WorkoutContext.jsx'
import { makeBackupFile, parseBackup } from '../lib/backup.js'
import Card from './Card.jsx'

export default function BackupCard() {
  const { sessions, profile, importBackup } = useWorkout()
  const [message, setMessage] = useState('')

  const save = async () => {
    const file = makeBackupFile(sessions, profile)
    // On phones the share sheet lets the file go to Files, Drive or email.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return
      } catch (e) {
        if (e.name === 'AbortError') return
      }
    }
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const restore = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    try {
      const backup = parseBackup(await file.text())
      const known = new Set(sessions.map((s) => s.id))
      const added = backup.sessions.filter((s) => !known.has(s.id)).length
      importBackup(backup)
      setMessage(`Restored: ${added} ${added === 1 ? 'session' : 'sessions'} added.`)
    } catch {
      setMessage('That file is not an NK Gym backup. Nothing was changed.')
    }
    input.value = ''
  }

  return (
    <Card className="mt-6 p-4">
      <h2 className="text-sm font-bold">Backup</h2>
      <p className="mb-3 mt-1 text-xs text-ink-soft">
        {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} on this device. Save a copy
        somewhere else from time to time.
      </p>
      <div className="flex gap-2">
        <button onClick={save} className="flex-1 rounded-2xl bg-blue py-2.5 text-sm font-bold text-white active:scale-[0.99]">
          Save backup
        </button>
        <label className="flex-1 cursor-pointer rounded-2xl bg-canvas py-2.5 text-center text-sm font-bold active:scale-[0.99]">
          Restore
          <input type="file" accept=".json,application/json" onChange={restore} className="sr-only" />
        </label>
      </div>
      {message && <p role="status" className="mt-3 text-xs font-medium">{message}</p>}
    </Card>
  )
}
