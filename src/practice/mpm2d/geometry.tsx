/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 10 (MPM2D): analytic geometry and linear systems. Proved on linear-systems (where two lines meet), slope, and
   Pythagoras (the distance formula). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const nz = (rng: Rng, lo: number, hi: number) => {
  let v = 0
  while (v === 0) v = rng.int(lo, hi)
  return v
}
const pt = (x: number, y: number) => `(${nm(x)}, ${nm(y)})`
const par = (x: number) => (x < 0 ? `(${nm(x)})` : nm(x))

/* ---------- rationals ---------- */
type Q = [number, number]
const red = ([p, q]: Q): Q => {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(Math.abs(p), q) || 1
  return [p / g, q / g]
}
const QN = ({ x }: { x: Q }) => {
  const [p, q] = red(x)
  return q === 1 ? <>{nm(p)}</> : <>{p < 0 && '−'}<FracNum n={Math.abs(p)} d={q} /></>
}
/** y = mx + b with rational m and b */
const LineEq = ({ m, b }: { m: Q; b: Q }) => {
  const [mp, mq] = red(m), [bp, bq] = red(b)
  const mx = mp === 0 ? null : mq === 1 && Math.abs(mp) === 1 ? <>{mp < 0 && '−'}x</> : <><QN x={[mp, mq]} />x</>
  const bb = bp === 0 ? null : <>{mx ? (bp < 0 ? ' − ' : ' + ') : bp < 0 ? '−' : ''}<QN x={[Math.abs(bp), bq]} /></>
  return <>y = {mx}{bb}{!mx && !bb && '0'}</>
}
const lkey = (m: Q, b: Q) => `${red(m).join('/')}|${red(b).join('/')}`

/* =================== Midpoint and length =================== */
function mid2(rng: Rng): Problem {
  const x1 = rng.int(-8, 8), y1 = rng.int(-8, 8), x2 = rng.int(-8, 8), y2 = rng.int(-8, 8)
  if (x1 === x2 && y1 === y2) return mid2(rng)
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  const steps: PStep[] = [{ ask: 'Midpoint:', choices: choose(rng, { key: 'ok', content: pt(mx, my) }, [
    { key: 'd', content: pt((x2 - x1) / 2, (y2 - y1) / 2), hint: 'Add the coordinates, don’t subtract: the midpoint is the average.' },
    { key: 's', content: pt(x1 + x2, y1 + y2), hint: 'Divide each sum by 2.' },
    { key: 'w', content: pt((x1 + y1) / 2, (x2 + y2) / 2), hint: 'Average the two x-values together, then the two y-values.' },
    { key: 'h', content: pt(x1 + (x2 - x1) / 4, y1 + (y2 - y1) / 4), hint: 'The midpoint is halfway: divide the sums by 2.' },
  ]) }]
  return prob(<>Find the midpoint of the line segment from A{pt(x1, y1)} to B{pt(x2, y2)}.</>, steps, [
    { math: <>M = (<Frac n={`${nm(x1)} + ${par(x2)}`} d="2" />, <Frac n={`${nm(y1)} + ${par(y2)}`} d="2" />) = {pt(mx, my)}</>, note: 'average the x-coordinates and the y-coordinates' },
  ])
}

function dist2(rng: Rng): Problem {
  const triple = rng.pick([[3, 4], [6, 8], [5, 12], [8, 6], [4, 3], [12, 5], [2, 5], [1, 7], [4, 6], [3, 9]])
  const x1 = rng.int(-6, 6), y1 = rng.int(-6, 6)
  const dx = triple[0] * rng.pick([1, -1]), dy = triple[1] * rng.pick([1, -1])
  const x2 = x1 + dx, y2 = y1 + dy
  const d = Math.hypot(dx, dy)
  const steps: PStep[] = [{ ask: 'Length:', choices: numChoices(rng, d, [[Math.abs(dx) + Math.abs(dy), 'The distance is the hypotenuse, not the sum of the legs: square, add, square-root.'], [dx * dx + dy * dy, 'Take the square root at the end.'], [Math.sqrt(Math.abs(dx * dx - dy * dy)) || d + 2, 'Add the squares; don’t subtract.']], (x) => `${nm(x, 2)} units`, () => d + rng.pick([-2, -1, 1, 2])) }]
  return prob(<>Find the length of the line segment from P{pt(x1, y1)} to Q{pt(x2, y2)}. Round to two decimal places if needed.</>, steps, [
    { math: <>Δx = {nm(dx)}, Δy = {nm(dy)}</>, note: 'the run and rise form a right triangle' },
    { math: <>d = √(({nm(dx)})² + ({nm(dy)})²) = √{dx * dx + dy * dy} ≈ {nm(d, 2)}</>, note: 'Pythagoras: d² = Δx² + Δy²' },
  ])
}

