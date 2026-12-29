# NK Gym Tracker

A clean, mobile-first workout tracker for Nabil's Push / Pull / Legs split at
Arden Club, Solihull. Built with React + Vite + Tailwind, persisting to
`localStorage` (no backend). Deployed on Netlify.

## Features

- **Home** — the recommended session for today (by muscle recovery), the other two, weekly
  goal and recent sessions.
- **Workout** — one exercise open at a time, per-set tick, weight stepper and rep chips, swap
  list, 90-second rest timer, and a summary with new records on finishing.
- **Progress** — headline, top wins, lifts ready for more weight, AI Coach, and tap-to-open
  exercises, calendar, history and totals.
- **Muscles** — this week's worked muscles and recovery; tap a muscle to see its exercises.
- **Exercises** — library with instructions, records, charts and history.
- **Session detail** — edit any weight/reps (auto-saves), remove exercises, delete sessions.

## Resume and backup

An unfinished workout reopens automatically (within 12 hours of the last change) and can
always be resumed from Home. Profile → Backup saves all history to a file and restores it;
restoring adds missing sessions and never deletes existing ones.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
```

## Deploy

Netlify builds from this repo (`npm run build` → `dist/`, see `netlify.toml`).
Push to `main` and Netlify auto-deploys to https://nkworkoutapp.netlify.app.

## Data

All data lives in the browser under the `localStorage` key `nk_gym_v3`. No accounts,
no server. The workout plan and exercise/swap definitions live in `src/data/`.
