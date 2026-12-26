/* oxlint-disable react/only-export-components -- small helpers shared by the question files */
import type { ReactNode } from 'react'
import { FracNum } from '../components/ui'
import { gcd } from '../lib/math'
import type { Rng } from '../lib/rng'
import { nm } from './fmt'
import { checkChoices, choose, type Line, type Problem, type PStep } from './types'

/**
 * Helpers every question file can use. `kit.tsx` builds on these with a short text notation for math; files that write
 * their math as JSX import from here directly.
 */

/** A question whose check covers its answer choices, plus `extra`, the question's own check of the math. */
export const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: Problem['visual']): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
/** the line of working that appears once a step is answered */
export const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>

/** a random whole number that isn't 0 (or any number in `avoid`) */
export const nz = (rng: Rng, lo: number, hi: number, avoid: number[] = []): number => {
  for (;;) {
    const v = rng.int(lo, hi)
    if (v !== 0 && !avoid.includes(v)) return v
  }
}
/** a negative number in brackets, for substituting */
export const par = (x: number, d = 2) => (x < 0 ? `(${nm(x, d)})` : nm(x, d))
export const rad = (d: number) => (d * Math.PI) / 180
export const deg = (r: number) => (r * 180) / Math.PI

/** a fraction as [top, bottom] */
export type Q = [number, number]
export const red = ([p, q]: Q): Q => {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(Math.abs(p), q) || 1
  return [p / g, q / g]
}
/** a reduced fraction on screen, stacked, with its minus sign in front */
export const QN = ({ x }: { x: Q }) => {
  const [p, q] = red(x)
  return q === 1 ? <>{nm(p)}</> : <>{p < 0 && '−'}<FracNum n={Math.abs(p)} d={q} /></>
}

/** a step whose answers are plain text */
export const one = (rng: Rng, ask: ReactNode, right: string, wrong: [string, ReactNode][], show?: ReactNode): PStep => ({
  ask,
  choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))),
  show,
})
/** a question from a fixed list of facts */
export type Fact = { q: ReactNode; a: string; wrong: [string, string][]; why: string }
export const bank = (list: Fact[]) => (rng: Rng): Problem => {
  const it = rng.pick(list)
  return prob(<>{it.q}</>, [one(rng, 'Choose one:', it.a, it.wrong)], [{ math: <>{it.a}</>, note: it.why }])
}