/* =================== Perpendicular lines =================== */
function perp2(rng: Rng): Problem {
  const m: Q = rng.pick([[2, 1], [3, 1], [-2, 1], [1, 4], [-4, 3], [1, 2], [-3, 4], [2, 3], [-1, 3], [4, 1], [3, 2], [-5, 2]] as Q[])
  const bg = rng.int(-6, 6)
  const x0 = rng.int(-6, 6), y0 = rng.int(-6, 6)
  const mp: Q = red([-m[1], m[0]])
  const b: Q = red([y0 * mp[1] - mp[0] * x0, mp[1]])
  const opt = (mm: Q, bb: Q, hint?: string) => ({ key: lkey(mm, bb), content: <LineEq m={mm} b={bb} />, hint })
  const bpar: Q = red([y0 * m[1] - m[0] * x0, m[1]])
  const bwrongSign: Q = red([y0 * mp[1] + mp[0] * x0, mp[1]])
  const steps: PStep[] = [
    { ask: 'Step 1: perpendicular slope', choices: choose(rng, { key: red(mp).join('/'), content: <QN x={mp} /> }, [
      { key: red([m[1], m[0]]).join('/'), content: <QN x={[m[1], m[0]]} />, hint: 'Flip AND change the sign: negative reciprocal.' },
      { key: red([-m[0], m[1]]).join('/'), content: <QN x={[-m[0], m[1]]} />, hint: 'Change the sign AND flip it.' },
      { key: red(m).join('/'), content: <QN x={m} />, hint: 'That slope makes a parallel line.' },
    ]), show: showLine(<>m = <QN x={mp} /></>) },
    { ask: 'Step 2: the equation', choices: choose(rng, opt(mp, b), [opt(m, bpar, 'Use the perpendicular slope, not the original.'), opt(mp, bwrongSign, `Substitute carefully: ${nm(y0)} = m(${nm(x0)}) + b, then solve for b.`), opt(mp, [bg, 1], 'Find a new b using the given point.'), opt([-mp[0], mp[1]], b, 'Perpendicular slopes have opposite signs.')]) },
  ]
  return prob(<>Find the equation of the line through {pt(x0, y0)} that is perpendicular to<Big><LineEq m={m} b={[bg, 1]} /></Big></>, steps, [
    { math: <>m<sub>⊥</sub> = <QN x={mp} /></>, note: 'perpendicular slopes are negative reciprocals (their product is −1)' },
    { math: <>{nm(y0)} = (<QN x={mp} />)({nm(x0)}) + b → b = <QN x={b} /></>, note: 'put the point into y = mx + b' },
    { math: <LineEq m={mp} b={b} />, note: '' },
  ], () => (Math.abs((mp[0] / mp[1]) * (m[0] / m[1]) + 1) < 1e-9 && Math.abs((mp[0] / mp[1]) * x0 + b[0] / b[1] - y0) < 1e-9 ? null : 'perpendicular line wrong'))
}

/* =================== Circles centred at the origin =================== */
function circle2(rng: Rng): Problem {
  const [a, b] = rng.pick([[3, 4], [6, 8], [5, 12], [1, 2], [2, 3], [4, 7], [0, 5], [5, 5], [2, 6]])
  const x = a * rng.pick([1, -1]), y = b * rng.pick([1, -1])
  const r2 = x * x + y * y
  if (rng.chance(0.5)) {
    const steps: PStep[] = [{ ask: 'The equation:', choices: choose(rng, { key: 'ok', content: `x² + y² = ${r2}` }, [
      { key: 'r', content: `x² + y² = ${nm(Math.sqrt(r2), 2)}`, hint: 'The right side is r², not r.' },
      { key: 'sum', content: `x² + y² = ${Math.abs(x) + Math.abs(y)}`, hint: 'Square each coordinate first.' },
      { key: 'sq', content: `x² + y² = ${r2 * r2}`, hint: `r² = ${nm(x)}² + ${par(y)}² = ${r2}.` },
    ]) }]
    return prob(<>A circle centred at the origin passes through {pt(x, y)}. What is its equation?</>, steps, [
      { math: <>r² = ({nm(x)})² + ({nm(y)})² = {r2}</>, note: 'every point on the circle is r from the centre: Pythagoras' },
      { math: <>x² + y² = {r2}</>, note: '' },
    ])
  }
  // never 0 or less: x² + y² = −1 is not a circle
  const R2 = r2 + rng.pick(r2 > 6 ? [-6, -2, 0, 0, 3, 7] : [-3, -2, 0, 0, 3, 7])
  const where = r2 < R2 ? 'inside' : r2 === R2 ? 'on' : 'outside'
  const steps: PStep[] = [{ ask: 'The point is', choices: choose(rng, { key: where, content: `${where} the circle` }, ['inside', 'on', 'outside'].filter((w) => w !== where).map((w) => ({ key: w, content: `${w} the circle`, hint: `x² + y² = ${r2}; compare with r² = ${R2}.` })).concat([{ key: 'cant', content: 'can’t tell without a graph', hint: 'Compare x² + y² with r².' }])) }]
  return prob(<>Is the point {pt(x, y)} inside, on, or outside the circle x² + y² = {R2}?</>, steps, [
    { math: <>({nm(x)})² + ({nm(y)})² = {r2}</>, note: 'the square of its distance from the centre' },
    { math: <>{r2} {r2 < R2 ? '<' : r2 === R2 ? '=' : '>'} {R2}: {where}</>, note: 'smaller than r² is inside, equal is on, bigger is outside' },
  ], () => (R2 > 0 ? null : 'not a circle'))
}

