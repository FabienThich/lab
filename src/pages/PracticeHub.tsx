import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { PracticeTools } from '../components/PracticeTools'
import { SheetCodeBox } from '../components/SheetCodeBox'
import { PRACTICE_SETS } from '../practice/sets'

/** The Practice tab: every unlimited practice set, grouped by grade. */
export function PracticeHub() {
  const grades = [...new Set(PRACTICE_SETS.map((s) => s.grade))]
  return (
    <div>
      <header className="mt-2 mb-8">
        <h1 className="mb-2 text-3xl font-bold tracking-tight sm:text-4xl">Unlimited practice</h1>
        <p className="max-w-2xl text-lg text-muted">
          New numbers every time, set up like a test: answer what each question asks, then check the worked solution to see
          every step. Practice one unit at a time, or mix everything for exam review.
        </p>
        <div className="mt-4 max-w-2xl"><SheetCodeBox /></div>
      </header>
      <PracticeTools />
      {grades.map((g) => (
        <section key={g} className="mb-10">
          <h2 className="mb-1 text-2xl font-bold">{g}</h2>
          <p className="mb-4 text-sm text-muted">{[...new Set(PRACTICE_SETS.filter((s) => s.grade === g).map((s) => s.course))].join(' · ')}</p>
          {PRACTICE_SETS.filter((s) => s.grade === g && s.featured).map((s) => (
            <Link key={s.slug} to={`/practice/${s.slug}`} data-reveal className="group mb-4 block rounded-2xl border-2 border-accent/60 bg-accent/10 p-6 no-underline hover:border-accent hover:shadow-xl hover:shadow-black/40 [&.revealed]:hover:-translate-y-1">
              <span className="text-xs font-bold tracking-wider text-accent uppercase">{s.kinds.length} question types · all units</span>
              <h3 className="mt-1 mb-2 text-2xl font-bold text-ink">{s.title}</h3>
              <p className="max-w-2xl text-muted">{s.blurb}</p>
              <span className="mt-3 inline-block font-semibold text-accent group-hover:underline">Start the review →</span>
            </Link>
          ))}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRACTICE_SETS.filter((s) => s.grade === g && !s.featured).map((s, i) => (
              <Link key={s.slug} to={`/practice/${s.slug}`} data-reveal style={{ '--reveal-delay': `${(i % 3) * 0.08}s` } as CSSProperties} className="group flex flex-col rounded-2xl border border-line bg-panel p-5 no-underline hover:border-accent hover:shadow-xl hover:shadow-black/40 [&.revealed]:hover:-translate-y-1.5">
                <span className="text-xs font-bold tracking-wider text-accent uppercase">{s.kinds.length} question types</span>
                <h3 className="mt-1 mb-2 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="text-sm text-muted">{s.blurb}</p>
                <span className="mt-auto inline-block pt-3 text-sm font-semibold text-accent group-hover:underline">Practice this unit →</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
