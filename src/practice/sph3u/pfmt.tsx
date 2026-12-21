/* oxlint-disable react/only-export-components -- formatting helpers for physics practice */
import { Frac } from '../../components/ui'
import type { ReactNode } from 'react'
import type { Rng } from '../../lib/rng'
import { sup } from '../fmt'
import { choose, type Choice } from '../types'

/* Physics number style (SPH3U answer keys): round to significant figures, and switch to scientific notation when the
   whole number would hide how many figures count (60 s with 2 figures is written 6.0 × 10¹ s). */

/** x to n significant figures, as text with a real minus sign */
export function sf(x: number, n = 2): string {
  if (!Number.isFinite(x)) return 'NaN'
  if (Math.abs(x) < 1e-12) return '0'
  const neg = x < 0
  const a = Math.abs(x)
  let e = Math.floor(Math.log10(a))
  let m = Number((a / 10 ** e).toFixed(n - 1))
  if (m >= 10) {
    m /= 10
    e++
  }
  let s: string
  if (e >= n - 1) {
    const whole = String(Math.round(m * 10 ** e))
    // trailing zeros past the last significant figure are ambiguous: use scientific notation
    s = e > n - 1 || whole.endsWith('0') ? (e === 0 ? m.toFixed(n - 1) : `${m.toFixed(n - 1)} × 10${sup(e)}`) : whole
  } else s = (m * 10 ** e).toFixed(n - 1 - e)
  return (neg ? '−' : '') + s
}

/** a pair of opposite directions, the first one positive */
export type Axis = { pos: string; neg: string }
export const EW: Axis = { pos: 'E', neg: 'W' }
export const NS: Axis = { pos: 'N', neg: 'S' }
export const UD: Axis = { pos: 'up', neg: 'down' }
export const FB: Axis = { pos: 'forward', neg: 'backward' }

/** a signed vector quantity in words: −25 m → "25 m [W]" (0 has no direction) */
export const vq = (x: number, unit: string, ax: Axis, n = 2) => (Math.abs(x) < 1e-9 ? `0 ${unit}` : `${sf(Math.abs(x), n)} ${unit} [${x > 0 ? ax.pos : ax.neg}]`)
/** a scalar quantity: "25 m" */
export const sq = (x: number, unit: string, n = 2) => `${sf(x, n)} ${unit}`

/** choices that are plain text, never two that read the same */
export function textChoices(rng: Rng, right: string, wrong: [string, ReactNode][], fill?: () => [string, ReactNode]): Choice[] {
  return choose(
    rng,
    { key: right, content: right },
    wrong.filter(([w]) => w !== right && !w.includes('NaN')).map(([w, hint]) => ({ key: w, content: w, hint })),
    fill ? () => { const [w, hint] = fill(); return { key: w, content: w, hint } } : undefined,
  )
}

/** a nearby wrong value: the right one off by 10–40 % */
export const nearby = (rng: Rng, x: number) => x * (1 + (rng.int(1, 4) * (rng.chance(0.5) ? 1 : -1)) / 10)

export const Sub = ({ children }: { children: ReactNode }) => <sub className="text-[0.7em]">{children}</sub>

/* Unit conversion by multiplying by 1: each factor is a fraction whose top and bottom are equal (1 km over 1000 m), and
   units that appear on top and on the bottom cancel (struck through). */
type Part = [string, string] // [number, unit]
const Unit = ({ u, gone }: { u: string; gone: boolean }) => (gone ? <span className="line-through decoration-hi decoration-2">{u}</span> : <>{u}</>)
/** start: [number, top unit, bottom unit] (bottom '' for a plain quantity like 3.0 min); factors: [top, bottom] pairs */
export function Conv({ start, factors, result }: { start: [string, string, string]; factors: [Part, Part][]; result: ReactNode }) {
  const tops = [start[1], ...factors.map(([t]) => t[1])]
  const bots = [start[2], ...factors.map(([, b]) => b[1])].filter(Boolean)
  // a unit cancels as many times as it appears on both sides
  const left = new Map<string, number>()
  for (const u of tops) left.set(u, (left.get(u) ?? 0) + 1)
  const cancel = new Map<string, number>()
  for (const u of bots) if ((left.get(u) ?? 0) > (cancel.get(u) ?? 0)) cancel.set(u, (cancel.get(u) ?? 0) + 1)
  const usedTop = new Map<string, number>(), usedBot = new Map<string, number>()
  const strike = (u: string, used: Map<string, number>) => {
    const n = used.get(u) ?? 0
    used.set(u, n + 1)
    return n < (cancel.get(u) ?? 0)
  }
  const part = ([n, u]: Part, used: Map<string, number>) => <>{n} <Unit u={u} gone={strike(u, used)} /></>
  const first = start[2] ? <Frac n={part([start[0], start[1]], usedTop)} d={part(['1', start[2]], usedBot)} /> : part([start[0], start[1]], usedTop)
  return (
    <>
      {first}
      {factors.map(([t, b], i) => <span key={i}> × <Frac n={part(t, usedTop)} d={part(b, usedBot)} /></span>)} = {result}
    </>
  )
}

/** a given value: significant figures, but a round number stays plain (20 m/s, not 2.0 × 10¹ m/s) */
export const gv = (x: number, n = 2) => {
  const s = sf(x, n)
  return s.includes('×') ? String(x).replace('-', '−') : s
}
