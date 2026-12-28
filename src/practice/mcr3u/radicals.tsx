/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { deg, rad, showLine } from '../common'
import { exactValue, isSimplest, lineError, sameValue } from '../exactText'
import { nm } from '../fmt'
import { Eqn, prob, tx } from '../kit'
import { choose, type Choice, type Kind, type PStep, type Problem } from '../types'
import { QN, quadOf, surd } from './trigextra'

/* Exact answers with radicals: a point on the terminal arm whose r is irrational, and exact values whose denominator must
   be rationalized. Math is written in the short notation of kit.tsx, and every check reads that same text (exactText.ts). */

/** o√i, leaving out a 1 */
const rt = (o: number, i: number) => (i === 1 ? `${o}` : o === 1 ? `√${i}` : `${o}√${i}`)
const over = (neg: boolean, top: string, bottom: string) => `${neg ? '−' : ''}${bottom === '1' ? top : `{${top}|${bottom}}`}`
/** a = b = c, without repeating a side that looks the same */
const chain = (...xs: string[]) => xs.filter((x, i) => x !== xs[i - 1]).join(' = ')

/* =================== choices =================== */
/** An answer has one or more parts (sin, cos and tan together). `form`: equal to the answer, but not in the form asked for. */
type Option = { parts: string[]; hint: string; form?: boolean }
type Made = { step: PStep; check: () => string | null }
function exactStep(rng: Rng, ask: ReactNode, right: string[], options: Option[], names: string[] = [], show?: ReactNode): Made {
  const draw = (parts: string[]): ReactNode => (names.length
    ? <>{parts.map((p, i) => <span key={i} className="inline-block whitespace-nowrap">{names[i]} = {tx(p)}{i < parts.length - 1 && <>,&nbsp;&nbsp;</>}</span>)}</>
    : tx(parts[0]))
  const val = (parts: string[]) => parts.map((p) => exactValue(p))
  const same = (a: number[], b: number[]) => a.every((x, i) => sameValue(x, b[i]))
  const unfinished = (parts: string[]) => parts.some((p) => !isSimplest(p))
  const want = val(right), seen = [want], used: Option[] = []
  for (const o of options) {
    const v = val(o.parts)
    if (o.form ? !same(v, want) || !unfinished(o.parts) : seen.some((x) => same(x, v))) continue // a "mistake" that happens to be right
    if (!o.form) seen.push(v)
    used.push(o)
  }
  const key = (parts: string[]) => parts.join('; ')
  const choices = choose(rng, { key: key(right), content: draw(right) }, used.map((o): Choice => ({ key: key(o.parts), content: draw(o.parts), hint: tx(o.hint) })))
  return {
    step: { ask, choices, show },
    check: () => {
      if (choices.length !== 4) return `only ${choices.length} choices for ${key(right)}`
      if (unfinished(right)) return `the answer ${key(right)} isn't in simplest form`
      for (const c of choices.filter((x) => !x.correct)) {
        const o = used.find((x) => key(x.parts) === c.key)!, equal = same(val(o.parts), want)
        if (equal !== !!o.form) return `wrong choice ${c.key} ${equal ? 'equals' : 'should equal'} the answer`
        if (o.form && !unfinished(o.parts)) return `${c.key} is a finished answer`
      }
      return null
    },
  }
}

/* =================== 1. A point on the terminal arm, r irrational =================== */
const POINTS: { easy: [number, number][]; simplifies: [number, number][] } = { easy: [], simplifies: [] }
for (let x = 1; x <= 12; x++) for (let y = 1; y <= 12; y++) {
  const [o, i] = surd(x * x + y * y)
  if (i > 1) POINTS[o > 1 ? 'simplifies' : 'easy'].push([x, y])
}

