import type { ReactNode } from 'react'
import type { Rng } from '../lib/rng'

/** One answer button. `key` is a canonical string used to drop duplicate answers. */
export type Choice = { key: string; content: ReactNode; correct?: boolean; hint?: ReactNode }

/** One question can have several steps (e.g. each line of a proof). Single-answer questions have one step. */
export type PStep = {
  ask?: ReactNode
  choices: Choice[]
  /** shown once this step is answered (e.g. the proof line that was chosen) */
  show?: ReactNode
}

export type Line = { math: ReactNode; note?: ReactNode }

export type Problem = {
  prompt: ReactNode
  steps: PStep[]
  solution: Line[]
  /** a picture next to the question; `done` is true once solved or the solution is open */
  visual?: (done: boolean) => ReactNode
  /** hide `visual` behind a 'Show …' button (named by this word) until the question is done: the student sketches it first */
  hint?: 'diagram' | 'graph' | 'unit circle'
  /** a graph the student can open with the Show graph button (for questions that give only an equation) */
  graph?: () => ReactNode
  /** used by the automatic test: returns an error message, or null when the question is right */
  check?: () => string | null
}

export type Kind = {
  id: string
  label: string
  group: string
  make: (rng: Rng) => Problem
  /**
   * Practice is test-style: a student answers only what the question asks for, with no hints. The last step always
   * counts; list the other answer steps here (0-based), or 'all' when every step is part of the answer (a proof).
   * The other steps are setup work: they stay in the worked solution.
   */
  test?: 'all' | number[]
}

/** Correct answer + wrong answers, duplicates removed, topped up with fillers, shuffled. */
export function choose(rng: Rng, correct: Omit<Choice, 'correct'>, wrong: Choice[], fill: () => Choice = () => wrong[0], n = 4): Choice[] {
  const out: Choice[] = [{ ...correct, correct: true }]
  // two choices may never look the same: compare keys, and the text too when the content is plain text
  const txt = (c: { key: string; content: unknown }) => (typeof c.content === 'string' ? `text:${c.content}` : c.key)
  const seen = new Set([correct.key, txt(correct)])
  const add = (c: Choice) => {
    if (out.length < n && !seen.has(c.key) && !seen.has(txt(c))) {
      seen.add(c.key)
      seen.add(txt(c))
      out.push({ ...c, correct: false })
    }
  }
  wrong.forEach(add)
  for (let tries = 0; out.length < n && tries < 40; tries++) add(fill())
  return rng.shuffle(out)
}

/** Shared checks for the automatic test. */
export function checkChoices(steps: PStep[]): string | null {
  for (const [i, s] of steps.entries()) {
    if (s.choices.length < 3) return `step ${i + 1}: only ${s.choices.length} choices`
    if (s.choices.filter((c) => c.correct).length !== 1) return `step ${i + 1}: not exactly one correct choice`
    if (new Set(s.choices.map((c) => c.key)).size !== s.choices.length) return `step ${i + 1}: duplicate choices`
  }
  return null
}