/* =================== Linear systems =================== */
function sys2(rng: Rng): Problem {
  const x = rng.int(-6, 6), y = rng.int(-6, 6)
  let a1 = 0, b1 = 0, a2 = 0, b2 = 0
  while (a1 * b2 - a2 * b1 === 0) { a1 = nz(rng, -4, 5); b1 = nz(rng, -4, 5); a2 = nz(rng, -4, 5); b2 = nz(rng, -4, 5) }
  const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y
  const eq = (a: number, b: number, c: number) => `${a === 1 ? '' : a === -1 ? '−' : nm(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${nm(c)}`
  const steps: PStep[] = [{ ask: 'The solution:', choices: choose(rng, { key: 'ok', content: pt(x, y) }, [
    { key: 'sw', content: pt(y, x), hint: 'Check: substitute your (x, y) into BOTH equations.' },
    { key: 'neg', content: pt(-x, y), hint: 'Check the signs when you eliminate.' },
    { key: 'ny', content: pt(x, -y || 1), hint: 'Check the second variable by putting x back into an equation.' },
    { key: 'off', content: pt(x + 1, y - 1), hint: 'It must satisfy both equations.' },
  ]) }]
  return prob(<>Solve the linear system:<Big>{eq(a1, b1, c1)}<br />{eq(a2, b2, c2)}</Big></>, steps, [
    { math: <>multiply to match a coefficient, then add or subtract</>, note: `e.g. multiply the first by ${nm(a2)} and the second by ${nm(a1)}, then subtract to eliminate x` },
    { math: <>({nm(a2 * b1)} − {par(a1 * b2)})y = {nm(a2 * c1)} − {par(a1 * c2)} → y = {nm(y)}</>, note: '' },
    { math: <>x = {nm(x)}</>, note: 'substitute y back into either equation' },
    { math: <>check: {eq(a1, b1, c1)} ✓ and {eq(a2, b2, c2)} ✓</>, note: `the lines cross at ${pt(x, y)}` },
  ])
}

function syswd2(rng: Rng): Problem {
  const [A, B] = rng.pick([['adult', 'student'], ['large', 'small'], ['hardcover', 'paperback']])
  const pa = rng.pick([12, 15, 18, 20, 25]), pb = rng.pick([5, 6, 8, 9, 10])
  const na = rng.int(20, 120), nb = rng.int(20, 150)
  const N = na + nb, T = pa * na + pb * nb
  const item = A === 'adult' ? 'tickets' : A === 'large' ? 'pizzas' : 'books'
  const steps: PStep[] = [
    { ask: 'Step 1: the system', choices: choose(rng, { key: 'ok', content: `a + s = ${N},  ${pa}a + ${pb}s = ${T}` }, [
      { key: 'sw', content: `a + s = ${T},  ${pa}a + ${pb}s = ${N}`, hint: 'One equation counts items, the other counts money.' },
      { key: 'pr', content: `a + s = ${N},  ${pb}a + ${pa}s = ${T}`, hint: `Each ${A} costs $${pa}.` },
      { key: 'one', content: `${pa}a + ${pb}s = ${N},  a + s = ${T}`, hint: 'The total number goes with a + s.' },
    ]), show: showLine(`a + s = ${N},  ${pa}a + ${pb}s = ${T}`) },
    { ask: `Step 2: the number of ${A} ${item}`, choices: numChoices(rng, na, [[nb, `That’s the number of ${B} ${item}.`], [Math.round(T / (pa + pb)), 'Solve the system; don’t divide the total by the sum of the prices.'], [N - na + 5, 'Substitute back to check.']], (x) => nm(x), () => na + rng.pick([-10, -5, 5, 10])) },
  ]
  return prob(<>A shop sold {N} {item}, some {A} at ${pa} each and the rest {B} at ${pb} each, for a total of ${T}. How many {A} {item} were sold? Let a be the number of {A} and s the number of {B}.</>, steps, [
    { math: <>a + s = {N} and {pa}a + {pb}s = {T}</>, note: 'one equation for the count, one for the money' },
    { math: <>{pa}a + {pb}({N} − a) = {T} → {pa - pb}a = {T - pb * N} → a = {na}</>, note: 'substitute s = N − a' },
    { math: <>s = {N} − {na} = {nb}</>, note: '' },
  ], () => (pa * na + pb * nb === T ? null : 'system wrong'))
}

