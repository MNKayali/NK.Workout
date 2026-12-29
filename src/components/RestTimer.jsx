import { useEffect, useState } from 'react'

// Countdown between sets. Based on the clock, so it stays right if the screen locks.
export default function RestTimer({ until, onChange }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [until])

  const left = Math.max(0, Math.ceil((until - now) / 1000))
  useEffect(() => {
    if (left === 0) navigator.vibrate?.([200, 100, 200])
  }, [left])

  return (
    <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+74px)] z-40 px-4">
      <div role="timer" className={`mx-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-2.5 text-white shadow-[var(--shadow-pop)] ${left ? 'bg-ink' : 'bg-green'}`}>
        <span className="flex-1 text-sm font-bold tabular-nums">
          {left ? `Rest ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Rest over. Next set!'}
        </span>
        {left > 0 && (
          <button onClick={() => onChange(until + 30000)} className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            +30s
          </button>
        )}
        <button onClick={() => onChange(null)} className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          {left ? 'Skip' : 'OK'}
        </button>
      </div>
    </div>
  )
}