/** the sketch a student draws: the arm in its quadrant, the triangle to the x-axis, β and θ (not to scale) */
function ArmSketch({ x, y, beta, theta, exact, done }: { x: number; y: number; beta: number; theta: number; exact: boolean; done: boolean }) {
  const cx = 150, cy = 120, k = 82 / Math.max(Math.abs(x), Math.abs(y))
  const px = cx + Math.sign(x) * Math.max(40, Math.abs(x) * k), py = cy - Math.sign(y) * Math.max(40, Math.abs(y) * k)
  const drawn = (Math.atan2(cy - py, px - cx) * 180) / Math.PI, t = (drawn + 360) % 360
  const at = (d: number, r: number) => `${cx + r * Math.cos(rad(d))},${cy - r * Math.sin(rad(d))}`
  const axis = x > 0 ? (y > 0 ? 0 : 360) : 180
  const text = { textAnchor: 'middle' as const, fontSize: 14, fontWeight: 700, paintOrder: 'stroke' as const, stroke: 'var(--color-panel-2)', strokeWidth: 3.5 }
  const eq = exact ? '=' : '≈'
  return (
    <svg viewBox="0 0 300 270" role="img" aria-label={`Sketch of the terminal arm through (${nm(x)}, ${nm(y)})`}>
      <line x1={20} x2={280} y1={cy} y2={cy} stroke="var(--color-muted)" strokeWidth={1.4} />
      <line x1={cx} x2={cx} y1={8} y2={232} stroke="var(--color-muted)" strokeWidth={1.4} />
      {done && (
        <>
          <line x1={cx} x2={px} y1={cy} y2={cy} stroke="var(--color-side-a)" strokeWidth={3} />
          <line x1={px} x2={px} y1={cy} y2={py} stroke="var(--color-side-b)" strokeWidth={3} />
          <path d={`M${at(axis, 30)} A30,30 0 0 ${t > axis ? 0 : 1} ${at(t, 30)}`} fill="none" stroke="var(--color-hi)" strokeWidth={2} />
          <path d={`M${at(0, 15)} A15,15 0 ${t > 180 ? 1 : 0} 0 ${at(t, 15)}`} fill="none" stroke="var(--color-ink)" strokeWidth={1.6} />
          <text x={(cx + px) / 2} y={cy + (y > 0 ? 18 : -8)} {...text} fill="var(--color-side-a)">{nm(x)}</text>
          <text x={px + Math.sign(x) * 15} y={(cy + py) / 2 + 5} {...text} fill="var(--color-side-b)">{nm(y)}</text>
          <text x={(cx + px) / 2 - Math.sign(x) * 11} y={(cy + py) / 2 - Math.sign(y) * 9 + 5} {...text} fill="var(--color-side-c)">r</text>
          <text x={78} y={260} {...text} fill="var(--color-hi)">β {eq} {tenths(beta, exact)}</text>
          <text x={222} y={260} {...text} fill="var(--color-ink)">θ {eq} {tenths(theta, exact)}</text>
        </>
      )}
      <line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--color-side-c)" strokeWidth={3} strokeLinecap="round" />
      <circle cx={px} cy={py} r={4} fill="var(--color-side-c)" />
      <text x={px} y={py + (y > 0 ? -10 : 20)} {...text} fill="var(--color-ink)">P({nm(x)}, {nm(y)})</text>
    </svg>
  )
}

