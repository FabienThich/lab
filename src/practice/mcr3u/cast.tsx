/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { CastSketch, type ValueLine } from '../CastSketch'
import { Big, close, nm, numChoices } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'
import { Ex, Fx, PAIRS, QN, pairTxt, quadOf, quadsFor, surd } from './trigextra'

/* The CAST worksheet, one multi-part type per part: angles in standard position, exact values of any angle (six ratios,
   axes, over 360°), one ratio and a sign, solving over different intervals, signs without a calculator, exact
   expressions, and equations that need isolating first. Every question draws new numbers. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
/** the CAST sketch beside an equation, hidden until the student has drawn their own */
const withCast = (c: { lines: ValueLine[]; sols: number[] }, p: Problem): Problem => ({
  ...p, visual: (done) => <CastSketch {...c} done={done} />, hint: 'CAST diagram',
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
const isInt = (x: number) => Math.abs(x - Math.round(x)) < 1e-6
/** an angle: exact when it is a whole number of degrees, otherwise to one decimal */
const ang = (x: number) => `${isInt(x) ? nm(Math.round(x), 0) : nm(x, 1)}°`
/** an angle after a ratio name: sin(−225°) needs brackets, sin 135° does not */
const argA = (x: number) => (x < 0 ? `(${ang(x)})` : ang(x))
const angList = (n: string, xs: number[]) => (xs.length ? `${n} = ${xs.map(ang).join(', ')}` : 'no solution')
const principal = (a: number) => ((a % 360) + 360) % 360
const betaOf = (p: number) => [0, p, 180 - p, p - 180, 360 - p][quadOf(p)]

type F3 = 'sin' | 'cos' | 'tan'
type F6 = F3 | 'csc' | 'sec' | 'cot'
const BASE: Record<F6, F3> = { sin: 'sin', cos: 'cos', tan: 'tan', csc: 'sin', sec: 'cos', cot: 'tan' }
const FLIP: Record<F6, F6> = { sin: 'csc', cos: 'sec', tan: 'cot', csc: 'sin', sec: 'cos', cot: 'tan' }
const RECIP = new Set<F6>(['csc', 'sec', 'cot'])
/** the six ratios at an angle; null where it would divide by 0 */
function val6(f: F6, a: number): number | null {
  const z = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x)
  const s = z(Math.sin(rad(a))), c = z(Math.cos(rad(a)))
  const v = { sin: s, cos: c, tan: c === 0 ? null : s / c, csc: s === 0 ? null : 1 / s, sec: c === 0 ? null : 1 / c, cot: s === 0 ? null : c / s }[f]
  return v === null ? null : z(v)
}
/** the word "undefined" as a maths answer (split in two so the practice check can tell it from a code bug) */
const UNDEF = <><span>un</span>defined</>
const V = ({ v }: { v: number | null }) => (v === null ? UNDEF : <Ex v={v} />)
const vKey = (v: number | null) => (v === null ? 'undef' : `v${Math.round(v * 1e6)}`)

/** every θ in [lo, hi] with fn θ = v (fn a primary ratio) */
function solveIn(fn: F3, v: number, lo: number, hi: number): number[] {
  const out: number[] = []
  const f = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[fn]
  let base: number[]
  if (fn !== 'tan' && Math.abs(v) > 1 + 1e-12) return []
  const b = deg(fn === 'sin' ? Math.asin(Math.min(1, Math.abs(v))) : fn === 'cos' ? Math.acos(Math.min(1, Math.abs(v))) : Math.atan(Math.abs(v)))
  base = [b, 180 - b, 180 + b, 360 - b]
  base = base.filter((t) => Math.abs(f(rad(t)) - v) < 1e-9 * Math.max(1, Math.abs(v)) || (fn === 'tan' && Math.abs(Math.cos(rad(t))) > 1e-9 && Math.abs(Math.tan(rad(t)) - v) < 1e-7))
  for (const t of base) for (let k = -4; k <= 4; k++) {
    const x = t + 360 * k
    if (x >= lo - 1e-9 && x <= hi + 1e-9 && !out.some((y) => Math.abs(y - x) < 1e-6)) out.push(x)
  }
  return out.map((x) => (isInt(x) ? Math.round(x) : x)).sort((p, q) => p - q)
}

/* =================== 1. Principal angle, quadrant, β, negative angle (also over 360°) =================== */
function angleInfo(rng: Rng): Problem {
  let a: number, p: number
  const mode = rng.pick(['pos', 'neg', 'big', 'bigneg'] as const)
  do {
    const m = rng.int(1, 71) * 5
    a = mode === 'pos' ? m : mode === 'neg' ? -m : mode === 'big' ? m + 360 * rng.int(1, 2) : -(m + 360 * rng.int(1, 2))
    p = principal(a)
  } while (p % 90 === 0)
  const Q = quadOf(p), b = betaOf(p), neg = p - 360
  const steps: PStep[] = []
  if (mode !== 'pos')
    steps.push({
      ask: 'Step 1: the principal angle (between 0° and 360°)',
      choices: numChoices(rng, p, [[principal(-a), a < 0 ? 'A negative angle turns clockwise: add 360° until you land between 0° and 360°.' : 'Subtract 360° until you land between 0° and 360°.'], [360 - p, 'Add or subtract whole turns of 360°; don’t subtract from 360°.'], [Math.abs(a) % 180, 'A whole turn is 360°, not 180°.']], ang),
      show: showLine(<>{ang(a)} {a < 0 ? '+' : '−'} {Math.round(Math.abs(a - p) / 360)} × 360° = {ang(p)}</>),
    })
  steps.push({
    ask: `Step ${steps.length + 1}: the quadrant and the related acute angle β`,
    choices: choose(rng, { key: `${Q}:${b}`, content: `quadrant: ${QN[Q]}, β = ${ang(b)}` }, [
      { key: `${Q}:${90 - b}`, content: `quadrant: ${QN[Q]}, β = ${ang(90 - b)}`, hint: 'β is measured to the x-axis, not the y-axis.' },
      { key: `${(Q % 4) + 1}:${b}`, content: `quadrant: ${QN[(Q % 4) + 1]}, β = ${ang(b)}`, hint: 'Sketch it: count the quarter turns from the positive x-axis.' },
      { key: `${Q}:${p}`, content: `quadrant: ${QN[Q]}, β = ${ang(p)}`, hint: 'β is always acute: the angle between the terminal arm and the x-axis.' },
      { key: `${Q === 1 ? 4 : Q - 1}:${b}`, content: `quadrant: ${QN[Q === 1 ? 4 : Q - 1]}, β = ${ang(b)}`, hint: a < 0 ? 'A negative angle turns clockwise.' : 'Sketch it: count the quarter turns from the positive x-axis.' },
    ]),
    show: showLine(`quadrant: ${QN[Q]}, β = ${ang(b)}`),
  })
  if (mode !== 'neg')
    steps.push({
      ask: `Step ${steps.length + 1}: the negative angle closest to 0° with the same terminal arm`,
      choices: numChoices(rng, neg, [[-p, 'Same terminal arm: subtract 360° from the principal angle.'], [-b, 'That’s −β: it only works in quadrant IV.'], [p - 720, 'There is a negative angle closer to 0°.']], ang),
    })
  return prob(
    <>Sketch <Big>θ = {ang(a)}</Big> in standard position. {mode === 'neg' ? 'Find its principal angle, its quadrant and its related acute angle β.' : mode === 'pos' ? 'Find its quadrant, its related acute angle β, and the negative angle closest to 0°.' : 'Find its principal angle, quadrant, β, and the negative angle closest to 0°.'}</>,
    steps,
    [
      ...(mode !== 'pos' ? [{ math: <>principal angle: {ang(a)} {a < 0 ? '+' : '−'} {Math.round(Math.abs(a - p) / 360)} × 360° = {ang(p)}</>, note: 'whole turns don’t change the terminal arm' }] : []),
      { math: <>quadrant {QN[Q]}, β = {['', `${ang(p)}`, `180° − ${ang(p)}`, `${ang(p)} − 180°`, `360° − ${ang(p)}`][Q]} = {ang(b)}</>, note: 'β is the acute angle to the x-axis' },
      ...(mode !== 'neg' ? [{ math: <>{ang(p)} − 360° = {ang(neg)}</>, note: 'turn the other way to the same arm' }] : []),
    ],
    () => (close(principal(a), p) && b > 0 && b < 90 ? null : 'bad angle'),
  )
}

/* =================== 2. Exact value of any ratio at any angle (axes, negative, over 360°) =================== */
const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]
function exactAny(rng: Rng): Problem {
  const f = rng.pick<F6>(['sin', 'cos', 'tan', 'sin', 'cos', 'tan', 'csc', 'sec', 'cot'])
  const axis = rng.chance(0.25)
  const p = axis ? rng.pick([0, 90, 180, 270]) : rng.pick(SPECIAL_ANGLES.filter((x) => x % 90 !== 0))
  const mode = rng.pick(['plain', 'neg', 'big'] as const)
  const a = mode === 'plain' ? p : mode === 'neg' ? p - 360 : p + 360 * rng.int(1, 2)
  const v = val6(f, a)
  const Q = quadOf(p), b = axis ? 0 : betaOf(p)
  const pts: Record<number, string> = { 0: '(1, 0)', 90: '(0, 1)', 180: '(−1, 0)', 270: '(0, −1)' }
  const steps: PStep[] = []
  if (mode !== 'plain')
    steps.push({
      ask: 'Step 1: an angle between 0° and 360° with the same terminal arm',
      choices: numChoices(rng, p, [[principal(-a), 'Same terminal arm: add or subtract 360°.'], [(p + 180) % 360, 'A whole turn is 360°.'], [Math.abs(a) % 360 === p ? (p + 90) % 360 : Math.abs(a) % 360, mode === 'neg' ? 'A negative angle turns clockwise: add 360°.' : 'Subtract 360° until it fits.']], ang),
      show: showLine(<>{ang(a)} {a < p ? '+' : '−'} {Math.round(Math.abs(a - p) / 360)} × 360° = {ang(p)}</>),
    })
  steps.push(
    axis
      ? {
        ask: `Step ${steps.length + 1}: the point where the terminal arm meets the unit circle`,
        choices: choose(rng, { key: pts[p], content: pts[p] }, Object.entries(pts).filter(([k]) => Number(k) !== p).map(([k, t]) => ({ key: t, content: t, hint: `That’s ${k}°.` }))),
        show: showLine(`${ang(p)} ends at ${pts[p]}, r = 1`),
      }
      : {
        ask: `Step ${steps.length + 1}: the quadrant and β`,
        choices: choose(rng, { key: `${Q}:${b}`, content: `quadrant: ${QN[Q]}, β = ${ang(b)}` }, [
          { key: `${Q}:${90 - b}`, content: `quadrant: ${QN[Q]}, β = ${ang(90 - b)}`, hint: 'β is measured to the x-axis.' },
          { key: `${(Q % 4) + 1}:${b}`, content: `quadrant: ${QN[(Q % 4) + 1]}, β = ${ang(b)}`, hint: 'Sketch the angle first.' },
          { key: `${Q === 1 ? 4 : Q - 1}:${b}`, content: `quadrant: ${QN[Q === 1 ? 4 : Q - 1]}, β = ${ang(b)}`, hint: 'Sketch the angle first.' },
        ]),
        show: showLine(`quadrant: ${QN[Q]}, β = ${ang(b)}`),
      },
  )
  const prim = val6(BASE[f], a)
  const wrong: Choice[] = []
  const addW = (w: number | null, hint: string) => wrong.push({ key: vKey(w), content: <V v={w} />, hint })
  if (v !== null) addW(-v, `CAST: check the sign of ${BASE[f]} in quadrant ${axis ? 'on this axis' : QN[Q]}.`)
  if (RECIP.has(f)) addW(prim, `${f} is the reciprocal: flip ${BASE[f]} ${argA(a)}.`)
  addW(val6(f === 'sin' ? 'cos' : f === 'cos' ? 'sin' : f === 'tan' ? 'cot' : f === 'cot' ? 'tan' : f === 'sec' ? 'csc' : 'sec', a), `Check which ratio: ${f} uses ${{ sin: 'y over r', cos: 'x over r', tan: 'y over x', csc: 'r over y', sec: 'r over x', cot: 'x over y' }[f]}.`)
  if (v !== null) addW(null, `${f} ${argA(a)} has a value: only dividing by 0 has no value.`)
  else { addW(0, 'You can’t divide by 0, so there is no value (not 0).'); addW(1, 'You can’t divide by 0, so there is no value.') }
  steps.push({ ask: <>Step {steps.length + 1}: {f} {argA(a)} =</>, choices: choose(rng, { key: vKey(v), content: <V v={v} /> }, wrong, () => ({ key: 'z', content: <Ex v={v === null || v === 0 ? 2 : 2 * v} />, hint: 'Use the special triangle for β.' })) })
  return prob(
    <>Find the exact value: <Big>{f} {argA(a)}</Big></>,
    steps,
    [
      ...(mode !== 'plain' ? [{ math: <>{ang(a)} → {ang(p)}</>, note: 'add or subtract 360° to reach the same terminal arm' }] : []),
      axis
        ? { math: <>{ang(p)} ends at {pts[p]}: x = {pts[p].slice(1, -1).split(', ')[0]}, y = {pts[p].slice(1, -1).split(', ')[1]}, r = 1</>, note: 'no triangle on an axis: use the point on the unit circle' }
        : { math: <>quadrant {QN[Q]}, β = {ang(b)}; {BASE[f]} is {(val6(BASE[f], p) ?? 0) > 0 ? 'positive' : 'negative'} there</>, note: 'CAST' },
      ...(RECIP.has(f) ? [{ math: <>{BASE[f]} {argA(a)} = <V v={prim} />, so {f} {argA(a)} = <V v={v} /></>, note: v === null ? 'you can’t divide by 0' : `${f} flips ${BASE[f]}` }] : [{ math: <>{f} {argA(a)} = <V v={v} /></>, note: v === null ? 'that would divide by 0' : '' }]),
    ],
    () => {
      const want = val6(f, p)
      return (want === null) === (v === null) && (want === null || close(want, v!)) ? null : 'coterminal mismatch'
    },
  )
}

