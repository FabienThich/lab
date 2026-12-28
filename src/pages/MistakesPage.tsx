import { useState } from 'react'
import { Link } from 'react-router'
import { PracticeSet } from '../components/Practice'
import { Button } from '../components/ui'
import { niceDay, today } from '../lib/day'
import { results, waiting } from '../lib/progress'
import { ALL_KINDS, kindById, newCode, unitOfKind } from '../practice/planner'

const MOST = 10

/** Question types the student missed, back a few days later with new numbers. */
export function MistakesPage() {
  const [run, setRun] = useState(0)
  return <Mistakes key={run} again={() => setRun(run + 1)} />
}

function Mistakes({ again }: { again: () => void }) {
  const [day] = useState(today)
  const [start] = useState(() => waiting().filter(([k]) => kindById(k))) // a type taken off the site is left out
  const ready = start.filter(([, r]) => r.due! <= day)
  const [codes, setCodes] = useState<string[]>([])
  const box = waiting(results()).filter(([k]) => kindById(k))
  const later = box.filter(([, r]) => r.due! > day)
  const open = (ids: string[]) => setCodes(ids.slice(0, MOST).map(newCode))

  return (
    <article>
      <header className="mb-5 sm:mt-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Mistakes</h1>
        <p className="mt-1 max-w-2xl text-lg text-muted">
          When you miss a question, one like it comes back 2 days later with new numbers. Get it right and it waits 5 days, then 14. After that, it’s learned.
        </p>
      </header>
      {codes.length > 0 ? (
        <PracticeSet
          slug="mine"
          kinds={ALL_KINDS}
          run={{
            codes,
            end: (
              <div className="anim-rise rounded-2xl border border-good/50 bg-good/10 p-5">
                <p className="mb-3 text-lg font-bold">That’s all of them for now.</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={again}>See what comes back next</Button>
                  <Link to="/practice" className="text-sm font-semibold text-accent underline">Back to Practice</Link>
                </div>
              </div>
            ),
          }}
        />
      ) : (
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-panel p-5">
            {ready.length > 0 ? (
              <>
                <p className="mb-3 text-lg font-bold">{ready.length} question type{ready.length === 1 ? ' is' : 's are'} ready to retry.</p>
                <Button onClick={() => open(ready.map(([k]) => k))}>{ready.length > MOST ? `Start with ${MOST}` : 'Start'} →</Button>
              </>
            ) : later.length > 0 ? (
              <>
                <p className="mb-3 text-lg font-bold">Nothing to retry today.</p>
                <Button variant="secondary" onClick={() => open(later.map(([k]) => k))}>Practice them early</Button>
                <p className="mt-2 text-sm text-muted">Early practice doesn’t change the days below.</p>
              </>
            ) : (
              <p>No mistakes saved yet. Miss a question in <Link to="/practice" className="font-semibold text-accent underline">practice</Link> and it will show up here.</p>
            )}
          </section>
          {later.length > 0 && (
            <section>
              <h2 className="mb-2 font-bold">Coming back later</h2>
              <ul className="divide-y divide-line rounded-xl border border-line bg-panel">
                {later.map(([k, r]) => (
                  <li key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-2.5">
                    <span><span className="font-semibold">{kindById(k)!.label}</span> <span className="text-sm text-muted">{unitOfKind(k)?.title}</span></span>
                    <span className="text-sm text-muted">{niceDay(r.due!)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </article>
  )
}