/** an angle rounded to a tenth: 59.0°, or 45° when it is exact */
const tenths = (a: number, exact: boolean) => `${a < 0 ? '−' : ''}${Math.abs(a).toFixed(exact ? 0 : 1)}°`
/** a whole-number fraction, reduced */
const ratio = (n: number, d: number) => { const g = gcd(Math.abs(n), Math.abs(d)); return over(n * d < 0, `${Math.abs(n) / g}`, `${Math.abs(d) / g}`) }
function terminalRad(rng: Rng): Problem {
  const [ax, ay] = rng.pick(rng.chance(0.4) ? POINTS.simplifies : POINTS.easy)
  const Q = rng.int(1, 4)
  const x = ax * (Q === 2 || Q === 3 ? -1 : 1), y = ay * (Q >= 3 ? -1 : 1)
  const n = x * x + y * y, [o, i] = surd(n), r = rt(o, i)
  /** v over r: as it comes, cancelled, multiplied by √i over √i, and finished */
  const overR = (v: number) => {
    const a = Math.abs(v), g = gcd(a, o), top = a / g, low = o / g, h = gcd(top, low * i), neg = v < 0
    return { raw: over(neg, `${a}`, r), cut: over(neg, `${top}`, rt(low, i)), mult: `${over(neg, `${top}`, rt(low, i))} × {√${i}|√${i}}`, long: over(neg, rt(top, i), `${low * i}`), end: over(neg, rt(top / h, i), `${(low * i) / h}`) }
  }
  /** r over v */
  const rOver = (v: number) => { const g = gcd(o, Math.abs(v)); return over(v < 0, rt(o / g, i), `${Math.abs(v) / g}`) }
  const neg = (s: string) => (s.startsWith('−') ? s.slice(1) : `−${s}`)
  const pos = (s: string) => s.replace(/^−/, '')
  const S = overR(y), C = overR(x), tan = ratio(y, x), cot = ratio(x, y), csc = rOver(y), sec = rOver(x)

  const rStep = exactStep(rng, 'Step 1: r, in simplest radical form', [r], [
    ...(o > 1 ? [{ parts: [`√${n}`], form: true, hint: `√${n} isn’t finished: ${n} = ${o * o} × ${i}, and √${o * o} = ${o}.` }] : []),
    { parts: [`−${r}`], hint: 'r is a distance, so it is always positive.' },
    ...rng.shuffle([
      { parts: [rt(...surd(Math.abs(x * x - y * y) || 2 * n))], hint: 'Add the squares: r = √(x² + y²). Squares of negatives are positive.' },
      { parts: [`${ax + ay}`], hint: 'Square x and y first, then add, then take the root.' },
      ...(o > 1 ? [{ parts: [rt(o * o, i)], hint: `Take the root of ${o * o} when it comes out: √${o * o} = ${o}.` }] : []),
    ]),
    { parts: [`${n}`], hint: 'That is r². Take the square root.' },
    { parts: [`${Math.max(ax, ay)}`], hint: 'r is the slanted side of the triangle, so it is longer than both x and y.' },
  ], [], showLine(tx(`r = ${r}`)))
  const primary = exactStep(rng, 'Step 2: the primary ratios, with rationalized denominators', [S.end, C.end, tan], [
    { parts: [S.cut, C.cut, tan], form: true, hint: `Right values, but √${i} is still on the bottom. Multiply the top and bottom by √${i}.` },
    ...rng.shuffle([
      { parts: [pos(S.end), pos(C.end), pos(tan)], hint: `Use the signs of x = ${nm(x)} and y = ${nm(y)}. The point is in quadrant ${QN[Q]}.` },
      { parts: [C.end, S.end, cot], hint: 'x and y are switched: sin θ = y over r, cos θ = x over r, tan θ = y over x.' },
      { parts: [neg(S.end), neg(C.end), tan], hint: 'r is always positive, so sin θ has the sign of y and cos θ has the sign of x.' },
    ]),
    { parts: [over(y < 0, `${ay}`, `${o * i}`), over(x < 0, `${ax}`, `${o * i}`), tan], hint: `Multiply the top by √${i} too, not only the bottom.` },
  ], ['sin θ', 'cos θ', 'tan θ'], showLine(tx(`sin θ = ${S.end},  cos θ = ${C.end},  tan θ = ${tan}`)))
  const recip = exactStep(rng, 'Step 3: the reciprocal ratios', [csc, sec, cot], [
    ...rng.shuffle([
      { parts: [pos(csc), pos(sec), pos(cot)], hint: `Use the signs of x = ${nm(x)} and y = ${nm(y)}. A reciprocal keeps its sign.` },
      { parts: [sec, csc, cot], hint: 'csc goes with sin (r over y), and sec goes with cos (r over x).' },
      { parts: [S.end, C.end, tan], hint: 'Those are sin, cos and tan. Flip each one.' },
      { parts: [csc, sec, tan], hint: 'cot θ = x over y: flip tan θ too.' },
      { parts: [neg(csc), neg(sec), cot], hint: 'r is always positive, so csc θ has the sign of y and sec θ has the sign of x.' },
    ]),
    { parts: [ratio(n, y), ratio(n, x), cot], hint: `r is ${r}, not ${n}: don’t forget the square root.` },
  ], ['csc θ', 'sec θ', 'cot θ'], showLine(tx(`csc θ = ${csc},  sec θ = ${sec},  cot θ = ${cot}`)))

  // angles in tenths of a degree, so β and θ always agree after rounding
  const tenth = (a: number) => Math.round(a * 10) / 10
  const beta = tenth(deg(Math.atan(ay / ax))), exact = ax === ay, eq = exact ? '=' : '≈'
  const inQuad = (b: number, q: number) => tenth([0, b, 180 - b, 180 + b, 360 - b][q])
  const theta = inQuad(beta, Q), other = tenth(90 - beta), calc = Q === 1 || Q === 3 ? beta : -beta
  const pair = (b: number, t: number) => `β ${eq} ${tenths(b, exact)},  θ ${eq} ${tenths(t, exact)}`
  const wrongAngles: [number, number, string][] = [
    ...(Q > 1 ? [[beta, calc, `tan⁻¹ on a calculator doesn’t know the quadrant. The point is in quadrant ${QN[Q]}.`] as [number, number, string]] : []),
    ...rng.shuffle<[number, number, string]>([
      [other, inQuad(other, Q), 'β is measured to the x-axis: tan β = |y| over |x|.'],
      ...[1, 2, 3, 4].filter((q) => q !== Q).map((q): [number, number, string] => [beta, inQuad(beta, q), `That angle is in quadrant ${QN[q]}. Check the signs of x and y.`]),
    ]),
  ]
  const angles: PStep = {
    ask: <>Step 4: the related acute angle β and the principal angle θ, to the nearest tenth of a degree</>,
    choices: choose(rng, { key: pair(beta, theta), content: pair(beta, theta) }, wrongAngles.map(([b, t, hint]) => ({ key: pair(b, t), content: pair(b, t), hint }))),
  }

  const sq = (v: number) => (v < 0 ? `(${nm(v)})²` : `${v}²`)
  const work = (f: string, w: ReturnType<typeof overR>) => chain(`${f} θ`, w.raw, w.cut, w.mult, w.long, w.end)
  const solution: [string, string][] = [
    [chain('r', `√(${sq(x)} + ${sq(y)})`, `√${n}`, ...(o > 1 ? [`√${o * o} × √${i}`] : []), r), o > 1 ? `r = √(x² + y²); ${o * o} is the biggest square that divides ${n}` : `r = √(x² + y²); no square number divides ${n}, so it stays √${n}`],
    [work('sin', S), `y over r, then multiply the top and bottom by √${i}`],
    [work('cos', C), `x over r, then multiply the top and bottom by √${i}`],
    [`tan θ = ${tan}`, 'y over x'],
    [`csc θ = ${csc}`, 'r over y: flip sin θ before it was rationalized'],
    [`sec θ = ${sec}`, 'r over x'],
    [`cot θ = ${cot}`, 'x over y'],
    [`β = tan⁻¹⟨${over(false, `${ay}`, `${ax}`)}⟩ ${eq} ${tenths(beta, exact)}`, 'tan β = |y| over |x|: leave out the signs, β is always acute'],
    [Q === 1 ? `θ = β ${eq} ${tenths(theta, exact)}` : `θ ${eq} ${Q === 2 ? '180° −' : Q === 3 ? '180° +' : '360° −'} ${tenths(beta, exact)} = ${tenths(theta, exact)}`, `x is ${x < 0 ? 'negative' : 'positive'} and y is ${y < 0 ? 'negative' : 'positive'}: quadrant ${QN[Q]}`],
  ]
  return prob(
    <>The point P({nm(x)}, {nm(y)}) is on the terminal arm of angle θ in standard position, where 0° ≤ θ ≤ 360°.</>,
    [rStep.step, primary.step, recip.step, angles], solution,
    () => {
      const real = (deg(Math.atan2(y, x)) + 360) % 360, vars = { θ: real, r: Math.hypot(x, y) }
      if (Number.isInteger(Math.hypot(x, y))) return 'r is a whole number'
      if (!sameValue(exactValue(r), vars.r)) return 'r is wrong'
      for (const [f, s] of [['sin', S.end], ['cos', C.end], ['tan', tan], ['csc', csc], ['sec', sec], ['cot', cot]])
        if (!sameValue(exactValue(s), exactValue(`${f} θ`, vars))) return `${f} θ is not ${s}`
      if (quadOf(theta) !== Q || Math.abs(theta - real) > 0.0501) return `θ should be ${real}`
      if (Math.abs(beta - Math.min(...[0, 180, 360].map((a) => Math.abs(a - real)))) > 0.0501) return 'β is wrong'
      if (angles.choices.length !== 4) return 'too few angle choices'
      return rStep.check() ?? primary.check() ?? recip.check() ?? solution.map(([m]) => lineError(m, vars)).find(Boolean) ?? null
    },
    { visual: (done) => <ArmSketch {...{ x, y, beta, theta, exact, done }} />, hint: 'diagram' },
  )
}

