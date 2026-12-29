/* oxlint-disable react/only-export-components -- small notation helpers shared by the question files */
import { Children, isValidElement, type ReactNode } from 'react'
import { FracNum } from '../components/ui'
import type { Rng } from '../lib/rng'
import { choose, type Choice } from './types'

/** A number the way a textbook writes it: real minus sign, at most `d` decimals, no trailing zeros. */
export function nm(x: number, d = 2): string {
  const r = Math.round(x * 10 ** d) / 10 ** d
  const s = d > 0 ? Math.abs(r).toFixed(d).replace(/\.?0+$/, '') : Math.abs(r).toFixed(0)
  return r < 0 && s !== '0' ? `−${s}` : s
}
/** Money: $1,234.56 */
export const money = (x: number) => `$${x.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const M = ({ children }: { children: ReactNode }) => <span className="math text-xl">{children}</span>
/** Math on its own large line inside a prompt. */
export const Big = ({ children }: { children: ReactNode }) => <span className="math my-3 block text-2xl">{children}</span>

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺', n: 'ⁿ', t: 'ᵗ', x: 'ˣ' }
/** subscripts for chemical formulas: H₂O */
export const subs = (n: number | string) => String(n).split('').map((c) => (c >= '0' && c <= '9' ? '₀₁₂₃₄₅₆₇₈₉'[Number(c)] : c)).join('')
export const sup = (n: number | string) => String(n).replace('−', '-').split('').map((c) => SUP[c] ?? c).join('')

/** A sum of terms, e.g. [[2,'x²'],[-3,'x'],[1,'']] → 2x² − 3x + 1. Zero terms are dropped, 1x shows as x. */
export function Terms({ t }: { t: [number, ReactNode][] }) {
  const list = t.filter(([k]) => k !== 0)
  if (!list.length) return <>0</>
  return (
    <>
      {list.map(([k, body], i) => {
        const a = Math.abs(k)
        const coef = body !== '' && a === 1 ? '' : nm(a, 4)
        return (
          <span key={i}>
            {i === 0 ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + '}
            {coef}
            {body}
          </span>
        )
      })}
    </>
  )
}
/** ax² + bx + c in a variable */
export const Quad = ({ a, b, c, v = 'x' }: { a: number; b: number; c: number; v?: string }) => <Terms t={[[a, `${v}²`], [b, v], [c, '']]} />
/** x − 3 without brackets */
export const shift = (v: string, h: number) => (h === 0 ? v : h > 0 ? `${v} − ${h}` : `${v} + ${-h}`)
/** " + 4", " − 4", or nothing */
export const plus = (c: number) => (c === 0 ? '' : c > 0 ? ` + ${nm(c, 4)}` : ` − ${nm(-c, 4)}`)
export const Fr = FracNum

/** Choices for a numeric answer: keys are the rounded value, so two wrong answers that land on the same number merge. */
export function numChoices(rng: Rng, value: number, wrong: [number, ReactNode][], show: (x: number) => ReactNode, spread = () => (value === 0 ? rng.int(1, 5) * (rng.chance(0.5) ? 1 : -1) : value * (1 + (rng.int(1, 4) * (rng.chance(0.5) ? 1 : -1)) / 10))): Choice[] {
  const key = (x: number) => `n:${(Math.round(x * 100) / 100).toFixed(2)}`
  return choose(
    rng,
    { key: key(value), content: show(value) },
    wrong.filter(([w]) => Number.isFinite(w)).map(([w, hint]) => ({ key: key(w), content: show(w), hint })),
    () => {
      const w = spread()
      return { key: key(w), content: show(w), hint: 'Work through it again one step at a time, or open the worked solution.' }
    },
  )
}

/** Same numbers, same order, with a small tolerance. */
export const close = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b))

/** Drops a leading "Step 2:" from a step's question, whether it is a plain string or JSX built from pieces. */
export function stripStep(ask: ReactNode): ReactNode {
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