/* =================== 3. One ratio and a sign condition (or quadrant): all six ratios and θ =================== */
type Len = { o: number; i: number } // o√i
const lenStr = (l: Len) => (l.i === 1 ? `${l.o}` : l.o === 1 ? `√${l.i}` : `${l.o}√${l.i}`)
const lenVal = (l: Len) => l.o * Math.sqrt(l.i)
const fromSq = (n: number): Len => {
  const [o, i] = surd(n)
  return { o, i }
}
/** sg · n over d, with whole-number parts reduced */
function SFrac({ sg, n, d }: { sg: number; n: Len; d: Len }) {
  const g = gcd(n.o, d.o) || 1
  const nn = { o: n.o / g, i: n.i }, dd = { o: d.o / g, i: d.i }
  if (nn.i === dd.i && nn.i !== 1) { nn.i = 1; dd.i = 1 }
  return <>{sg < 0 && '−'}{dd.o === 1 && dd.i === 1 ? lenStr(nn) : <Frac n={lenStr(nn)} d={lenStr(dd)} />}</>
}
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]
function ratioSign(rng: Rng): Problem {
  // sides x, y (magnitudes) and r, one of them possibly a root
  let X: Len, Y: Len, R: Len
  const given = rng.pick<F6>(['sin', 'cos', 'tan', 'csc', 'sec', 'cot'])
  const b = BASE[given]
  if (rng.chance(0.5)) {
    const [p, q, r] = rng.pick(TRIPLES)
    ;[X, Y] = rng.chance(0.5) ? [{ o: p, i: 1 }, { o: q, i: 1 }] : [{ o: q, i: 1 }, { o: p, i: 1 }]
    R = { o: r, i: 1 }
  } else if (b === 'tan') {
    let p: number, q: number
    do { p = rng.int(1, 7); q = rng.int(1, 7) } while (gcd(p, q) !== 1 || Number.isInteger(Math.sqrt(p * p + q * q)) || p === q)
    X = { o: p, i: 1 }; Y = { o: q, i: 1 }; R = fromSq(p * p + q * q)
  } else {
    let p: number, r: number
    do { r = rng.int(3, 9); p = rng.int(1, r - 1) } while (gcd(p, r) !== 1 || 2 * p === r || Number.isInteger(Math.sqrt(r * r - p * p)))
    R = { o: r, i: 1 }
    const other = fromSq(r * r - p * p)
    if (b === 'sin') { Y = { o: p, i: 1 }; X = other } else { X = { o: p, i: 1 }; Y = other }
  }
  const Q = rng.int(2, 4)
  const sx = Q === 2 || Q === 3 ? -1 : 1, sy = Q >= 3 ? -1 : 1
  const x = sx * lenVal(X), y = sy * lenVal(Y), r = lenVal(R)
  const parts: Record<F6, [number, Len, Len]> = {
    sin: [sy, Y, R], cos: [sx, X, R], tan: [sx * sy, Y, X], csc: [sy, R, Y], sec: [sx, R, X], cot: [sx * sy, X, Y],
  }
  const R6 = ({ f, flipSign = false }: { f: F6; flipSign?: boolean }) => {
    const [sg, n, d] = parts[f]
    return <SFrac sg={flipSign ? -sg : sg} n={n} d={d} />
  }
  // the condition: a quadrant, or the sign of another ratio that picks the quadrant
  const useSign = rng.chance(0.6)
  const gPos = (h: F3) => quadsFor(h, true).includes(Q)
  const other = (['sin', 'cos', 'tan'] as F3[]).find((h) => h !== b && quadsFor(b, parts[given][0] > 0).filter((q) => quadsFor(h, gPos(h)).includes(q)).length === 1)!
  const condFn = useSign ? (rng.chance(0.3) ? FLIP[other] : other) : null
  const cond = condFn ? <>{condFn} θ {gPos(other) ? '>' : '<'} 0</> : <>θ is in quadrant {QN[Q]}</>
  const prims = (['sin', 'cos', 'tan'] as F3[]).filter((f) => f !== given)
  const recs = (['csc', 'sec', 'cot'] as F6[]).filter((f) => f !== given)
  const beta = deg(Math.atan(lenVal(Y) / lenVal(X)))
  const theta = [0, beta, 180 - beta, 180 + beta, 360 - beta][Q]
  const steps: PStep[] = [
    {
      ask: 'Step 1: the quadrant',
      choices: choose(rng, { key: `q${Q}`, content: `quadrant ${QN[Q]}` }, [1, 2, 3, 4].filter((q) => q !== Q).map((q) => ({ key: `q${q}`, content: `quadrant ${QN[q]}`, hint: `CAST: ${given} is ${parts[given][0] > 0 ? 'positive' : 'negative'} in quadrants ${quadsFor(b, parts[given][0] > 0).map((k) => QN[k]).join(' and ')}; use the second condition to choose.` }))),
      show: showLine(`quadrant: ${QN[Q]}, x = ${sx < 0 ? '−' : ''}${lenStr(X)}, y = ${sy < 0 ? '−' : ''}${lenStr(Y)}, r = ${lenStr(R)}`),
    },
    {
      ask: <>Step 2: {prims[0]} θ and {prims[1]} θ</>,
      choices: choose(rng, { key: 'ok', content: <>{prims[0]} θ = <R6 f={prims[0]} />, {prims[1]} θ = <R6 f={prims[1]} /></> }, [
        { key: 's0', content: <>{prims[0]} θ = <R6 f={prims[0]} flipSign />, {prims[1]} θ = <R6 f={prims[1]} /></>, hint: `In quadrant ${QN[Q]}, x is ${sx < 0 ? 'negative' : 'positive'} and y is ${sy < 0 ? 'negative' : 'positive'}.` },
        { key: 's1', content: <>{prims[0]} θ = <R6 f={prims[0]} />, {prims[1]} θ = <R6 f={prims[1]} flipSign /></>, hint: `In quadrant ${QN[Q]}, x is ${sx < 0 ? 'negative' : 'positive'} and y is ${sy < 0 ? 'negative' : 'positive'}.` },
        { key: 'sb', content: <>{prims[0]} θ = <R6 f={prims[0]} flipSign />, {prims[1]} θ = <R6 f={prims[1]} flipSign /></>, hint: 'Use CAST for each sign.' },
      ]),
      show: showLine(<>{prims[0]} θ = <R6 f={prims[0]} />, {prims[1]} θ = <R6 f={prims[1]} /></>),
    },
    {
      ask: <>Step 3: {recs[0]} θ and {recs[1]} θ</>,
      choices: choose(rng, { key: 'ok', content: <>{recs[0]} θ = <R6 f={recs[0]} />, {recs[1]} θ = <R6 f={recs[1]} /></> }, [
        { key: 'f', content: <>{recs[0]} θ = <R6 f={FLIP[recs[0]]} />, {recs[1]} θ = <R6 f={FLIP[recs[1]]} /></>, hint: 'Reciprocals flip the fraction.' },
        { key: 's', content: <>{recs[0]} θ = <R6 f={recs[0]} flipSign />, {recs[1]} θ = <R6 f={recs[1]} flipSign /></>, hint: 'A reciprocal keeps the sign of the ratio it flips.' },
        { key: 's2', content: <>{recs[0]} θ = <R6 f={recs[0]} />, {recs[1]} θ = <R6 f={recs[1]} flipSign /></>, hint: 'A reciprocal keeps the sign of the ratio it flips.' },
      ]),
      show: showLine(<>{recs[0]} θ = <R6 f={recs[0]} />, {recs[1]} θ = <R6 f={recs[1]} /></>),
    },
    {
      ask: 'Step 4: the principal angle θ (one decimal)',
      choices: numChoices(rng, theta, [[beta, `That’s β. θ is in quadrant ${QN[Q]}.`], [[0, beta, 180 - beta, 180 + beta, 360 - beta][Q === 2 ? 3 : 2], 'Check the quadrant.'], [[0, beta, 180 - beta, 180 + beta, 360 - beta][Q === 4 ? 3 : 4], 'Check the quadrant.']], ang),
    },
  ]
  return prob(
    <><Big>{given} θ = <R6 f={given} />, and {cond}</Big> Find the exact values of the other five ratios and the principal angle θ.</>,
    steps,
    [
      { math: <>{given} θ = {(([n, d]) => <Frac n={n} d={d} />)({ sin: 'yr', cos: 'xr', tan: 'yx', csc: 'ry', sec: 'rx', cot: 'xy' }[given])}</>, note: 'read two sides (r is always positive)' },
      { math: <>quadrant {QN[Q]}: x = {sx < 0 ? '−' : ''}{lenStr(X)}, y = {sy < 0 ? '−' : ''}{lenStr(Y)}, r = {lenStr(R)}</>, note: condFn ? `${given} ${parts[given][0] > 0 ? '>' : '<'} 0 and ${condFn} ${gPos(other) ? '>' : '<'} 0 only happen together in quadrant ${QN[Q]}` : 'Pythagoras for the third side, signs from the quadrant' },
      { math: <>{(['sin', 'cos', 'tan'] as F6[]).map((f, k) => <span key={f}>{k > 0 && ', '}{f} θ = <R6 f={f} /></span>)}</>, note: '' },
      { math: <>{(['csc', 'sec', 'cot'] as F6[]).map((f, k) => <span key={f}>{k > 0 && ', '}{f} θ = <R6 f={f} /></span>)}</>, note: 'flip each one; the sign stays' },
      { math: <>β = tan⁻¹(<Frac n={lenStr(Y)} d={lenStr(X)} />) ≈ {ang(beta)}, θ ≈ {ang(theta)}</>, note: `quadrant ${QN[Q]}` },
    ],
    () => {
      if (!close(Math.sqrt(x * x + y * y), r)) return 'not a right triangle'
      for (const f of ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] as F6[]) {
        const [sg, n, d] = parts[f]
        if (!close(val6(f, theta)!, (sg * lenVal(n)) / lenVal(d))) return `${f} wrong`
      }
      return null
    },
  )
}