/* =================== 2. Rationalizing the denominator of an exact value =================== */
type F3 = 'sin' | 'cos' | 'tan'
type F6 = F3 | 'csc' | 'sec' | 'cot'
const BASE: Record<F6, F3> = { sin: 'sin', cos: 'cos', tan: 'tan', csc: 'sin', sec: 'cos', cot: 'tan' }
const SIX = Object.keys(BASE) as F6[]
/** one fraction with roots: s · A√P over B√R */
type Mono = { s: number; A: number; P: number; B: number; R: number }
const mono = (A: number, P: number, B: number, R: number): Mono => ({ s: 1, A, P, B, R })
const TRI: Record<F3, Record<number, Mono>> = {
  sin: { 30: mono(1, 1, 2, 1), 45: mono(1, 1, 1, 2), 60: mono(1, 3, 2, 1) },
  cos: { 30: mono(1, 3, 2, 1), 45: mono(1, 1, 1, 2), 60: mono(1, 1, 2, 1) },
  tan: { 30: mono(1, 1, 1, 3), 45: mono(1, 1, 1, 1), 60: mono(1, 3, 1, 1) },
}
const flip = (m: Mono): Mono => ({ s: m.s, A: m.B, P: m.R, B: m.A, R: m.P })
/** multiply, take squares out of the roots, and cancel; the root on the bottom stays */
function times(a: Mono, b: Mono): Mono {
  const g = gcd(a.P * b.P, a.R * b.R), [u, P] = surd((a.P * b.P) / g), [v, R] = surd((a.R * b.R) / g)
  const A = a.A * b.A * u, B = a.B * b.B * v, h = gcd(A, B)
  return { s: a.s * b.s, A: A / h, P, B: B / h, R }
}
const abs = (m: Mono) => over(false, rt(m.A, m.P), rt(m.B, m.R))
const str = (m: Mono) => (m.s < 0 ? '−' : '') + abs(m)
/** in tall brackets when negative, to multiply by it */
const inBr = (m: Mono) => (m.s < 0 ? `⟨${str(m)}⟩` : str(m))
/** the root cleared from the bottom, not simplified yet: A√(PR) over BR */
const cleared = (m: Mono): Mono => (m.R === 1 ? m : { s: m.s, A: m.A, P: m.P * m.R, B: m.B * m.R, R: 1 })
const topOnly = (m: Mono) => over(m.s < 0, rt(m.A, m.P * m.R), rt(m.B, m.R))

