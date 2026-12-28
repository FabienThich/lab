import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { noteAnswer } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { load, save } from '../lib/storage'
import { stripStep } from '../practice/fmt'
import { FORMULAS } from '../practice/formulas'
import type { Choice, Kind } from '../practice/types'
import { PROOF_OF } from '../proofs/links'
import { AskList, AssignmentCard, Bar, Formula, RoundBar, Solution, SummaryPanel, WarmupBar, WarmupDone, WhyWrong } from './PracticePanels'
import { pickOne, randomSeed, useRound, useSession } from './practiceState'
import { TopicPicker } from './TopicPicker'
import { Button, rootify } from './ui'

/** math has no rounds */
const NONE: string[] = []

type Assignment = { topics: string[]; goal: number }

/** a short set started from a lesson: like an assignment, but nobody assigned it and it isn't saved */
type Warmup = { goal: number; from: ReactNode }
/** a fixed list of questions in order (mistakes, test plan): no topic picker, and it ends */
type Run = {
  codes: string[]
  /** how many are already finished (a set picked up again) */
  start?: number
  /** the first time a question is solved or its solution is opened */
  onAnswer?: (right: boolean) => void
  /** how many questions are finished or skipped */
  onProgress?: (done: number) => void
  /** shown when the list is finished */
  end: ReactNode
}
const parse = (code: string) => {
  const [kind, seed] = code.split('.')
  return { kind, seed: Number(seed) }
}

/**
 * Unlimited practice, test-style: pick question types to focus on, answer what each question asks for (no hints),
 * then open an animated worked solution that shows every step. Every question has a code (e.g. "conj.48213") that
 * always rebuilds the same question, so a teacher can project one or a student can share one.
 */