/* =================== 4. Solve with CAST: 0° to 360°, −360° to 0°, or −360° to 360° =================== */
const EXACT_PRIM: Record<F3, number[]> = {
  sin: [0.5, 1 / Math.SQRT2, Math.sqrt(3) / 2], cos: [0.5, 1 / Math.SQRT2, Math.sqrt(3) / 2], tan: [1, Math.sqrt(3), 1 / Math.sqrt(3)],
}
function solveCast(rng: Rng): Problem {
  const f = rng.pick<F6>(['sin', 'cos', 'tan', 'sin', 'cos', 'tan', 'csc', 'sec', 'cot'])
  const b = BASE[f]
  const sign = rng.chance(0.5) ? 1 : -1
  const exact = rng.chance(0.5)
  let pv: number // value of the primary ratio
  let shown: ReactNode // the value as written in the question
  if (exact) {
    pv = sign * rng.pick(EXACT_PRIM[b])
    shown = <Ex v={RECIP.has(f) ? 1 / pv : pv} />
  } else if (RECIP.has(f)) {
    // csc θ = 2.5 → sin θ = 0.4; sec θ = −3 → cos θ = −1 over 3
    const rv = sign * rng.pick(b === 'tan' ? [0.4, 1.5, 2.5, 4, 5] : [1.25, 2.5, 3, 4, 5])
    pv = 1 / rv
    shown = nm(rv)
  } else {
    pv = sign * (b === 'tan' ? rng.pick([0.3, 0.6, 1.5, 2.5, 3.2, 4]) : rng.int(1, 9) / 10)
    if (b !== 'tan' && Math.abs(pv) === 0.5) pv = sign * 0.4
    shown = nm(pv)
  }
  const iv = rng.pick(['0-360', '0-360', '-360-0', '-360-360'] as const)
  const [lo, hi] = iv === '0-360' ? [0, 360] : iv === '-360-0' ? [-360, 0] : [-360, 360]
  const beta = deg(b === 'sin' ? Math.asin(Math.abs(pv)) : b === 'cos' ? Math.acos(Math.abs(pv)) : Math.atan(Math.abs(pv)))
  const quads = quadsFor(b, pv > 0)
  const princ = solveIn(b, pv, 0, 360).filter((t) => t < 360)
  const sols = solveIn(b, pv, lo, hi)
  const negClose = Math.max(...princ.map((t) => t - 360))
  const steps: PStep[] = []
  if (RECIP.has(f))
    steps.push({
      ask: <>Step 1: rewrite with {b}</>,
      choices: choose(rng, { key: 'ok', content: <>{b} θ = {exact ? <Ex v={pv} /> : <Fx n={Math.round(pv * 1000)} d={1000} />}</> }, [
        { key: 'a', content: <>{b} θ = {shown}</>, hint: `${f} θ = 1 ÷ ${b} θ: flip the value.` },
        { key: 'b', content: <>{b} θ = {exact ? <Ex v={-pv} /> : <Fx n={-Math.round(pv * 1000)} d={1000} />}</>, hint: 'Flipping keeps the sign.' },
        { key: 'c', content: <>{b === 'sin' ? 'cos' : 'sin'} θ = {exact ? <Ex v={pv} /> : <Fx n={Math.round(pv * 1000)} d={1000} />}</>, hint: `${f} is the reciprocal of ${b}.` },
      ]),
      show: showLine(<>{b} θ = {exact ? <Ex v={pv} /> : <Fx n={Math.round(pv * 1000)} d={1000} />}</>),
    })
  steps.push({
    ask: `Step ${steps.length + 1}: β and the quadrants`,
    choices: choose(rng, { key: 'ok', content: `β = ${ang(beta)}, ${pairTxt(quads)}` }, [
      ...PAIRS.filter((pr) => pr.join() !== quads.join()).slice(0, 6).map((pr) => ({ key: pr.join(), content: `β = ${ang(beta)}, ${pairTxt(pr)}`, hint: `CAST: ${b} is ${pv > 0 ? 'positive' : 'negative'} in quadrants ${quads.map((q) => QN[q]).join(' and ')}.` })),
      { key: 'co', content: `β = ${ang(90 - beta)}, ${pairTxt(quads)}`, hint: `Use ${b}⁻¹ of the positive value.` },
    ].slice(0, 5)),
    show: showLine(`β = ${ang(beta)}, ${pairTxt(quads)}`),
  })
  const wrongs: [number[], string][] = [
    [solveIn(b, -pv, lo, hi), 'Check the quadrants: CAST for the sign.'],
    [princ, iv === '0-360' ? 'Check the quadrants.' : 'Those are the principal angles. Shift them into the interval.'],
    [sols.map((t) => -t).sort((p, q) => p - q), 'Negative angles go clockwise: subtract 360° from each principal angle.'],
    [sols.slice(1), 'One is missing: check every quadrant in the interval.'],
    [[beta, 360 - beta].map((t) => (lo < 0 && hi <= 0 ? t - 360 : t)).sort((p, q) => p - q), 'Use the quadrants where the sign matches.'],
  ]
  steps.push({
    ask: <>Step {steps.length + 1}: every solution for {ang(lo)} ≤ θ ≤ {ang(hi)}</>,
    choices: choose(rng, { key: angList('θ', sols), content: angList('θ', sols) }, wrongs.filter(([w]) => w.length && angList('θ', w) !== angList('θ', sols)).map(([w, h]) => ({ key: angList('θ', w), content: angList('θ', w), hint: h }))),
    show: showLine(angList('θ', sols)),
  })
  if (iv === '0-360')
    steps.push({
      ask: `Step ${steps.length + 1}: the negative angle closest to 0° that also works`,
      choices: numChoices(rng, negClose, [[-Math.min(...princ), 'Subtract 360° from each principal angle, then pick the one closest to 0°.'], [Math.min(...princ.map((t) => t - 360)), 'There is one closer to 0°.'], [-beta, `−β only works in quadrant IV.`]], ang),
    })
  return withCast({ lines: [{ fn: b, v: pv }], sols }, prob(
    <>Solve for {ang(lo)} ≤ θ ≤ {ang(hi)}{iv === '0-360' ? ', then find the negative angle closest to 0° that also works' : ''}: <Big>{f} θ = {shown}</Big></>,
    steps,
    [
      ...(RECIP.has(f) ? [{ math: <>{b} θ = <Frac n="1" d={!exact && pv < 0 ? <>({shown})</> : shown} /> = {exact ? <Ex v={pv} /> : nm(pv, 4)}</>, note: 'flip to the primary ratio' }] : []),
      { math: <>β = {b}⁻¹({exact ? <Ex v={Math.abs(pv)} /> : nm(Math.abs(pv), 4)}) {isInt(beta) ? '=' : '≈'} {ang(beta)}</>, note: 'use the positive value; the sign only picks the quadrants' },
      { math: <>{pairTxt(quads)}: {princ.map(ang).join(', ')}</>, note: `CAST: ${b} is ${pv > 0 ? 'positive' : 'negative'} there` },
      ...(iv !== '0-360' ? [{ math: angList('θ', sols), note: iv === '-360-0' ? 'subtract 360° from each principal angle' : 'the principal angles, and each minus 360°' }] : [{ math: <>{princ.map((t) => ang(t - 360)).join(', ')} → closest to 0°: {ang(negClose)}</>, note: 'subtract 360° from each' }]),
    ],
    () => {
      for (const t of sols) if (!close({ sin: Math.sin, cos: Math.cos, tan: Math.tan }[b](rad(t)), pv, 1e-7)) return 'bad solution'
      if (iv === '-360-360' && sols.length !== 4) return 'expected 4'
      return sols.length ? null : 'no solutions'
    },
  ))
}