/** a whole number plus multiples of √2, √3 and √6, all over d */
type Sum = { c: [number, number, number, number]; d: number }
const ROOTS = [1, 2, 3, 6]
const sumOf = (m: Mono): Sum => { const x = cleared(m), c: Sum['c'] = [0, 0, 0, 0]; c[ROOTS.indexOf(x.P)] = x.s * x.A; return { c, d: x.B } }
const plus = (a: Sum, b: Sum, sign = 1): Sum => ({ c: a.c.map((x, i) => x * b.d + sign * b.c[i] * a.d) as Sum['c'], d: a.d * b.d })
const reduced = ({ c, d }: Sum): Sum => { const g = c.reduce((k, x) => gcd(k, Math.abs(x)), Math.abs(d)) * Math.sign(d); return { c: c.map((x) => x / g || 0) as Sum['c'], d: d / g } }
/** written with a positive term first: {√3 − 1|2}, −{√3|3} */
function sumStr({ c, d }: Sum): string {
  const list = c.map((k, i) => ({ k, s: rt(Math.abs(k), ROOTS[i]) })).filter((x) => x.k)
  if (!list.length) return '0'
  const allNeg = list.every((x) => x.k < 0)
  if (!allNeg) list.sort((a, b) => Number(a.k < 0) - Number(b.k < 0))
  const top = list.map((x, i) => (i ? (x.k < 0 && !allNeg ? ' − ' : ' + ') : '') + x.s).join('')
  return d === 1 && allNeg && list.length > 1 ? list.map((x, i) => (i ? ' − ' : '−') + x.s).join('') : over(allNeg, top, `${d}`)
}
const finish = (x: Sum) => sumStr(reduced(x))
const scaled = (x: Sum, k: number): Sum => { const r = reduced(x); return { c: r.c.map((v) => v * k) as Sum['c'], d: r.d * k } }

/** a special angle in any quadrant, sometimes negative or past a full turn */
type Turn = { ref: number; Q: number; p: number; a: number }
function turn(rng: Rng, ref: number): Turn {
  const Q = rng.int(1, 4), p = [0, ref, 180 - ref, 180 + ref, 360 - ref][Q]
  return { ref, Q, p, a: p + rng.pick([0, 0, -360, -360, 360, -720]) }
}
const argA = (a: number) => (a < 0 ? `(−${-a}°)` : ` ${a}°`)
const name = (f: F6, t: Turn) => `${f}${argA(t.a)}`
const signAt = (f: F6, Q: number) => (({ sin: [1, 2], cos: [1, 4], tan: [1, 3] })[BASE[f]].includes(Q) ? 1 : -1)
/** the value straight from the triangle; a reciprocal ratio is flipped */
const value = (f: F6, t: Turn): Mono => { const m = { ...TRI[BASE[f]][t.ref], s: signAt(f, t.Q) }; return f === BASE[f] ? m : flip(m) }
/** 1 over √2 flips to √2 with nothing left to clear. From the rationalized √2 over 2 it is 2 over √2, which does need it. */
const viaRational = (m: Mono): Mono => { const back = flip(m); return m.R === 1 && back.R > 1 ? flip(times(cleared(back), mono(1, 1, 1, 1))) : m }

