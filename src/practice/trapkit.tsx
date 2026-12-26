/* oxlint-disable react/only-export-components -- small helpers shared by the "Test traps" question files */
import type { ReactNode } from 'react'
import type { Rng } from '../lib/rng'
import { Eqn, prob, tx } from './kit'
import type { Kind, Problem, PStep } from './types'

/**
 * "Test traps": questions built around one mistake that costs marks on tests. Each has a `why` (what the trap is, printed
 * on the last page of a worksheet), a wrong choice that falls for it, and an independent check of the right answer.
 * A trap is added to worksheets that include any type in `trapFor`.
 */
export const T = (prompt: ReactNode, step: PStep, solution: [string | ReactNode, string?][], why: string, ok: boolean, more: Partial<Problem> = {}): Problem =>
  prob(prompt, [step], solution, () => (ok ? null : 'the answer fails its check'), { trap: tx(why), ...more })

/** id, picker label (it must not give the trap away), the trap's name (for the worksheet checklist), the types it goes with */
export const trap = (id: string, label: string, name: string, trapFor: string[], make: (rng: Rng) => Problem): Kind => ({
  id, label, group: 'Test traps', methods: [name], trapFor, make: (rng) => ({ ...make(rng), method: name }),
})

/** an instruction with an equation on its own line */
export const Do = ({ say, eq, then }: { say: string; eq: string; then?: string }) => <>{say} <Eqn s={eq} />{then && <> {then}</>}</>

export const rad = (d: number) => (d * Math.PI) / 180
export const deg = (r: number) => (r * 180) / Math.PI
/** rounded to d decimals, as a number */
export const rnd = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d
/** draw until `good` accepts it */
export function draw<X>(make: () => X, good: (x: X) => boolean): X {
  for (;;) {
    const x = make()
    if (good(x)) return x
  }
}