/* =================== 5. Signs without a calculator =================== */
function signs(rng: Rng): Problem {
  // part 1: two conditions pick one quadrant
  const Q = rng.int(1, 4)
  const fns = rng.shuffle<F6>(['sin', 'cos', 'tan', 'csc', 'sec', 'cot'])
  let c1: F6 = fns[0], c2: F6 = fns[1]
  for (const g of fns.slice(1)) if (BASE[g] !== BASE[c1]) { c2 = g; break }
  const pos = (f: F6, q: number) => quadsFor(BASE[f], true).includes(q)
  const okQ = [1, 2, 3, 4].filter((q) => pos(c1, q) === pos(c1, Q) && pos(c2, q) === pos(c2, Q))
  // part 2: the sign of a product or quotient
  const A = rng.pick([1, -1]) * rng.pick([100, 110, 160, 170, 200, 220, 250, 290, 310, 340])
  const g1 = rng.pick<F3>(['sin', 'cos', 'tan']), g2 = rng.pick<F3>(['sin', 'cos', 'tan'].filter((g) => g !== g1) as F3[])
  const op = rng.pick(['×', '÷'])
  const pA = principal(A), QA = quadOf(pA)
  const s1 = Math.sign(val6(g1, A)!), s2 = Math.sign(val6(g2, A)!)
  const prodPos = s1 * s2 > 0
  // part 3: sin θ + cos θ
  const B = rng.pick([100, 110, 120, 140, 150, 160, 200, 210, 230, 250, 290, 300, 320, 340, 20, 70].filter((x) => x % 45 !== 0))
  const sum = Math.sin(rad(B)) + Math.cos(rad(B)), bb = betaOf(B), QB = quadOf(B)
  const sS = Math.sign(Math.sin(rad(B))), sC = Math.sign(Math.cos(rad(B)))
  const reasons: [boolean, string][] = [
    [true, 'sin and cos are both positive'], [false, 'sin and cos are both negative'],
    [true, `|sin θ| > |cos θ| because β = ${bb}° > 45°, and sin is the positive one`],
    [false, `|sin θ| > |cos θ| because β = ${bb}° > 45°, and sin is the negative one`],
    [true, `|cos θ| > |sin θ| because β = ${bb}° < 45°, and cos is the positive one`],
    [false, `|cos θ| > |sin θ| because β = ${bb}° < 45°, and cos is the negative one`],
  ]
  const truth = (k: number) => {
    if (k === 0) return sS > 0 && sC > 0
    if (k === 1) return sS < 0 && sC < 0
    if (sS === sC) return false
    if (k === 2) return bb > 45 && sS > 0
    if (k === 3) return bb > 45 && sS < 0
    if (k === 4) return bb < 45 && sC > 0
    return bb < 45 && sC < 0
  }
  const rTxt = (k: number) => `${reasons[k][0] ? 'positive' : 'negative'}: ${reasons[k][1]}`
  const right = reasons.findIndex((_, k) => truth(k))
  const steps: PStep[] = [
    {
      ask: <>Step 1: where can θ be if {c1} θ {pos(c1, Q) ? '>' : '<'} 0 and {c2} θ {pos(c2, Q) ? '>' : '<'} 0?</>,
      choices: choose(rng, { key: okQ.join(), content: okQ.map((q) => `quadrant ${QN[q]}`).join(' and ') }, [1, 2, 3, 4].filter((q) => !okQ.includes(q)).map((q) => ({ key: `${q}`, content: `quadrant ${QN[q]}`, hint: `A reciprocal has the same sign as its ratio. Check both conditions in quadrant ${QN[q]}.` }))),
    },
    {
      ask: <>Step 2: is {op === '×' ? <>{g1} {argA(A)} × {g2} {argA(A)}</> : <Frac n={<>{g1} {argA(A)}</>} d={<>{g2} {argA(A)}</>} />} positive or negative?</>,
      choices: choose(rng, { key: `${QA}${prodPos}`, content: `quadrant ${QN[QA]}: ${prodPos ? 'positive' : 'negative'}` }, [
        { key: `${QA}${!prodPos}`, content: `quadrant ${QN[QA]}: ${prodPos ? 'negative' : 'positive'}`, hint: `In quadrant ${QN[QA]}, ${g1} is ${s1 > 0 ? '+' : '−'} and ${g2} is ${s2 > 0 ? '+' : '−'}.` },
        { key: `${(QA % 4) + 1}x`, content: `quadrant ${QN[(QA % 4) + 1]}: ${prodPos ? 'positive' : 'negative'}`, hint: A < 0 ? 'A negative angle turns clockwise.' : 'Sketch the angle.' },
        { key: `${(QA % 4) + 1}y`, content: `quadrant ${QN[(QA % 4) + 1]}: ${prodPos ? 'negative' : 'positive'}`, hint: A < 0 ? 'A negative angle turns clockwise.' : 'Sketch the angle.' },
      ]),
    },
    {
      ask: <>Step 3: is sin {B}° + cos {B}° positive or negative?</>,
      choices: choose(rng, { key: `r${right}`, content: rTxt(right) }, reasons.map((_, k) => k).filter((k) => k !== right).map((k) => ({ key: `r${k}`, content: rTxt(k), hint: `${B}° is in quadrant ${QN[QB]} with β = ${bb}°: check each sign, then which is bigger.` })).slice(0, 4)),
    },
  ]
  return prob(
    <>Without a calculator, answer three sign questions about CAST.</>,
    steps,
    [
      { math: <>{c1} {pos(c1, Q) ? '>' : '<'} 0 and {c2} {pos(c2, Q) ? '>' : '<'} 0 → {okQ.map((q) => QN[q]).join(' and ')}</>, note: 'a reciprocal has the same sign as the ratio it flips' },
      { math: <>{ang(A)} is in quadrant {QN[QA]}: {g1} {s1 > 0 ? '+' : '−'}, {g2} {s2 > 0 ? '+' : '−'} → {prodPos ? 'positive' : 'negative'}</>, note: 'like signs give +, unlike give −' },
      { math: <>{B}°: quadrant {QN[QB]}, β = {bb}° → {rTxt(right)}</>, note: 'if β > 45°, |sin θ| > |cos θ|; if β < 45°, |cos θ| > |sin θ|' },
    ],
    () => (okQ.length >= 1 && right >= 0 && (sum > 0) === reasons[right][0] ? null : 'sign logic wrong'),
  )
}