type Lines = [string, string][]
/** where the angle is, and its sign */
const place = (f: F6, t: Turn): Lines => {
  const turns = Math.abs(t.a - t.p) / 360
  return [[`${t.a < 0 ? '−' : ''}${Math.abs(t.a)}°${turns ? ` → ${t.p}°` : ''}: quadrant ${QN[t.Q]}, β = ${t.ref}°`, `${turns ? `${t.a < 0 ? 'add' : 'subtract'} ${360 * turns}°; ` : ''}CAST: ${BASE[f]} is ${signAt(f, t.Q) > 0 ? 'positive' : 'negative'} there`]]
}
/** "sin 240° = −{√3|2}", then its reciprocal */
const triangle = (f: F6, t: Turn): Lines => {
  const b = BASE[f], base = value(b, t)
  return [[`${name(b, t)} = ${str(base)}`, 'special triangle'], ...(b === f ? [] : [[`${name(f, t)} = ${str(value(f, t))}`, `${f} flips ${b}`] as [string, string]])]
}
/** m = m × √R over √R = … = finished */
const clearing = (m: Mono) => chain(str(m), `${str(m)} × {√${m.R}|√${m.R}}`, str(cleared(m)), finish(sumOf(m)))
const byRoot = (m: Mono) => `multiply the top and bottom by √${m.R}`

const M_ONE = 'One ratio', M_QUOT = 'A quotient', M_SUM = 'A sum or difference', M_CONJ = 'A binomial denominator (conjugate)'
const SAY = 'Find the exact value, in simplest form with a rationalized denominator:'
function finishUp(rng: Rng, expr: string, right: string, options: Option[], solution: Lines, method: string): Problem {
  const made = exactStep(rng, 'The exact value:', [right], options)
  return prob(<>{SAY}<Eqn s={expr} /></>, [made.step], solution, () => {
    if (!sameValue(exactValue(expr), exactValue(right))) return `${expr} is not ${right}`
    return made.check() ?? solution.map(([m]) => lineError(m)).find(Boolean) ?? null
  }, { method })
}
/** the wrong answers for one fraction with one root on the bottom */
function monoOptions(rng: Rng, m: Mono): Option[] {
  const end = sumOf(m), c = str(cleared(m)), forms: Option[] = [
    { parts: [str(m)], form: true, hint: `Right value, but there is still a root on the bottom. Multiply the top and bottom by √${m.R}.` },
    { parts: [c === finish(end) ? sumStr(scaled(end, 2)) : c], form: true, hint: 'Rationalized, but it can still be reduced.' },
  ]
  if (rng.chance(0.4)) forms.reverse()
  return [
    forms[0],
    { parts: [finish(sumOf({ ...m, s: -m.s }))], hint: 'Check the sign with the CAST rule.' },
    ...rng.shuffle<Option>([
      { parts: [topOnly(m)], hint: `Multiplying only the top by √${m.R} changes the value. Multiply the bottom by √${m.R} too.` },
      forms[1],
      { parts: [finish({ c: [m.s * m.A, 0, 0, 0], d: m.B * m.R })], hint: `Multiply the top by √${m.R} too, not only the bottom.` },
    ]),
  ]
}

function oneRatio(rng: Rng): Problem {
  for (;;) {
    const f = rng.pick(SIX), t = turn(rng, rng.pick([30, 45, 60])), m = viaRational(value(f, t))
    if (m.R === 1) continue
    const b = BASE[f], base = value(b, t), detour = b !== f && value(f, t).R === 1
    const lines: Lines = detour
      ? [[`${name(b, t)} = ${clearing(base)}`, 'special triangle, rationalized'], [`${name(f, t)} = ${str(m)}`, `${f} flips ${b}`]]
      : triangle(f, t)
    return finishUp(rng, name(f, t), finish(sumOf(m)), monoOptions(rng, m), [
      ...place(f, t), ...lines,
      [`${name(f, t)} = ${clearing(m)}`, `${byRoot(m)}${detour ? `. Flipping ${abs(base)} instead gives the same answer right away` : ''}`],
    ], M_ONE)
  }
}

