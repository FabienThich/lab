import { Children, isValidElement, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { makeRng } from '../lib/rng'
import { FORMULAS, type FormulaCard } from '../practice/formulas'
import type { Kind } from '../practice/types'
import { Button } from './ui'

const randomSeed = () => 1000 + Math.floor(Math.random() * 90000)

/**
 * Unlimited practice, test-style: pick question types to focus on, answer what each question asks for (no hints),
 * then open an animated worked solution that shows every step. Every question has a code (e.g. "conj.48213") that
 * always rebuilds the same question, so a teacher can project one or a student can share one.
 */
export type Assignment = { topics: string[]; goal: number }

export function PracticeSet({ slug, kinds, minimal = false, assignment }: { slug: string; kinds: Kind[]; minimal?: boolean; assignment?: Assignment }) {
  // nothing is saved in the browser: every visit starts on the first category (or the tutor's assigned topics),
  // so students aren't hit with every type at once
  const [focus, setFocus] = useState<string[]>(() => assignment?.topics ?? kinds.filter((k) => k.group === kinds[0].group).map((k) => k.id))
  /** assignment progress: questions solved, and the codes the student needed help with (wrong first try or opened the solution) */
  // Saved on this device only (localStorage): the ask-my-tutor list and assignment progress survive closing the page.
  // Nothing is ever sent anywhere.
  const assignKey = assignment && `lab.assignment.${slug}.${assignment.topics.join(',')}.${assignment.goal}`
  const [doneCount, setDoneCount] = useState(() => load<{ done: number }>(assignKey)?.done ?? 0)
  const [struggled, setStruggled] = useState<string[]>(() => load<{ struggled: string[] }>(assignKey)?.struggled ?? [])
  useEffect(() => save(assignKey, { done: doneCount, struggled }), [assignKey, doneCount, struggled])
  /** questions the student flagged to ask the tutor about (kept only while the page is open) */
  const [askList, setAskList] = useState<string[]>(() => load<string[]>(`lab.ask.${slug}`) ?? [])
  useEffect(() => save(`lab.ask.${slug}`, askList), [slug, askList])
  const [copied, setCopied] = useState('')
  const [showMaker, setShowMaker] = useState(false)
  const [makerGoal, setMakerGoal] = useState(10)
  const [code, setCode] = useState(() => ({
    kind: focus[Math.floor(Math.random() * focus.length)],
    seed: randomSeed(),
  }))
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [missed, setMissed] = useState(false)
  const [showSol, setShowSol] = useState(false)
  /** the formula card stays open from question to question until the student closes it */
  const [showFormula, setShowFormula] = useState(false)
  const [typed, setTyped] = useState('')

  const kind = kinds.find((k) => k.id === code.kind) ?? kinds[0]
  const problem = useMemo(() => kind.make(makeRng(`${kind.id}.${code.seed}`)), [kind, code.seed])
  // test-style: ask only the answers the question wants (the kind's `test` steps plus the last), with no hints;
  // the setup steps stay in the worked solution
  const order = useMemo(() => {
    const n = problem.steps.length
    if (kind.test === 'all') return problem.steps.map((_, i) => i)
    return [...new Set([...(kind.test ?? []).filter((i) => i < n - 1), n - 1])].sort((a, b) => a - b)
  }, [kind, problem])
  const solved = step >= order.length
  const current = solved ? undefined : problem.steps[order[step]]
  const answered = order.slice(0, step).map((i) => problem.steps[i])
  const lastWrong = current?.choices.find((c) => c.key === wrong[wrong.length - 1])

  const reset = (next: { kind: string; seed: number }) => {
    setCode(next)
    setStep(0)
    setWrong([])
    setMissed(false)
    setShowSol(false)
  }
  const thisCode = `${code.kind}.${code.seed}`
  const nextQuestion = () => {
    if (missed || showSol) setStruggled((l) => (l.includes(thisCode) ? l : [...l, thisCode]))
    reset({
      kind: focus[Math.floor(Math.random() * focus.length)],
      seed: randomSeed(),
    })
  }
  const copy = (text: string, what: string) => {
    navigator.clipboard?.writeText(text).then(
      () => setCopied(what),
      () => setCopied(''),
    )
    window.setTimeout(() => setCopied(''), 2000)
  }
  const assignmentLink = () => {
    const base = window.location.href.split('#')[0]
    return `${base}#/practice/${slug}?topics=${focus.join(',')}&goal=${makerGoal}`
  }
  const flagged = askList.includes(thisCode)

  const toggle = (k: string) => {
    const next = focus.includes(k) ? focus.filter((x) => x !== k) : [...focus, k]
    if (next.length === 0) return // keep at least one type on
    setFocus(next)
  }
  /** focus on one whole category; jump to it straight away if the current question isn't in it */
  const onlyGroup = (g: string) => {
    const next = kinds.filter((k) => k.group === g).map((k) => k.id)
    setFocus(next)
    if (!next.includes(code.kind))
      reset({
        kind: next[Math.floor(Math.random() * next.length)],
        seed: randomSeed(),
      })
  }
  /** every topic in one unit of Exam review ("Discrete · …") */
  const onlyUnit = (unit: string) => {
    const next = kinds.filter((k) => k.group.startsWith(`${unit} · `)).map((k) => k.id)
    setFocus(next)
    if (!next.includes(code.kind))
      reset({
        kind: next[Math.floor(Math.random() * next.length)],
        seed: randomSeed(),
      })
  }
  /** Select all, or Unselect all: a question always needs a type, so the current question's type stays ticked */
  const setAll = (on: boolean) => {
    const next = on ? kinds.map((k) => k.id) : [code.kind]
    setFocus(next)
  }

  const pick = (key: string, correct: boolean) => {
    if (solved || wrong.includes(key)) return
    if (!correct) {
      setWrong([...wrong, key])
      setMissed(true)
      return
    }
    setWrong([])
    setStep(step + 1)
    if (step + 1 >= order.length) {
      setDoneCount((n) => n + 1)
      if (missed || showSol) setStruggled((l) => (l.includes(thisCode) ? l : [...l, thisCode]))
    }
  }

  const [codeMsg, setCodeMsg] = useState('')
  const goTo = () => {
    const m = typed.trim().match(/^([\w-]+)\.(\d+)$/)
    if (!m) return setCodeMsg('A code looks like quad.84713.')
    if (!kinds.some((k) => k.id === m[1])) return setCodeMsg('That code is from a different practice page. Try it there, or on Exam review.')
    setCodeMsg('')
    reset({ kind: m[1], seed: Number(m[2]) })
    setTyped('')
  }

  const groups = [...new Set(kinds.map((k) => k.group))]
  const done = solved || showSol

  return (
    <div className="space-y-4">
      {assignment && (
        <div className="rounded-xl border border-accent/50 bg-accent/10 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold">Assignment</span>
            <span className="text-sm text-muted">
              {Math.min(doneCount, assignment.goal)} of {assignment.goal} questions solved
            </span>
            {doneCount > 0 && (
              <button
                onClick={() => {
                  setDoneCount(0)
                  setStruggled([])
                }}
                className="cursor-pointer text-xs text-muted underline hover:text-ink"
              >
                start over
              </button>
            )}
            <div className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-page">
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.min(100, (100 * doneCount) / assignment.goal)}%` }} />
            </div>
          </div>
          {doneCount >= assignment.goal && (
            <div className="anim-rise mt-3 space-y-2 border-t border-accent/30 pt-3">
              <p className="font-semibold text-good">✓ Assignment done!</p>
              {struggled.length ? (
                <>
                  <p className="text-sm">
                    Bring these codes to your next session. You missed them on the first try or opened the solution:
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {struggled.map((c) => (
                      <span key={c} className="rounded-md border border-line bg-page px-2 py-0.5 font-mono text-sm">{c}</span>
                    ))}
                    <button onClick={() => copy(struggled.join(', '), 'struggled')} className="cursor-pointer rounded-md border border-line px-2 py-0.5 text-sm hover:text-accent">
                      {copied === 'struggled' ? 'Copied ✓' : 'Copy the list'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-sm">Every one right on the first try. Keep going if you like, or try another topic.</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* focus picker (hidden in full screen, which shows only the question) */}
      <div hidden={minimal} className="rounded-xl border border-line bg-panel-2 p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">Focus on:</span>
          <button onClick={() => setAll(true)} className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent">
            Select all
          </button>
          <button onClick={() => setAll(false)} className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent">
            Unselect all
          </button>
          <span className="text-xs text-muted">· tap a category name to practice only that</span>
          <button onClick={() => setShowMaker(!showMaker)} className="ml-auto cursor-pointer rounded-full border border-accent/60 px-3 py-1 text-xs font-semibold text-accent hover:bg-accent/10">
            {showMaker ? 'Close' : '🔗 Share these topics'}
          </button>
        </div>
        {showMaker && (
          <div className="anim-rise mb-3 space-y-2 rounded-lg border border-accent/40 bg-page p-3 text-sm">
            <p className="text-muted">
              Send a link that opens this page with only the ticked topics and a question goal. Whoever opens it sees a progress bar and, at the end, the
              questions worth going over.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">Questions:</span>
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => setMakerGoal(n)}
                  className={`cursor-pointer rounded-full border px-3 py-0.5 font-semibold ${makerGoal === n ? 'border-accent bg-accent/15 text-accent' : 'border-line text-ink'}`}
                >
                  {n}
                </button>
              ))}
              <span className="text-muted">· {focus.length} type{focus.length === 1 ? '' : 's'} ticked</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 overflow-x-auto rounded-md border border-line bg-panel px-2 py-1 whitespace-nowrap">{assignmentLink()}</code>
              <button onClick={() => copy(assignmentLink(), 'link')} className="cursor-pointer rounded-md border border-accent px-3 py-1 font-semibold text-accent hover:bg-accent/10">
                {copied === 'link' ? 'Copied ✓' : 'Copy link'}
              </button>
            </div>
          </div>
        )}
        <div className="space-y-2">
          {groups.map((g, gi) => {
            // Exam review names groups "Unit · topic": show each unit once as a heading above its topics
            const [unit, topic] = g.includes(' · ') ? g.split(' · ') : [null, g]
            const prevUnit = gi > 0 && groups[gi - 1].includes(' · ') ? groups[gi - 1].split(' · ')[0] : null
            return (
              <div key={g}>
                {unit && unit !== prevUnit && (
                  <button
                    onClick={() => onlyUnit(unit)}
                    title={`Practice only ${unit}`}
                    className={`block cursor-pointer text-left text-sm font-bold text-ink hover:text-accent ${gi > 0 ? 'mt-4' : ''} mb-1.5`}
                  >
                    {unit}
                  </button>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => onlyGroup(g)}
                    title={`Practice only ${topic}`}
                    className="w-full cursor-pointer text-left text-[0.7rem] font-bold tracking-wider text-muted uppercase hover:text-accent sm:w-52"
                  >
                    {topic}
                  </button>
                  {kinds
                    .filter((k) => k.group === g)
                    .map((k) => {
                      const on = focus.includes(k.id)
                      return (
                        <button
                          key={k.id}
                          onClick={() => toggle(k.id)}
                          aria-pressed={on}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition ${
                            on ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted line-through decoration-muted/40 hover:text-ink'
                          }`}
                        >
                          {on ? '✓ ' : ''}
                          {k.label}
                        </button>
                      )
                    })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* the question */}
      <div key={`${code.kind}.${code.seed}`} className="anim-rise rounded-xl border border-line bg-panel-2 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-bold tracking-wider text-accent uppercase">{kind.label}</span>
          <span>
            question code{' '}
            <strong className="font-mono text-ink">
              {kind.id}.{code.seed}
            </strong>
          </span>
          <span className="ml-auto flex items-center gap-1">
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && goTo()}
              placeholder="enter a code"
              className="w-32 rounded-md border border-line bg-page px-2 py-1 font-mono text-ink"
            />
            <button onClick={goTo} className="cursor-pointer rounded-md border border-line px-2 py-1 hover:text-ink">
              Go
            </button>
          </span>
          {codeMsg && <span className="w-full text-right text-bad">{codeMsg}</span>}
        </div>

        <div className={problem.visual ? 'grid items-start gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(220px,1fr)]' : ''}>
          <div className="space-y-6">
            <div className="text-lg leading-relaxed">{problem.prompt}</div>
            {answered.some((s) => s.show) && (
              <div className="space-y-4">
                {answered.map(
                  (s, i) =>
                    s.show && (
                      <div key={i} className="anim-rise">
                        {s.show}
                      </div>
                    ),
                )}
              </div>
            )}
            {current && (
              <div key={step} className="anim-rise space-y-3 border-t border-line/60 pt-5">
                <div className="text-lg font-semibold">
                  <span className="text-muted">{order.length > 1 ? `Part ${step + 1} of ${order.length}: ` : 'Answer: '}</span>
                  {stripStep(current.ask)}
                </div>
                <div className="flex flex-wrap gap-3">
                  {current.choices.map((c) => {
                    const isWrong = wrong.includes(c.key)
                    return (
                      <button
                        key={c.key}
                        onClick={() => pick(c.key, !!c.correct)}
                        disabled={isWrong}
                        className={`math min-h-14 max-w-full cursor-pointer overflow-x-auto rounded-xl border-2 px-4 py-2.5 text-lg transition sm:px-5 ${
                          isWrong ? 'anim-shake border-bad/60 bg-bad/10 text-muted line-through' : 'border-line bg-panel hover:border-accent'
                        }`}
                      >
                        {c.content}
                      </button>
                    )
                  })}
                </div>
                {lastWrong && (
                  <div key={lastWrong.key} className="anim-rise max-w-2xl rounded-lg border border-bad/40 bg-bad/10 px-4 py-3 text-base leading-relaxed">
                    Not quite. Try again, or open the worked solution to see the steps.
                  </div>
                )}
              </div>
            )}
            {solved && (
              <div className="anim-rise rounded-lg border border-good/50 bg-good/10 px-4 py-2 font-semibold text-good">
                ✓ Solved{!missed && !showSol ? ' on the first try!' : '!'}
              </div>
            )}
          </div>
          {problem.visual && <div>{problem.visual(done)}</div>}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={nextQuestion}>{solved ? 'Next question →' : 'Skip →'}</Button>
          <Button variant="secondary" onClick={() => setShowSol(!showSol)}>
            {showSol ? 'Hide' : 'Show'} worked solution
          </Button>
          <Button variant="secondary" onClick={() => setAskList((l) => (flagged ? l.filter((c) => c !== thisCode) : [...l, thisCode]))}>
            {flagged ? '★ On my list for my tutor' : '☆ Ask my tutor about this'}
          </Button>
          {FORMULAS[kind.id] && (
            <Button variant="secondary" onClick={() => setShowFormula(!showFormula)}>
              {showFormula ? 'Hide formula' : 'Formula'}
            </Button>
          )}
        </div>

        {showFormula && FORMULAS[kind.id] && <Formula card={FORMULAS[kind.id]} />}

        {showSol && <Solution lines={problem.solution} />}
      </div>

      {askList.length > 0 && (
        <div className="rounded-xl border border-line bg-panel-2 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-semibold">Questions for my tutor ({askList.length})</span>
            <button onClick={() => copy(askList.join(', '), 'ask')} className="ml-auto cursor-pointer rounded-md border border-line px-2 py-0.5 text-sm hover:text-accent">
              {copied === 'ask' ? 'Copied ✓' : 'Copy all'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {askList.map((c) => {
              const [k, sd] = c.split('.')
              return (
                <span key={c} className="flex items-center rounded-md border border-line bg-page font-mono text-sm">
                  <button onClick={() => reset({ kind: k, seed: Number(sd) })} className="cursor-pointer px-2 py-0.5 hover:text-accent" title="open this question again">
                    {c}
                  </button>
                  <button onClick={() => setAskList((l) => l.filter((x) => x !== c))} className="cursor-pointer border-l border-line px-1.5 py-0.5 text-muted hover:text-bad" aria-label={`remove ${c}`}>
                    ✕
                  </button>
                </span>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-muted">
            Kept on this device only, even after you close the page. Copy it to send to your tutor, or{' '}
            <button onClick={() => setAskList([])} className="cursor-pointer underline hover:text-ink">
              clear the list
            </button>
            .
          </p>
        </div>
      )}
    </div>
  )
}

/** Drops a leading "Step 2:" from a step's question, whether it is a plain string or JSX built from pieces. */
function stripStep(ask: ReactNode): ReactNode {
  const re = /^Step \d+:\s*/
  if (typeof ask === 'string') return ask.replace(re, '')
  if (!isValidElement(ask)) return ask
  const kids = Children.toArray((ask.props as { children?: ReactNode }).children)
  let lead = ''
  let k = 0
  while (k < kids.length && (typeof kids[k] === 'string' || typeof kids[k] === 'number')) lead += String(kids[k++])
  const m = lead.match(re)
  return m ? (
    <>
      {lead.slice(m[0].length)}
      {kids.slice(k)}
    </>
  ) : (
    ask
  )
}

/** each formula, what every letter means, and the topic page that proves it */
function Formula({ card }: { card: FormulaCard }) {
  return (
    <div className="anim-rise mt-6 rounded-xl border border-side-c/40 bg-side-c/5 p-4 sm:p-5">
      <div className="mb-3 text-xs font-bold tracking-wider text-side-c uppercase">Formula</div>
      <div className="space-y-3">
        {card.formulas.map((f, i) => (
          <div key={i} className="math max-w-full overflow-x-auto pr-[0.25em] text-xl">{f}</div>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {card.vars.map(([sym, meaning], i) => (
          <div key={i} className="contents">
            <dt className="math text-lg font-semibold text-ink">{sym}</dt>
            <dd className="self-center text-muted">{meaning}</dd>
          </div>
        ))}
      </dl>
      {card.learn && (
        <p className="mt-4 text-sm text-muted">
          Learn it first: <Link to={`/${card.learn.slug}`} className="text-accent underline">{card.learn.title}</Link>, where the formula is proved.
        </p>
      )}
    </div>
  )
}

function Solution({ lines }: { lines: { math: ReactNode; note?: ReactNode }[] }) {
  return (
    <ol className="mt-6 space-y-5 border-t border-line pt-6">
      {lines.map((l, i) => (
        <li key={i} className="anim-rise border-l-2 border-side-c/50 pl-5" style={{ animationDelay: `${i * 0.35}s` }}>
          <div className="math overflow-x-auto pr-[0.25em] text-xl leading-relaxed">{l.math}</div>
          {l.note && <div className="mt-1 text-sm text-muted">{l.note}</div>}
        </li>
      ))}
    </ol>
  )
}

/** Read a saved value from this device; anything missing or unreadable (private mode, old data) counts as nothing saved. */
function load<T>(key: string | undefined): T | undefined {
  if (!key) return undefined
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : undefined
  } catch {
    return undefined
  }
}
function save(key: string | undefined, value: unknown) {
  if (!key) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or blocked: the page still works, it just won't remember
  }
}