export function PracticeSet({ slug, kinds, minimal = false, assignment, warmup, pick: picked, run, rounds = false, onEmpty }: {
  slug: string
  kinds: Kind[]
  minimal?: boolean
  assignment?: Assignment
  warmup?: Warmup
  /** question types ticked to start with */
  pick?: string[]
  run?: Run
  rounds?: boolean
  onEmpty?: (empty: boolean) => void
}) {
  // every visit starts on the first category (or the topics a link picked), so students aren't hit with every type at once
  const [focus, setFocus] = useState<string[]>(() => run?.codes.map((c) => parse(c).kind) ?? assignment?.topics ?? (picked?.length ? picked : undefined) ?? kinds.filter((k) => k.group === kinds[0].group).map((k) => k.id))
  /** no topics ticked: the question is hidden until one is picked */
  const empty = focus.length === 0
  useEffect(() => onEmpty?.(empty), [onEmpty, empty])
  // Questions solved (for an assignment or a warm-up), and the codes the student needed help with (wrong first try, or
  // opened the solution). An assignment's progress and the tutor list are kept on this device only.
  const assignKey = assignment && `lab.assignment.${slug}.${assignment.topics.join(',')}.${assignment.goal}`
  const [doneCount, setDoneCount] = useState(() => load<{ done: number }>(assignKey)?.done ?? 0)
  const [struggled, setStruggled] = useState<string[]>(() => load<{ struggled: string[] }>(assignKey)?.struggled ?? [])
  useEffect(() => save(assignKey, { done: doneCount, struggled }), [assignKey, doneCount, struggled])
  /** questions the student flagged to ask the tutor about */
  const [askList, setAskList] = useState<string[]>(() => load<string[]>(`lab.ask.${slug}`) ?? [])
  const { summary, record, clear } = useSession(slug, kinds)
  const [showSummary, setShowSummary] = useState(false)
  useEffect(() => save(`lab.ask.${slug}`, askList), [slug, askList])
  /** place in a fixed list of questions */
  const [pos, setPos] = useState(run?.start ?? 0)
  const runDone = !!run && pos >= run.codes.length
  const [code, setCode] = useState(() => run
    ? parse(run.codes[Math.min(pos, run.codes.length - 1)])
    : { kind: pickOne(focus), seed: randomSeed() })
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [missed, setMissed] = useState(false)
  /** every answer tried on this question, for "why it was wrong" at the end */
  const [picks, setPicks] = useState<Choice[]>([])
  const [showSol, setShowSol] = useState(false)
  const [showFormula, setShowFormula] = useState(false)
  const [showGraph, setShowGraph] = useState(false)
  const [typed, setTyped] = useState('')

  const round = useRound(slug, kinds, rounds ? focus : NONE)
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

  /** the warm-up's goal is reached and the student chose to keep going: no more progress bar */
  const [extra, setExtra] = useState(false)
  const warmupDone = !!warmup && !extra && solved && doneCount >= warmup.goal

  const reset = (next: { kind: string; seed: number }) => {
    if (warmupDone) setExtra(true)
    setCode(next)
    setStep(0)
    setWrong([])
    setMissed(false)
    setPicks([])
    setShowSol(false)
    setShowGraph(false)
    setShowFormula(false)
  }
  const thisCode = `${code.kind}.${code.seed}`
  /** save this question's result for its type (once per question): the mistakes that come back and the test plan use it */
  const noted = useRef('')
  const note = (right: boolean) => {
    if (noted.current === thisCode) return
    noted.current = thisCode
    noteAnswer(code.kind, right)
  }
  /** a fixed list hears about each question once, when it is solved or its solution is opened */
  const told = useRef('')
  const inRun = !!run && !runDone && run.codes[pos] === thisCode
  const tellRun = (tried: Choice[], opened: boolean) => {
    if (!inRun || told.current === `${pos}`) return
    told.current = `${pos}`
    run.onAnswer?.(!opened && tried.every((c) => c.correct))
    run.onProgress?.(pos + 1)
  }
  const noteStruggle = () => setStruggled((l) => (l.includes(thisCode) ? l : [...l, thisCode]))
  const openSolution = () => {
    if (!showSol) {
      round.count(kind, code.seed)
      if (!solved) {
        note(false)
        tellRun(picks, true)
      }
    }
    setShowSol(!showSol)
  }
  const nextQuestion = () => {
    if (run) {
      if (!inRun && !runDone) return reset(parse(run.codes[pos])) // back from a question opened from the tutor list
      const to = Math.min(pos + 1, run.codes.length)
      run.onProgress?.(to)
      setPos(to)
      if (to < run.codes.length) reset(parse(run.codes[to]))
      return
    }
    // skipped after a wrong pick or after opening the solution: that counts as missed (an untouched skip doesn't count)
    if (!solved && (missed || showSol)) record(thisCode, false)
    if (missed || showSol) noteStruggle()
    reset(round.next(focus))
  }
  const flagged = askList.includes(thisCode)

  // The question always matches the picker: unticking its type moves straight to a question from the chosen types.
  const applyFocus = (next: string[], curKind = code.kind) => {
    setFocus(next)
    if (!next.length || next.includes(curKind)) return { next, kind: curKind }
    const kind = pickOne(next)
    reset({ kind, seed: randomSeed() })
    return { next, kind }
  }
  const pick = (key: string, correct: boolean) => {
    if (solved || wrong.includes(key)) return
    const tried = [...picks, current!.choices.find((c) => c.key === key)!]
    setPicks(tried)
    if (!correct) {
      note(false)
      setWrong([...wrong, key])
      setMissed(true)
      return
    }
    setWrong([])
    setStep(step + 1)
    if (step + 1 >= order.length) {
      round.count(kind, code.seed)
      note(!missed && !showSol)
      tellRun(tried, false)
      record(thisCode, !missed && !showSol)
      setDoneCount((n) => n + 1)
      if (missed || showSol) noteStruggle()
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

  const labelOf = (id: string) => {
    const k = kinds.find((x) => x.id === id)
    return k ? `${k.group} · ${k.label}` : id
  }
  const done = solved || showSol
  const codeEntry = (where: string) => (
    <span className={`items-center gap-1 ${where}`}>
      <input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && goTo()}
        placeholder="enter a code"
        aria-label="Question code"
        className="w-32 rounded-md border border-line bg-page px-2 py-1 font-mono text-ink"
      />
      <button onClick={goTo} className="cursor-pointer rounded-md border border-line px-2 py-1 hover:text-ink">
        Go
      </button>
    </span>
  )
  // the picture on the right: a question's own visual, or its Show-graph graph. A hint picture stays hidden (with a
  // placeholder holding its place) until asked for or solved
  const pic = problem.visual ?? (problem.graph ? () => problem.graph!() : undefined)
  const picHint = problem.visual ? problem.hint : problem.graph ? 'graph' : undefined
  const showVisual = !!pic && (!picHint || showGraph || done)

  return (
    <div className="space-y-4">
      {assignment && <AssignmentCard goal={assignment.goal} solved={doneCount} struggled={struggled} onRestart={() => { setDoneCount(0); setStruggled([]) }} />}
      {warmup && !extra && <WarmupBar goal={warmup.goal} solved={doneCount} />}
      {run && run.codes.length > 1 && !runDone && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>Question {pos + 1} of {run.codes.length}</span>
          <Bar part={pos} of={run.codes.length} />
        </div>
      )}
      {runDone && run.end}

      {!run && (
        <TopicPicker slug={slug} kinds={kinds} focus={focus} current={code.kind} applyFocus={applyFocus} hidden={minimal} codeEntry={codeEntry('flex')} codeMsg={codeMsg} />
      )}

      {empty && <p className="rounded-xl border-2 border-dashed border-line px-4 py-8 text-center text-muted">Pick a topic above to get a question.</p>}

      {/* the question */}
      <div key={`${code.kind}.${code.seed}`} hidden={empty || runDone} className="anim-rise rounded-xl border border-line bg-panel-2 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-bold tracking-wider text-accent uppercase">{kind.label}</span>
          <span>
            question code{' '}
            <strong className="font-mono text-ink">
              {kind.id}.{code.seed}
            </strong>
          </span>
          {!run && codeEntry('ml-auto hidden sm:flex')}
          {codeMsg && <span className="hidden w-full text-right text-bad sm:block">{codeMsg}</span>}
        </div>
        {round.size > 0 && <RoundBar round={round} />}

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
            {warmupDone && <WarmupDone goal={warmup.goal} from={warmup.from} />}
            {done && <WhyWrong picks={picks} />}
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
          <Button onClick={nextQuestion}>{!solved ? 'Skip →' : warmupDone ? 'Keep going →' : run && pos + 1 >= run.codes.length ? 'Finish →' : 'Next question →'}</Button>
          <Button variant="secondary" onClick={openSolution}>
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
          {summary && (
            <div className="sm:ml-auto">
              <Button variant="secondary" onClick={() => setShowSummary(!showSummary)}>
                {showSummary ? 'Hide my summary' : '📋 My summary'}
              </Button>
            </div>
          )}
        </div>

        {showFormula && FORMULAS[kind.id] && <Formula card={FORMULAS[kind.id]} proof={PROOF_OF[kind.id]} />}

        {showSol && <Solution key={thisCode} lines={problem.solution} />}
      </div>

      {summary && showSummary && !empty && (
        <SummaryPanel
          summary={summary}
          labelOf={labelOf}
          onClear={() => { clear(); setShowSummary(false) }}
          onPracticeMissed={() => { applyFocus(summary.work.map(([k]) => k)); setShowSummary(false) }}
        />
      )}

      {askList.length > 0 && (
        <AskList
          codes={askList}
          onOpen={(c) => { if (empty) setFocus([c.kind]); reset(c) }}
          onRemove={(c) => setAskList((l) => l.filter((x) => x !== c))}
          onClear={() => setAskList([])}
        />
      )}
    </div>
  )
}