function quotient(rng: Rng): Problem {
  for (;;) {
    const g = rng.pick(SIX), u = turn(rng, rng.pick([30, 45, 60])), low = value(g, u)
    const k = rng.chance(0.45) ? rng.int(1, 6) : 0
    const f = rng.pick(SIX), t = turn(rng, rng.pick([30, 45, 60])), top = k ? mono(k, 1, 1, 1) : value(f, t)
    const m = times(top, flip(low))
    if (m.R === 1 || m.A > 12 || (!k && f === g && t.a === u.a)) continue
    const expr = `{${k || name(f, t)}|${name(g, u)}}`
    return finishUp(rng, expr, finish(sumOf(m)), monoOptions(rng, m), [
      ...(k ? [] : [...place(f, t), ...triangle(f, t)]), ...place(g, u), ...triangle(g, u),
      [chain(expr, `${inBr(top)} × ${inBr(flip(low))}`, str(m)), `dividing by ${name(g, u)} is multiplying by its reciprocal`],
      [clearing(m), byRoot(m)],
    ], M_QUOT)
  }
}

function sumOfTwo(rng: Rng): Problem {
  /** f(angle), or 1 over it */
  const piece = () => {
    const f = rng.pick(SIX), t = turn(rng, rng.pick([30, 45, 60])), under = rng.chance(0.6) && f === BASE[f]
    const m = viaRational(under ? flip(value(f, t)) : value(f, t))
    return { f, t, under, m, s: under ? `{1|${name(f, t)}}` : name(f, t) }
  }
  for (;;) {
    const a = piece(), b = piece(), sign = rng.pick([1, -1]), op = sign > 0 ? '+' : '−'
    if ((a.m.R === 1 && b.m.R === 1) || a.s === b.s) continue
    const A = sumOf(a.m), B = sumOf(b.m), total = plus(A, B, sign), end = reduced(total)
    if (end.c.slice(1).every((x) => x === 0) || end.d > 12) continue
    const right = sumStr(end), join = (x: Mono, y: Mono, show: (m: Mono) => string) => `${x.s < 0 ? '−' : ''}${show({ ...x, s: 1 })} ${y.s * sign < 0 ? '−' : '+'} ${show({ ...y, s: 1 })}`
    const done = (m: Mono) => finish(sumOf(m)), size = (m: Mono): Mono => ({ ...m, s: 1 })
    // √2 + 2 is not 2√2: unlike terms run together
    const parts = end.c.map((k, i) => ({ k, root: ROOTS[i] })).filter((x) => x.k), glued = parts.reduce((n, x) => n + x.k, 0)
    const c: Sum['c'] = [0, 0, 0, 0]
    c[ROOTS.indexOf(parts[parts.length - 1].root)] = glued
    const lines = (x: typeof a): Lines => {
      const base = BASE[x.f], first = value(base, x.t), recip = x.under || base !== x.f
      return [
        ...place(x.f, x.t), [`${name(base, x.t)} = ${recip && x.m.R > 1 && first.R > 1 ? clearing(first) : str(first)}`, 'special triangle'],
        ...(recip || x.m.R > 1 ? [[`${x.s} = ${x.m.R > 1 ? clearing(x.m) : str(x.m)}`, x.m.R > 1 ? `${recip ? 'flip it, then ' : ''}${byRoot(x.m)}` : 'flip it'] as [string, string]] : []),
      ]
    }
    return finishUp(rng, `${a.s} ${op} ${b.s}`, right, [
      { parts: [join(a.m, b.m, abs)], form: true, hint: 'Right value, but there is still a root on the bottom. Rationalize each fraction, then add.' },
      ...rng.shuffle<Option>([
        { parts: [finish(plus(sumOf(size(a.m)), sumOf(size(b.m)), sign))], hint: 'Use the CAST rule for the sign of each value.' },
        { parts: [finish({ c, d: end.d })], hint: 'Unlike terms can’t be combined: a whole number and a root, or two different roots, stay apart.' },
        { parts: [join(a.m, b.m, (m) => (m.R > 1 ? topOnly(m) : abs(m)))], hint: 'Multiplying only the top changes the value. Multiply the bottom by the same root.' },
        { parts: [finish(plus(A, B, -sign))], hint: `Check the sign between the two values: it is ${sign > 0 ? 'a sum' : 'a difference'}.` },
      ]),
      { parts: [finish(plus({ c: [0, 0, 0, 0], d: 1 }, total, -1))], hint: 'Check the signs.' },
      { parts: [sumStr(scaled(end, 2))], form: true, hint: 'It can still be reduced.' },
    ], [
      ...lines(a), ...lines(b),
      [chain(`${a.s} ${op} ${b.s}`, join(a.m, b.m, done), right), parts.length > 1 || end.d > 1 ? 'combine like terms, over a common denominator if you need one' : 'combine like terms'],
    ], M_SUM)
  }
}

