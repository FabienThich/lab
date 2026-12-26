import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { makeRng } from '../lib/rng'
import BANKS from '../practice/banks.json'
import { FORMULAS, type FormulaCard } from '../practice/formulas'
import { stripStep } from '../practice/fmt'
import { fingerprint, questionText } from '../practice/qtext'
import type { Kind } from '../practice/types'
import { SheetCodeBox } from './SheetCodeBox'
import { Button, rootify } from './ui'

const randomSeed = () => 1000 + Math.floor(Math.random() * 90000)
const pickOne = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
/** question types that come from a fixed list (most science facts): how many different questions each has.
    Written by `npm run test:practice`, which builds 2000 of every type and counts the different ones. */
const BANK_SIZE: Record<string, number> = BANKS
/** a question's id within a round: its type plus a fingerprint of its wording (two codes can rebuild the same question) */
const printOf = (k: Kind, seed: number) => `${k.id}:${fingerprint(questionText(k.make(makeRng(`${k.id}.${seed}`))))}`
type Round = { key: string; done: string[]; complete: boolean }

/**
 * Unlimited practice, test-style: pick question types to focus on, answer what each question asks for (no hints),
 * then open an animated worked solution that shows every step. Every question has a code (e.g. "conj.48213") that
 * always rebuilds the same question, so a teacher can project one or a student can share one.
 */
export type Assignment = { topics: string[]; goal: number }

