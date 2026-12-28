import { useState } from 'react'
import { Link } from 'react-router'
import { PracticeSet } from '../components/Practice'
import { Button } from '../components/ui'
import { COURSES } from '../courses'
import { addDays, daysBetween, inDays, niceDay, today } from '../lib/day'
import { myCourse, results, saveTestPlan, setMyCourse, testPlan, type TestPlan } from '../lib/progress'
import { ALL_KINDS, kindById, newCode, pickForTest, unitsOf } from '../practice/planner'

/** "My test is on Friday": pick the units and the day, then do a short set every day until then. */
export function TestPlanPage() {
  const [plan, setPlan] = useState(() => {
    const p = testPlan()
    // types taken off the site since the plan was made
    const kinds = p?.kinds.filter(kindById)
    return p && kinds?.length ? { ...p, kinds } : undefined
  })
  const [editing, setEditing] = useState(false)
  const keep = (p: TestPlan | undefined) => {
    saveTestPlan(p)
    setPlan(p)
    setEditing(false)
  }
  const past = plan && plan.date < today()
  return (
    <article>
      <h1 className="mb-1 text-3xl font-bold tracking-tight sm:mt-2 sm:text-4xl">Next test</h1>
      {plan && past && !editing ? (
        <section className="mt-4 rounded-2xl border border-line bg-panel p-5">
          <p className="text-lg font-bold">Your {plan.label} test was {niceDay(plan.date)}.</p>
          <p className="mb-3 text-muted">You did {plan.daysDone.length} day{plan.daysDone.length === 1 ? '' : 's'} of practice for it. The questions you missed are still in <Link to="/mistakes" className="text-accent underline">Mistakes</Link>.</p>
          <Button onClick={() => keep(undefined)}>Plan another test</Button>
        </section>
      ) : plan && !editing ? (
        <Plan key={`${plan.start}|${plan.date}`} plan={plan} onEdit={() => setEditing(true)} onRemove={() => keep(undefined)} />
      ) : (
        <Setup from={plan} onSave={keep} onCancel={plan ? () => setEditing(false) : undefined} />
      )}
    </article>
  )
}

