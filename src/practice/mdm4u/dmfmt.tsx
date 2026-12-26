/* oxlint-disable react/only-export-components -- small helpers shared by the MDM4U question files */
import type { ReactNode } from 'react'
import { FracNum } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { choose, type Choice } from '../types'

export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
export const nPr = (n: number, r: number) => (r > n || r < 0 ? 0 : fact(n) / fact(n - r))
export const nCr = (n: number, r: number) => {
  if (r < 0 || r > n) return 0
  let c = 1
  for (let i = 1; i <= r; i++) c = (c * (n - r + i)) / i
  return Math.round(c)
}
/** ₙCᵣ, written with small letters */
export const C = ({ n, r }: { n: number | string; r: number | string }) => <><sub className="text-[0.7em]">{n}</sub>C<sub className="text-[0.7em]">{r}</sub></>
/** a whole number with thousands separators: 3,628,800 */
export const big = (x: number) => Math.round(x).toLocaleString('en-CA')

/** whole-number answers */
export function intChoices(rng: Rng, right: number, wrong: [number, ReactNode][]): Choice[] {
  const c = (x: number, hint?: ReactNode): Choice => ({ key: `i:${Math.round(x)}`, content: big(x), hint })
  return choose(rng, c(right), wrong.filter(([w]) => Number.isFinite(w) && w > 0 && Math.round(w) === w).map(([w, h]) => c(w, h)),
    () => c(Math.max(1, Math.round(right * (1 + rng.pick([-0.5, -0.25, 0.25, 0.5, 1])))), 'Recount.'))
}

/** probabilities as reduced fractions */
const fkey = (n: number, d: number) => { const g = gcd(n, d) || 1; return `f:${n / g}/${d / g}` }
export const fchoice = (n: number, d: number, hint?: ReactNode): Choice => ({ key: fkey(n, d), content: <FracNum n={n} d={d} />, hint })
export function fracChoices(rng: Rng, [n, d]: [number, number], wrong: [number, number, ReactNode][]): Choice[] {
  return choose(rng, fchoice(n, d), wrong.filter(([a, b]) => b > 0 && a >= 0 && Number.isInteger(a) && Number.isInteger(b)).map(([a, b, h]) => fchoice(a, b, h)),
    () => fchoice(Math.max(1, n + rng.pick([-2, -1, 1, 2, 3])), d, 'Recount the favourable outcomes.'))
}

/** decimals (probabilities to 4 places, or other values to `dp` places) */
export function decChoices(rng: Rng, v: number, wrong: [number, ReactNode][], dp = 4, show: (x: number) => ReactNode = (x) => x.toFixed(dp)): Choice[] {
  const key = (x: number) => `d:${x.toFixed(dp)}`
  const c = (x: number, hint?: ReactNode): Choice => ({ key: key(x), content: show(x), hint })
  return choose(rng, c(v), wrong.filter(([w]) => Number.isFinite(w) && w >= 0).map(([w, h]) => c(w, h)),
    () => c(Math.abs(v * (1 + rng.pick([-0.4, -0.2, 0.2, 0.4, 0.6]))) || 0.5, 'Recalculate.'))
}

export const money = (x: number) => `${x < 0 ? '−' : ''}$${Math.abs(x).toFixed(2)}`

/** standard normal: percent below z */
export function phi(z: number) {
  const x = Math.abs(z) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return z >= 0 ? 0.5 + erf / 2 : 0.5 - erf / 2
}