const TERMS: { q: ReactNode; a: string; wrong: [string, string][]; why: string }[] = [
  { q: 'A line segment from a vertex of a triangle to the midpoint of the opposite side is a…', a: 'median', wrong: [['altitude', 'An altitude is perpendicular to the opposite side.'], ['perpendicular bisector', 'A perpendicular bisector doesn’t have to pass through a vertex.'], ['diagonal', 'Triangles don’t have diagonals.']], why: 'the three medians meet at the centroid, the balance point' },
  { q: 'A line segment from a vertex perpendicular to the opposite side is an…', a: 'altitude', wrong: [['median', 'A median goes to the midpoint, not at a right angle.'], ['perpendicular bisector', 'A perpendicular bisector starts at a midpoint, not a vertex.'], ['angle bisector', 'An angle bisector splits the angle in half.']], why: 'the three altitudes meet at the orthocentre' },
  { q: 'A line through the midpoint of a side, at 90° to it, is a…', a: 'perpendicular bisector', wrong: [['median', 'A median joins the midpoint to a vertex.'], ['altitude', 'An altitude starts at a vertex.'], ['tangent', 'A tangent touches a circle once.']], why: 'the three perpendicular bisectors meet at the circumcentre, the centre of the circle through all three vertices' },
  { q: 'Where do the three medians of a triangle meet?', a: 'the centroid', wrong: [['the circumcentre', 'That is where the perpendicular bisectors meet.'], ['the orthocentre', 'That is where the altitudes meet.'], ['the midpoint', 'Each side has its own midpoint.']], why: 'it is the triangle’s centre of mass' },
  { q: <>Two lines have slopes 3 and −<Frac n="1" d="3" />. The lines are…</>, a: 'perpendicular', wrong: [['parallel', 'Parallel lines have equal slopes.'], ['the same line', 'Different slopes means different lines.'], ['neither', 'Multiply the slopes: the product is −1.']], why: 'perpendicular slopes multiply to −1' },
  { q: 'A linear system has two lines with the same slope but different y-intercepts. How many solutions?', a: 'none', wrong: [['one', 'Parallel lines never meet.'], ['infinitely many', 'That happens when the lines are the same line.'], ['two', 'Two straight lines can’t cross twice.']], why: 'parallel, distinct lines never intersect' },
]
function geoterms(rng: Rng): Problem {
  const it = rng.pick(TERMS)
  const steps: PStep[] = [{ ask: 'Choose one:', choices: choose(rng, { key: it.a, content: it.a }, it.wrong.map(([w, h]) => ({ key: w, content: w, hint: h }))) }]
  return prob(<>{it.q}</>, steps, [{ math: <>{it.a}</>, note: it.why }])
}

export const geometryKinds10: Kind[] = [
  { id: 'sys2', label: 'Solve a linear system', group: 'Linear systems', make: sys2 },
  { id: 'syswd2', label: 'Linear system word problems', group: 'Linear systems', make: syswd2 },
  { id: 'mid2', label: 'Midpoint', group: 'Analytic geometry', make: mid2 },
  { id: 'dist2', label: 'Length of a line segment', group: 'Analytic geometry', make: dist2 },
  { id: 'perp2', label: 'Perpendicular lines', group: 'Analytic geometry', make: perp2 },
  { id: 'circle2', label: 'Circles x² + y² = r²', group: 'Analytic geometry', make: circle2 },
  { id: 'geoterms', label: 'Medians, altitudes & bisectors', group: 'Analytic geometry', make: geoterms },
]
