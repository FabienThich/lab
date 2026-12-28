import { useState } from 'react'
import { Link } from 'react-router'
import { daysBetween, inDays, today } from '../lib/day'
import { dueToday, forgetMe, testPlan, waiting } from '../lib/progress'

/** Mistakes and Next test, at the top of the Practice tab: what each one is, and what is waiting today. */
export function PracticeTools() {
  const [forget, setForget] = useState(false)
  const [, redraw] = useState(0)
  const day = today()
  const due = dueToday().length
  const later = waiting().length
  const plan = testPlan()
  const left = plan ? daysBetween(day, plan.date) : -1
  const when = inDays(left)
  const tools: [to: string, name: string, text: string, now: string][] = [
    ['/mistakes', 'Mistakes', 'Questions like the ones you missed, back with new numbers.', due ? `${due} ready` : later ? `${later} later` : ''],
    ['/test', 'Next test', 'Pick the units and the day, and get a short set until then.',
      plan && left >= 0 ? `${when[0].toUpperCase()}${when.slice(1)}${plan.daysDone.includes(day) ? ' · ✓ today’s set' : ''}` : ''],
  ]
  return (
    <div className="mb-10">
      <nav aria-label="More ways to practice" className="grid gap-4 sm:grid-cols-2">
        {tools.map(([to, name, text, now]) => (
          <Link key={to} to={to} className="rounded-2xl border border-line bg-panel p-5 no-underline hover:border-accent">
            <span className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-lg font-semibold text-ink">{name}</span>
              {now && <span className="text-sm font-semibold text-accent">{now}</span>}
            </span>
            <span className="block text-sm text-muted">{text}</span>
          </Link>
        ))}
      </nav>
      <p className="mt-3 text-xs text-muted">
        Your progress stays on this device and is never sent anywhere.{' '}
        {forget ? (
          <>
            Erase your mistakes and test plan?{' '}
            <button onClick={() => { forgetMe(); setForget(false); redraw((n) => n + 1) }} className="cursor-pointer font-semibold text-bad underline">Yes, erase</button>{' '}
            <button onClick={() => setForget(false)} className="cursor-pointer underline">Cancel</button>
          </>
        ) : <button onClick={() => setForget(true)} className="cursor-pointer underline hover:text-ink">Erase my progress</button>}
      </p>
    </div>
  )
}