export function PracticeSet({ slug, kinds, minimal = false, assignment, rounds = false }: { slug: string; kinds: Kind[]; minimal?: boolean; assignment?: Assignment; rounds?: boolean }) {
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
  // Exam reviews: this session's results by question type (right on the first try, or missed: a wrong pick or the solution opened),
  // for the summary. Kept on this device only (`lab.session.<slug>`); a new session starts after 3 hours away.
  // only the exam reviews have it (the teacher's choice)
  const hasSummary = slug.startsWith('exam-')
  const sessionKey = hasSummary ? `lab.session.${slug}` : undefined
  const [session, setSession] = useState<Session>(() => {
    const s = load<Session>(sessionKey)
    return s && Date.now() - s.at < SESSION_GAP ? s : { at: 0, res: {} }
  })
  useEffect(() => save(sessionKey, session), [sessionKey, session])
  const [showSummary, setShowSummary] = useState(false)
  // clearing asks once more first, so a stray tap doesn't wipe the student's results
  const [confirmClear, setConfirmClear] = useState(false)
  const clearSummary = () => {
    setSession({ at: 0, res: {} })
    setShowSummary(false)
    setConfirmClear(false)
  }
  const recorded = useRef('')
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
  const [showGraph, setShowGraph] = useState(false)
  const [typed, setTyped] = useState('')
  // Rounds for fixed-list topics (most science facts): a round is every question in the topics chosen right now.
  // Questions don't repeat within a round, and the student is told when it is finished. Changing the topics starts a
  // new round. Kept on this device only (localStorage `lab.round`), so a reload carries on; nothing is sent anywhere.
  // only science sets use rounds (math questions are generated, so they are treated as endless)
  const bankFocus = rounds ? focus.filter((k) => BANK_SIZE[k]).sort() : []
  const roundKey = `${slug}|${bankFocus.join(',')}`
  const pool = bankFocus.reduce((n, k) => n + BANK_SIZE[k], 0)
  const [round, setRound] = useState<Round>(() => load<Round>('lab.round') ?? { key: '', done: [], complete: false })
  useEffect(() => save('lab.round', round), [round])
  const roundDone = round.key === roundKey ? round.done : []
  const roundComplete = round.key === roundKey && round.complete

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
    setShowGraph(false)
    setShowFormula(false)
  }
  const thisCode = `${code.kind}.${code.seed}`
  /** count this question once in the session summary */
  const record = (right: boolean) => {
    if (!hasSummary || recorded.current === thisCode) return
    recorded.current = thisCode
    setSession((s) => {
      const r = s.res[code.kind] ?? { right: 0, missed: 0 }
      return { at: Date.now(), res: { ...s.res, [code.kind]: right ? { ...r, right: r.right + 1 } : { ...r, missed: r.missed + 1 } } }
    })
  }
  const nextQuestion = () => {
    // skipped after a wrong pick or after opening the solution: that counts as missed (an untouched skip doesn't count)
    if (!solved && (missed || showSol)) record(false)
    if (missed || showSol) setStruggled((l) => (l.includes(thisCode) ? l : [...l, thisCode]))
    // a finished round starts over; otherwise skip the fixed-list topics (and questions) already done this round
    const used = roundComplete ? [] : roundDone
    if (roundComplete) setRound({ key: roundKey, done: [], complete: false })
    const left = focus.filter((k) => !bankFocus.includes(k) || used.filter((x) => x.startsWith(`${k}:`)).length < BANK_SIZE[k])
    const kindId = pickOne(left.length ? left : focus)
    const k = kinds.find((x) => x.id === kindId)
    let seed = randomSeed()
    if (k && bankFocus.includes(kindId)) {
      for (let tries = 0; tries < 150 && used.includes(printOf(k, seed)); tries++) seed = randomSeed()
    }
    reset({ kind: kindId, seed })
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

  // After Unselect all, the current type stays ticked only as a placeholder: it drops away once anything else is picked.
  // The question always matches the picker: unticking its type moves straight to a question from the chosen types.
  const kept = useRef<string | null>(null)
  const applyFocus = (raw: string[], curKind = code.kind) => {
    let next = raw
    const k = kept.current
    if (k && next.length > 1 && next.includes(k)) next = next.filter((x) => x !== k)
    if (k && (next.length > 1 || !next.includes(k))) kept.current = null
    if (!next.length) return { next: raw, kind: curKind }
    setFocus(next)
    if (next.includes(curKind)) return { next, kind: curKind }
    const kind = pickOne(next)
    reset({ kind, seed: randomSeed() })
    return { next, kind }
  }
  const toggle = (k: string) => {
    const next = focus.includes(k) ? focus.filter((x) => x !== k) : [...focus, k]
    if (next.length === 0) return // keep at least one type on
    applyFocus(next)
  }
  /**
   * Press a topic and sweep across others to change many at once (mouse or touch). Every topic the sweep touches flips,
   * the one you pressed first included. A plain tap still toggles one topic.
   */
  const startSweep = (first: string, e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    const visited = new Set([first])
    let dragged = false
    let cur = focus, curKind = code.kind
    const move = (ev: globalThis.PointerEvent) => {
      const id = (document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-kind]') as HTMLElement | null)?.dataset.kind
      if (!id || visited.has(id)) return
      visited.add(id)
      let next = cur
      if (!dragged) next = next.includes(first) ? next.filter((x) => x !== first) : [...next, first]
      next = next.includes(id) ? next.filter((x) => x !== id) : [...next, id]
      dragged = true
      if (!next.length) return
      ;({ next: cur, kind: curKind } = applyFocus(next, curKind))
    }
    const end = (ev: globalThis.PointerEvent) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      if (!dragged && ev.type === 'pointerup') toggle(first)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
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
    kept.current = on ? null : code.kind
    setFocus(next)
  }

  /** a fixed-list question counts toward the round once it is solved or its solution is opened */
  const countRound = () => {
    if (!bankFocus.includes(kind.id)) return
    const print = printOf(kind, code.seed)
    setRound((r) => {
      const cur = r.key === roundKey && !r.complete ? r.done : []
      if (cur.includes(print)) return r
      const next = [...cur, print]
      return { key: roundKey, done: next, complete: next.length >= pool }
    })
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
      countRound()
      record(!missed && !showSol)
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
  const summary = useMemo(() => {
    const rows = Object.entries(session.res).filter(([k]) => kinds.some((x) => x.id === k))
    return {
      total: rows.reduce((n, [, r]) => n + r.right + r.missed, 0),
      right: rows.reduce((n, [, r]) => n + r.right, 0),
      got: rows.filter(([, r]) => r.missed === 0),
      work: rows.filter(([, r]) => r.missed > 0).sort(([, a], [, b]) => b.missed - a.missed),
    }
  }, [session, kinds])
  const labelOf = (id: string) => {
    const k = kinds.find((x) => x.id === id)
    return k ? `${k.group} · ${k.label}` : id
  }
  const done = solved || showSol
  // the picture on the right: a question's own visual, or its Show-graph graph. A hint picture stays hidden (with a
  // placeholder holding its place) until asked for or solved
  const pic = problem.visual ?? (problem.graph ? () => problem.graph!() : undefined)
  const picHint = problem.visual ? problem.hint : problem.graph ? 'graph' : undefined
  const showVisual = !!pic && (!picHint || showGraph || done)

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
          <span className="text-xs text-muted">· tap a category name to practice only that · press and drag across topics to change several at once</span>
          <button onClick={() => setShowMaker(!showMaker)} className="ml-auto cursor-pointer rounded-full border border-accent/60 px-3 py-1 text-xs font-semibold text-accent hover:bg-accent/10">
            {showMaker ? 'Close' : '🔗 Share'}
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
            <div className="space-y-2 border-t border-line pt-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Link
                  to={`/worksheet/${slug}?topics=${focus.join(',')}`}
                  target="_blank"
                  className="rounded-md border border-accent px-3 py-1.5 font-semibold text-accent no-underline hover:bg-accent/10"
                >
                  🖨 Print
                </Link>
                <span className="text-muted">Put the ticked topics on paper, with answers and room to work.</span>
              </div>
              <SheetCodeBox />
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
                {/* name on the left, topics in their own column, so a second row lines up under the first */}
                <div className="flex flex-wrap items-baseline gap-1.5 sm:flex-nowrap">
                  <button
                    onClick={() => onlyGroup(g)}
                    title={`Practice only ${topic}`}
                    className="w-full cursor-pointer text-left text-[0.7rem] font-bold tracking-wider text-muted uppercase hover:text-accent sm:w-52 sm:shrink-0"
                  >
                    {topic}
                  </button>
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                  {kinds
                    .filter((k) => k.group === g)
                    .map((k) => {
                      const on = focus.includes(k.id)
                      return (
                        <button
                          key={k.id}
                          data-kind={k.id}
                          onPointerDown={(e) => startSweep(k.id, e)}
                          onClick={(e) => e.detail === 0 && toggle(k.id)}
                          aria-pressed={on}
                          className={`cursor-pointer touch-pan-y rounded-full border px-3 py-1 text-sm transition select-none ${
                            on ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:text-ink'
                          }`}
                        >
                          {on ? '✓ ' : ''}
                          {k.label}
                        </button>
                      )
                    })}
                  </div>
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
        {pool > 0 && (roundComplete ? (
          <div className="anim-rise mb-4 rounded-lg border border-good/50 bg-good/10 px-4 py-3 font-semibold text-good">
            🎉 Round complete! You’ve done all {pool} questions in {bankFocus.length === 1 ? 'this topic' : `these ${bankFocus.length} topics`}.
            <span className="block text-sm font-normal text-ink">The next question starts a new round, so questions will repeat. Pick other topics in Focus for new ones.</span>
          </div>
        ) : (
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-muted">
            <span>This round: {Math.min(pool, roundDone.length)} of {pool} questions{bankFocus.length > 1 ? ` in your ${bankFocus.length} topics` : ''}</span>
            <div className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-page">
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(100 * Math.min(pool, roundDone.length)) / pool}%` }} />
            </div>
          </div>
        ))}

        <div className={pic ? 'grid items-start gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(220px,1fr)]' : ''}>
          <div className="space-y-6">
            <div className="text-lg leading-relaxed">{rootify(problem.prompt, true)}</div>
            {answered.some((s) => s.show) && (
              <div className="space-y-4">
                {answered.map(
                  (s, i) =>
                    s.show && (
                      <div key={i} className="anim-rise">
                        {rootify(s.show, true)}
                      </div>
                    ),
                )}
              </div>
            )}
            {current && (
              <div key={step} className="anim-rise space-y-3 border-t border-line/60 pt-5">
                <div className="text-lg font-semibold">
                  <span className="text-muted">{order.length > 1 ? `Part ${step + 1} of ${order.length}: ` : 'Answer: '}</span>
                  {rootify(stripStep(current.ask), true)}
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
                        {rootify(c.content, true)}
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
          {pic && (
            // a fixed minimum height, so swapping the placeholder for the picture never moves the buttons below
            <div className="min-h-52">
              {showVisual ? (
                <div className="anim-rise">{pic(done)}</div>
              ) : (
                // holds the picture's place so the question doesn't jump when it appears
                <div className="flex h-52 w-full items-center justify-center rounded-xl border-2 border-dashed border-line px-4 text-center text-sm text-muted">
                  Sketch the {picHint} yourself first.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={nextQuestion}>{solved ? 'Next question →' : 'Skip →'}</Button>
          <Button variant="secondary" onClick={() => { if (!showSol) countRound(); setShowSol(!showSol) }}>
            {showSol ? 'Hide' : 'Show'} worked solution
          </Button>
          <Button variant="secondary" onClick={() => setAskList((l) => (flagged ? l.filter((c) => c !== thisCode) : [...l, thisCode]))}>
            {flagged ? '★ On my list for my tutor' : '☆ Ask my tutor about this'}
          </Button>
          {pic && picHint && !done && (
            <Button variant="secondary" onClick={() => setShowGraph(!showGraph)}>
              {showGraph ? 'Hide' : 'Show'} {picHint}
            </Button>
          )}
          {FORMULAS[kind.id] && (
            <Button variant="secondary" onClick={() => setShowFormula(!showFormula)}>
              {showFormula ? 'Hide formula' : 'Formula'}
            </Button>
          )}
          {/* exam reviews: the session summary, opened on request (no running score on screen) */}
          {hasSummary && summary.total > 0 && (
            <div className="sm:ml-auto">
              <Button variant="secondary" onClick={() => { setShowSummary(!showSummary); setConfirmClear(false) }}>
                {showSummary ? 'Hide my summary' : '📋 My summary'}
              </Button>
            </div>
          )}
        </div>

        {showFormula && FORMULAS[kind.id] && <Formula card={FORMULAS[kind.id]} />}

        {showSol && <Solution key={thisCode} lines={problem.solution} />}
      </div>

      {hasSummary && showSummary && summary.total > 0 && (
        <div className="anim-rise space-y-3 rounded-xl border border-line bg-panel-2 p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="font-semibold">
              This session: {summary.total} question{summary.total === 1 ? '' : 's'}, {summary.right} right on the first try
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {confirmClear ? (
                <>
                  <span className="text-sm">Clear all results for this session?</span>
                  <button onClick={clearSummary} className="cursor-pointer rounded-md border border-bad px-3 py-1 text-sm font-semibold text-bad hover:bg-bad/10">
                    Yes, clear
                  </button>
                  <button onClick={() => setConfirmClear(false)} className="cursor-pointer rounded-md border border-line px-3 py-1 text-sm hover:text-accent">
                    Cancel
                  </button>
                </>
              ) : (
                <button onClick={() => setConfirmClear(true)} className="cursor-pointer rounded-md border border-line px-3 py-1 text-sm text-muted hover:border-bad hover:text-bad">
                  🗑 Clear summary
                </button>
              )}
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-good/40 bg-good/10 p-3">
              <div className="mb-1 font-semibold text-good">✓ Got these</div>
              {summary.got.length ? (
                <ul className="space-y-1 text-base">
                  {summary.got.map(([k, r]) => (
                    <li key={k} className="flex justify-between gap-3">
                      <span>{labelOf(k)}</span>
                      <span className="shrink-0 text-muted">{r.right} of {r.right} right</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Nothing yet with every question right the first time. Keep going!</p>
              )}
            </div>
            <div className="rounded-lg border border-bad/40 bg-bad/10 p-3">
              <div className="mb-1 font-semibold text-bad">↻ Practice more</div>
              {summary.work.length ? (
                <ul className="space-y-1 text-base">
                  {summary.work.map(([k, r]) => (
                    <li key={k} className="flex justify-between gap-3">
                      <span>{labelOf(k)}</span>
                      <span className="shrink-0 text-muted">{r.right} of {r.right + r.missed} right</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Nothing missed this session. Nice work!</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {summary.work.length > 0 && (
              <button
                onClick={() => { applyFocus(summary.work.map(([k]) => k)); setShowSummary(false) }}
                className="cursor-pointer rounded-md border border-accent px-3 py-1 font-semibold text-accent hover:bg-accent/10"
              >
                Practice only the topics I missed
              </button>
            )}
            <p className="text-xs text-muted">
              “Missed” means a wrong pick or opening the worked solution. Kept on this device only; a new session starts after 3 hours
              away, or when you clear it.
            </p>
          </div>
        </div>
      )}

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

/** each formula, what every letter means, and the topic page that proves it */
function Formula({ card }: { card: FormulaCard }) {
  return (
    <div className="anim-rise mt-6 rounded-xl border border-side-c/40 bg-side-c/5 p-4 sm:p-5">
      <div className="mb-3 text-xs font-bold tracking-wider text-side-c uppercase">Formula</div>
      <div className="space-y-3">
        {card.formulas.map((f, i) => (
          <div key={i} className="math max-w-full overflow-x-auto pr-[0.25em] text-xl">{rootify(f, true)}</div>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {card.vars.map(([sym, meaning], i) => (
          <div key={i} className="contents">
            <dt className="math text-lg font-semibold text-ink">{rootify(sym, true)}</dt>
            <dd className="self-center text-muted">{rootify(meaning, true)}</dd>
          </div>
        ))}
      </dl>
      {card.learn && (
        <p className="mt-4 text-sm text-muted">
          Learn it first: <Link to={`/${card.learn.slug}`} className="text-accent underline">{card.learn.title}</Link>{card.inToolbox ? '. The proof is in the toolbox at the bottom of the unit’s practice page.' : ', where the formula is proved.'}
        </p>
      )}
    </div>
  )
}

/** the worked solution, one step at a time: a student can try the rest before looking (or show every step at once) */
function Solution({ lines }: { lines: { math: ReactNode; note?: ReactNode }[] }) {
  const [shown, setShown] = useState(1)
  const n = Math.min(shown, lines.length)
  return (
    <div className="mt-6 border-t border-line pt-6">
      <ol className="space-y-5">
        {lines.slice(0, n).map((l, i) => (
          <li key={i} className="anim-rise border-l-2 border-side-c/50 pl-5">
            <div className="math overflow-x-auto pr-[0.25em] text-xl leading-relaxed">{rootify(l.math, true)}</div>
            {l.note && <div className="mt-1 text-sm text-muted">{rootify(l.note, true)}</div>}
          </li>
        ))}
      </ol>
      {n < lines.length && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={() => setShown(n + 1)}>
            Show next step ({n + 1} of {lines.length})
          </Button>
          <button onClick={() => setShown(lines.length)} className="cursor-pointer text-sm text-muted underline hover:text-ink">
            Show all steps
          </button>
          <span className="text-sm text-muted">Try the next step yourself first.</span>
        </div>
      )}
    </div>
  )
}

/** one practice session's results by question type */
type Session = { at: number; res: Record<string, { right: number; missed: number }> }
const SESSION_GAP = 3 * 60 * 60 * 1000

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