function Setup({ from, onSave, onCancel }: { from?: TestPlan; onSave: (p: TestPlan) => void; onCancel?: () => void }) {
  const day = today()
  const [course, setCourse] = useState(from?.course ?? (COURSES.find((c) => c.id === myCourse()) ?? COURSES[2]).id)
  const [kinds, setKinds] = useState<string[]>(from?.kinds ?? [])
  const [date, setDate] = useState(from && from.date >= day ? from.date : '')
  const [perDay, setPerDay] = useState(from?.perDay ?? 10)
  const units = unitsOf(course)
  const has = (ids: string[]) => ids.filter((k) => kinds.includes(k)).length
  const flip = (ids: string[], on: boolean) => setKinds(on ? [...new Set([...kinds, ...ids])] : kinds.filter((k) => !ids.includes(k)))
  const good = date >= day && kinds.length > 0
  const save = () => {
    setMyCourse(course)
    onSave({
      course, kinds, date, perDay,
      label: units.filter((u) => has(u.kinds.map((k) => k.id))).map((u) => u.title).join(' and '),
      start: from?.start ?? day, daysDone: from?.daysDone ?? [],
    })
  }
  return (
    <div className="mt-3 max-w-3xl space-y-6">
      <p className="text-lg text-muted">Choose what’s on it and when it is. You’ll get a short set each day, with more of what you’ve been missing.</p>
      <div className="flex flex-wrap gap-5">
        <label className="block">
          <span className="mb-1 block font-semibold">Course</span>
          <select value={course} onChange={(e) => { setCourse(e.target.value); setKinds([]) }} className="rounded-lg border border-line bg-panel px-3 py-2 text-ink">
            {COURSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">Test day</span>
          <input type="date" value={date} min={day} max={addDays(day, 120)} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-line bg-panel px-3 py-2 text-ink" />
        </label>
        <div role="group" aria-label="Questions a day">
          <span className="mb-1 block font-semibold">Questions a day</span>
          <div className="flex gap-2">
            {[5, 10, 15].map((n) => (
              <button key={n} onClick={() => setPerDay(n)} aria-pressed={perDay === n} className={`cursor-pointer rounded-lg border px-4 py-2 font-semibold ${perDay === n ? 'border-accent bg-accent/15 text-accent' : 'border-line bg-panel text-ink'}`}>{n}</button>
            ))}
          </div>
        </div>
      </div>
      <div>
        <h2 className="mb-2 font-semibold">What’s on the test?</h2>
        <ul className="space-y-2">
          {units.map((u) => {
            const ids = u.kinds.map((k) => k.id)
            const n = has(ids)
            return (
              <li key={u.slug} className={`rounded-xl border p-4 ${n ? 'border-accent/60 bg-accent/5' : 'border-line bg-panel'}`}>
                <label className="flex cursor-pointer items-center gap-3 font-semibold">
                  <input type="checkbox" checked={n === ids.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < ids.length }} onChange={() => flip(ids, n < ids.length)} className="size-5 accent-accent" />
                  {u.title}
                </label>
                {n > 0 && (
                  <div className="mt-3 border-t border-line pt-3">
                    <p className="mb-2 text-sm text-muted">Untick anything that isn’t on it:</p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                      {[...new Set(u.kinds.map((k) => k.group))].map((g) => {
                        const mine = u.kinds.filter((k) => k.group === g).map((k) => k.id)
                        return (
                          <label key={g} className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={has(mine) === mine.length} onChange={() => flip(mine, has(mine) < mine.length)} className="size-4 accent-accent" />
                            {g}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={save} disabled={!good}>{from ? 'Save my plan' : 'Make my plan'}</Button>
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        {!good && <span className="text-sm text-muted">{!kinds.length ? 'Tick at least one unit' : 'Pick your test day'}{!kinds.length && date < day ? ' and pick your test day' : ''} to start.</span>}
      </div>
    </div>
  )
}

function Plan({ plan: first, onEdit, onRemove }: { plan: TestPlan; onEdit: () => void; onRemove: () => void }) {
  const [day] = useState(today)
  const newSet = (p: TestPlan): TestPlan => ({ ...p, set: { day, codes: pickForTest(p.kinds, results(), p.perDay).map(newCode), done: 0, right: 0 } })
  const [plan, setPlan] = useState(() => {
    if (first.set?.day === day) return first // carry on with today's set
    const p = newSet(first)
    saveTestPlan(p)
    return p
  })
  const [round, setRound] = useState(0)
  const [removing, setRemoving] = useState(false)
  const change = (f: (p: TestPlan) => TestPlan) => {
    // read what is saved, so two updates in a row (answered, then moved on) both count
    const p = f(testPlan() ?? plan)
    saveTestPlan(p)
    setPlan(p)
  }
  const set = plan.set!
  const left = daysBetween(day, plan.date)
  // at most the last two weeks, starting today if the test is further away than that
  const twoWeeks = addDays(plan.date, -13)
  const from = plan.start >= twoWeeks ? plan.start : day < twoWeeks ? day : twoWeeks
  const days = Array.from({ length: Math.min(daysBetween(from, plan.date), 13) + 1 }, (_, i) => addDays(from, i))
  const more = () => {
    change(newSet)
    setRound(round + 1)
  }
  return (
    <div className="space-y-5">
      <div>
        <p className="text-lg"><strong>{plan.label}</strong>, {niceDay(plan.date)} <span className="font-semibold text-accent">({inDays(left)})</span></p>
        <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Days until the test">
          {days.map((d) => {
            const did = plan.daysDone.includes(d)
            return (
              <li key={d} title={niceDay(d)} className={`grid h-12 w-11 place-items-center rounded-lg border text-center text-xs leading-tight ${did ? 'border-good bg-good/15 font-bold text-good' : d === plan.date ? 'border-hi bg-hi/15 font-bold text-hi' : d === day ? 'border-accent font-bold text-accent' : 'border-line text-muted'}`}>
                <span>{niceDay(d).slice(0, 3)}<br />{did ? '✓' : d === plan.date ? 'Test' : Number(d.slice(8))}</span>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-muted">
          <button onClick={onEdit} className="cursor-pointer underline hover:text-ink">Change my plan</button>
          {removing ? (
            <span>Delete this plan? <button onClick={onRemove} className="cursor-pointer font-semibold text-bad underline">Yes, delete</button> <button onClick={() => setRemoving(false)} className="cursor-pointer underline">Cancel</button></span>
          ) : <button onClick={() => setRemoving(true)} className="cursor-pointer underline hover:text-ink">Delete my plan</button>}
        </p>
      </div>
      <PracticeSet
        key={round}
        slug="mine"
        kinds={ALL_KINDS}
        run={{
          codes: set.codes,
          start: set.done,
          onAnswer: (right) => { if (right) change((p) => ({ ...p, set: { ...p.set!, right: p.set!.right + 1 } })) },
          onProgress: (n) => change((p) => {
            const done = Math.max(p.set!.done, n)
            const all = done >= p.set!.codes.length
            return { ...p, set: { ...p.set!, done }, daysDone: all && !p.daysDone.includes(day) ? [...p.daysDone, day] : p.daysDone }
          }),
          end: (
            <div className="anim-rise rounded-2xl border border-good/50 bg-good/10 p-5">
              <p className="text-lg font-bold">Done for today: {set.right} of {set.codes.length} right on the first try.</p>
              <p className="mb-3 text-muted">{left === 0 ? 'You’re ready. Good luck today!' : left === 1 ? 'Your test is tomorrow. Get a good sleep.' : 'Tomorrow’s set will bring back more of what you missed.'}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" onClick={more}>Do {plan.perDay} more</Button>
                <Link to="/practice" className="text-sm font-semibold text-accent underline">Back to Practice</Link>
              </div>
            </div>
          ),
        }}
      />
    </div>
  )
}