function conjugate(rng: Rng): Problem {
  for (;;) {
    const f = rng.pick(SIX), t = turn(rng, rng.pick([30, 45, 60])), k = rng.pick([1, 1, 1, 2, 3]), u = rng.pick([1, 1, 2]), sign = rng.pick([1, -1])
    const v = value(f, t), e = times(cleared(v), mono(1, 1, 1, 1)) // the value with no root on the bottom
    if (e.P === 1) continue
    // k over (u ± e): clear the small fraction first, so it is T over (W + V√q)
    const g = gcd(gcd(k * e.B, u * e.B), e.A), T = (k * e.B) / g, W = (u * e.B) / g, V = (sign * e.s * e.A) / g, q = e.P
    const D = W * W - V * V * q
    if (Math.abs(D) > 30) continue
    const two = (w: number, x: number) => `${w} ${x < 0 ? '−' : '+'} ${rt(Math.abs(x), q)}`
    const at = (w: number, x: number, d: number): Sum => { const c: Sum['c'] = [w, 0, 0, 0]; c[ROOTS.indexOf(q)] = x; return { c, d } }
    const low = two(W, V), conj = two(W, -V), top = at(T * W, -T * V, D), end = reduced(top)
    const right = sumStr(end), expr = `{${k}|${u} ${sign > 0 ? '+' : '−'} ${name(f, t)}}`
    const topStr = T === 1 ? conj : `${T}(${conj})`, longTop = sumStr({ c: top.c, d: 1 })
    const long = D > 0 ? sumStr(top) : `{${longTop}|−${-D}}`
    return finishUp(rng, expr, right, [
      { parts: [`{${T}|${low}}`], form: true, hint: `There is still a root on the bottom. Multiply the top and bottom by the conjugate, ${conj}.` },
      ...rng.shuffle<Option>([
        { parts: [finish(at(T * W, T * V, D))], hint: `Multiply by the conjugate: change the sign in the middle, ${conj}.` },
        { parts: [finish(at(T * W, -T * V, W * W + V * V * q))], hint: 'On the bottom, (a + b)(a − b) = a² − b², with a minus.' },
        { parts: [`{${longTop}|${low}}`], hint: 'Multiplying only the top changes the value. Multiply the bottom by the conjugate too.' },
        { parts: [finish(at(-T * W, T * V, D))], hint: 'Check the sign of the bottom: a² − b² can be negative.' },
        { parts: [D > 0 && long !== right ? long : sumStr(scaled(end, 2))], form: true, hint: 'Rationalized, but it can still be reduced.' },
      ]),
    ], [
      ...place(f, t),
      ...(BASE[f] === f
        ? [[`${name(f, t)} = ${v.R > 1 ? clearing(v) : str(v)}`, v.R > 1 ? 'special triangle, rationalized' : 'special triangle'] as [string, string]]
        : [...triangle(f, t), ...(v.R > 1 ? [[`${name(f, t)} = ${clearing(v)}`, byRoot(v)] as [string, string]] : [])]),
      [chain(expr, `{${k}|${u} ${sign * e.s < 0 ? '−' : '+'} ${abs(e)}}`, `{${T}|${low}}`), e.B > 1 ? `multiply the top and bottom by ${e.B} to clear the small fraction${g > 1 ? ', then reduce' : ''}` : 'substitute'],
      [`{${T}|${low}} × {${conj}|${conj}} = {${topStr}|${W}² − (${rt(Math.abs(V), q)})²}`, 'multiply the top and bottom by the conjugate: (a + b)(a − b) = a² − b²'],
      [chain(`{${topStr}|${W}² − (${rt(Math.abs(V), q)})²}`, long, right), D === 1 ? 'the bottom is 1' : 'expand and simplify'],
    ], M_CONJ)
  }
}

function rationalize(rng: Rng): Problem {
  const x = rng.next()
  return x < 0.35 ? oneRatio(rng) : x < 0.62 ? quotient(rng) : x < 0.82 ? sumOfTwo(rng) : conjugate(rng)
}

export const radicalKinds11: Kind[] = [
  { id: 'terminalrad', test: 'all', label: 'Terminal arm: exact radicals', group: 'Ratios', make: terminalRad },
  { id: 'rationalize', label: 'Rationalize exact values', group: 'Ratios', methods: [M_ONE, M_QUOT, M_SUM, M_CONJ], make: rationalize },
]