/* =================== 6. Exact expressions =================== */
type Piece = { f: F6; a: number; sq: boolean; c: number }
const pieceVal = (p: Piece, abs = false, noSq = false) => {
  const v = val6(p.f, p.a)!
  const u = abs ? Math.abs(v) : v
  return p.c * (p.sq && !noSq ? u * u : u)
}
/** n/d for a value with a small denominator, or null */
function toFrac(x: number): [number, number] | null {
  for (let d = 1; d <= 12; d++) if (isInt(x * d)) return [Math.round(x * d) || 0, d]
  return null
}
const PieceR = ({ p }: { p: Piece }) => <>{p.c === 1 ? '' : p.c === -1 ? '−' : p.c}{p.f}{p.sq ? '²' : ''} {p.a}°</>
function exactExpr(rng: Rng): Problem {
  const angs = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330, 0, 90, 180, 270]
  for (;;) {
    const t = rng.int(1, 4)
    let ps: Piece[], ops: string[]
    const pick = (sq: boolean): Piece => ({ f: rng.pick<F6>(['sin', 'cos', 'tan', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot']), a: rng.pick(angs), sq, c: 1 })
    if (t === 1) { ps = [{ ...pick(false), c: rng.pick([1, 2, 3]) }, pick(true)]; ops = [rng.pick(['+', '−'])] }
    else if (t === 2) { ps = [pick(false), pick(false), pick(false)]; ops = ['×', rng.pick(['+', '−'])] }
    else if (t === 3) {
      const a = rng.pick(angs.filter((x) => x % 90 !== 0)), pair = rng.pick([['sin', 'cos', '+'], ['sec', 'tan', '−'], ['csc', 'cot', '−']] as const)
      ps = [{ f: pair[0], a, sq: true, c: 1 }, { f: pair[1], a, sq: true, c: 1 }]; ops = [pair[2]]
    } else { ps = [pick(false), pick(false)]; ops = ['×'] }
    if (ps.some((p) => val6(p.f, p.a) === null)) continue
    const total = (abs = false, noSq = false) => {
      const v = ps.map((p) => pieceVal(p, abs, noSq))
      if (ops[0] === '×') return ops.length > 1 ? v[0] * v[1] + (ops[1] === '+' ? 1 : -1) * v[2] : v[0] * v[1]
      return v[0] + (ops[0] === '+' ? 1 : -1) * v[1]
    }
    const fr = toFrac(total())
    if (!fr || Math.abs(fr[0] / fr[1]) > 20) continue
    const val = fr[0] / fr[1] // exact, without floating-point noise
    if (ps.every((p) => p.a <= 90) && t !== 3 && rng.chance(0.7)) continue // mostly use CAST
    const key = ps.find((p) => p.a > 90 && p.a % 90 !== 0) ?? ps[0]
    const kv = val6(key.f, key.a)!
    const expr = ps.map((p, k) => <span key={k}>{k > 0 && ` ${ops[k - 1]} `}<PieceR p={p} /></span>)
    const altA = toFrac(total(true)), altB = toFrac(total(false, true))
    const wrong: [number, string][] = []
    if (altA) wrong.push([total(true), 'Use CAST for the sign of each value.'])
    if (altB && ps.some((p) => p.sq)) wrong.push([total(false, true), 'sin² θ means (sin θ)²: square the value.'])
    wrong.push([-val, 'Check the signs.'])
    const steps: PStep[] = [
      {
        ask: <>Step 1: <PieceR p={{ ...key, sq: false, c: 1 }} /> =</>,
        choices: choose(rng, { key: vKey(kv), content: <Ex v={kv} /> }, [
          { key: vKey(-kv), content: <Ex v={-kv} />, hint: `CAST: check the sign in quadrant ${QN[quadOf(key.a)] || 'on the axis'}.` },
          ...(kv !== 0 ? [{ key: vKey(1 / kv), content: <Ex v={1 / kv} />, hint: 'Check which ratio: you may have flipped it.' }] : []),
          { key: vKey(kv === 0 ? 1 : 2 * kv), content: <Ex v={kv === 0 ? 1 : 2 * kv} />, hint: 'Use the special triangle for β.' },
          { key: 'u', content: UNDEF, hint: 'Only dividing by 0 has no value.' },
        ]),
        show: showLine(<><PieceR p={{ ...key, sq: false, c: 1 }} /> = <Ex v={kv} /></>),
      },
      {
        ask: 'Step 2: the exact value of the whole expression',
        choices: numChoices(rng, val, wrong, (x) => { const f2 = toFrac(x); return f2 ? <Fx n={f2[0]} d={f2[1]} /> : nm(x) }),
      },
    ]
    return prob(
      <>Evaluate exactly: <Big>{expr}</Big></>,
      steps,
      [
        { math: <>{ps.map((p, k) => <span key={k}>{k > 0 && ', '}{p.f} {p.a}° = <Ex v={val6(p.f, p.a)!} /></span>)}</>, note: 'β and CAST for each one' },
        { math: <>{expr} = <Fx n={fr[0]} d={fr[1]} /></>, note: ps.some((p) => p.sq) ? 'square before adding' : 'substitute and simplify' },
      ],
      () => (close(total(), fr[0] / fr[1]) ? null : 'value wrong'),
    )
  }
}

/* =================== 7. Isolate the ratio, then solve =================== */
type Eqn = { text: ReactNode; fn: F6; v: number[]; iso: ReactNode; exact: boolean }
function makeEqn(rng: Rng): Eqn {
  const sg = rng.chance(0.5) ? 1 : -1
  const pm = (s: number) => (s > 0 ? '−' : '+') // "a f − b = 0" gives f = +b over a
  const k = rng.int(0, 7)
  const f3 = rng.pick<F3>(['sin', 'cos'])
  switch (k) {
    case 0: return { text: <>2{f3} θ {pm(sg)} 1 = 0</>, fn: f3, v: [sg * 0.5], iso: <>{f3} θ = <Ex v={sg * 0.5} /></>, exact: true }
    case 1: return { text: <>√2 {f3} θ {pm(sg)} 1 = 0</>, fn: f3, v: [sg / Math.SQRT2], iso: <>{f3} θ = <Ex v={sg / Math.SQRT2} /></>, exact: true }
    case 2: return { text: <>2{f3} θ {pm(sg)} √3 = 0</>, fn: f3, v: [(sg * Math.sqrt(3)) / 2], iso: <>{f3} θ = <Ex v={(sg * Math.sqrt(3)) / 2} /></>, exact: true }
    case 3: {
      const t = rng.pick([1, Math.sqrt(3)])
      return { text: <>tan θ {pm(sg)} {t === 1 ? '1' : '√3'} = 0</>, fn: 'tan', v: [sg * t], iso: <>tan θ = <Ex v={sg * t} /></>, exact: true }
    }
    case 4: {
      const m = rng.int(2, 4), r = rng.pick<F6>(['sec', 'csc'])
      return { text: <>{m} {r} θ {pm(sg)} {2 * m} = 0</>, fn: r, v: [sg * 2], iso: <>{r} θ = <Ex v={sg * 2} /></>, exact: true }
    }
    case 5: {
      let p: number, q: number
      do { q = rng.int(3, 9); p = rng.int(1, q - 1) } while (gcd(p, q) !== 1 || 2 * p === q)
      return { text: <>{q} {f3} θ {pm(sg)} {p} = 0</>, fn: f3, v: [(sg * p) / q], iso: <>{f3} θ = <Fx n={sg * p} d={q} /></>, exact: false }
    }
    case 6: {
      let p: number, q: number
      do { q = rng.int(3, 9); p = rng.int(1, q - 1) } while (gcd(p, q) !== 1 || 2 * p === q)
      const r = rng.pick<F6>(['sec', 'csc'])
      return { text: <>{p} {r} θ {pm(sg)} {q} = 0</>, fn: r, v: [(sg * q) / p], iso: <>{r} θ = <Fx n={sg * q} d={p} /></>, exact: false }
    }
    default: {
      const pick = rng.pick([['4', 'sin', '1', 0.5], ['4', 'cos', '3', Math.sqrt(3) / 2], ['2', 'sin', '1', 1 / Math.SQRT2], ['3', 'tan', '1', 1 / Math.sqrt(3)], ['', 'tan', '3', Math.sqrt(3)]] as const)
      return { text: <>{pick[0]}{pick[1]}² θ = {pick[2]}</>, fn: pick[1], v: [pick[3], -pick[3]], iso: <>{pick[1]} θ = ±<Ex v={pick[3]} /></>, exact: true }
    }
  }
}
function isolateSolve(rng: Rng): Problem {
  const e = makeEqn(rng)
  const b = BASE[e.fn]
  const pvs = e.v.map((x) => (RECIP.has(e.fn) ? 1 / x : x))
  const sols = [...new Set(pvs.flatMap((pv) => solveIn(b, pv, 0, 360)))].sort((p, q) => p - q)
  const beta = deg(b === 'sin' ? Math.asin(Math.abs(pvs[0])) : b === 'cos' ? Math.acos(Math.abs(pvs[0])) : Math.atan(Math.abs(pvs[0])))
  const isoW: Choice[] = [
    { key: 'neg', content: <>{e.fn} θ = {e.v.length > 1 ? <Ex v={e.v[0]} /> : e.exact ? <Ex v={-e.v[0]} /> : <Fx n={-Math.round(e.v[0] * 1e4)} d={1e4} />}</>, hint: e.v.length > 1 ? 'A square root gives ± two values.' : 'Moving a term across the = changes its sign.' },
    { key: 'flip', content: <>{e.fn} θ = {e.exact ? <Ex v={1 / e.v[0]} /> : <Fx n={Math.round(1e4 / e.v[0])} d={1e4} />}</>, hint: 'Divide by the coefficient: the number in front goes on the bottom.' },
    { key: 'other', content: <>{e.fn === 'tan' ? 'sin' : 'tan'} θ = {e.exact ? <Ex v={e.v[0]} /> : <Fx n={Math.round(e.v[0] * 1e4)} d={1e4} />}</>, hint: 'Keep the same ratio.' },
  ]
  const half = sols.filter((t) => pvs.length < 2 || close({ sin: Math.sin, cos: Math.cos, tan: Math.tan }[b](rad(t)), pvs[0], 1e-7))
  const steps: PStep[] = [
    { ask: 'Step 1: isolate the trig ratio', choices: choose(rng, { key: 'ok', content: e.iso }, isoW), show: showLine(e.iso) },
    { ask: 'Step 2: the related acute angle β', choices: numChoices(rng, beta, [[90 - beta, `Use ${b}⁻¹.`], [b === 'tan' ? 45 : 60 === Math.round(beta) ? 30 : 60, 'Check the special triangle.']], ang), show: showLine(`β = ${ang(beta)}`) },
    {
      ask: 'Step 3: every solution for 0° ≤ θ ≤ 360°',
      choices: choose(rng, { key: angList('θ', sols), content: angList('θ', sols) }, ([
        [half, 'Don’t forget the ±: both signs give solutions.'],
        [solveIn(b, -pvs[0], 0, 360), 'Check the sign after isolating.'],
        [sols.slice(1), 'One is missing: check every quadrant.'],
        [[beta, 180 + beta].map((x) => (isInt(x) ? Math.round(x) : x)), 'Use CAST to pick the quadrants.'],
      ] as [number[], string][]).filter(([w]) => w.length && angList('θ', w) !== angList('θ', sols)).map(([w, h]) => ({ key: angList('θ', w), content: angList('θ', w), hint: h }))),
    },
  ]
  return withCast({ lines: pvs.map((v) => ({ fn: b, v })), sols }, prob(
    <>Solve for 0° ≤ θ ≤ 360°: <Big>{e.text}</Big></>,
    steps,
    [
      { math: e.iso, note: 'isolate, like solving for x' },
      ...(RECIP.has(e.fn) ? [{ math: <>{b} θ = {pvs.length > 1 ? '±' : ''}{e.exact ? <Ex v={pvs[0]} /> : nm(pvs[0], 4)}</>, note: 'flip to the primary ratio' }] : []),
      { math: <>β {isInt(beta) ? '=' : '≈'} {ang(beta)}</>, note: 'use the positive value' },
      { math: angList('θ', sols), note: pvs.length > 1 ? 'both signs: all four quadrants' : 'CAST picks two quadrants' },
    ],
    () => {
      for (const t of sols) if (!pvs.some((pv) => close({ sin: Math.sin, cos: Math.cos, tan: Math.tan }[b](rad(t)), pv, 1e-7))) return 'bad solution'
      return sols.length ? null : 'none'
    },
  ))
}

export const castKinds11: Kind[] = [
  { id: 'angleinfo', test: 'all', label: 'Principal & negative angles', group: 'Ratios', make: angleInfo },
  { id: 'exactany', test: 'all', label: 'Exact values (any angle)', group: 'Ratios', make: exactAny },
  { id: 'ratiosign', test: 'all', label: 'One ratio and a sign', group: 'Ratios', make: ratioSign },
  { id: 'signs11', test: 'all', label: 'Signs without a calculator', group: 'Ratios', make: signs },
  { id: 'exactexpr', test: 'all', label: 'Exact expressions', group: 'Ratios', make: exactExpr },
  { id: 'solvecast', printLast: true, test: 'all', label: 'Solve with CAST', group: 'Equations', make: solveCast },
  { id: 'isolate', printLast: true, test: 'all', label: 'Isolate, then solve', group: 'Equations', make: isolateSolve },
]

