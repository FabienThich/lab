/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* MCV4U: vectors, lines and planes. Vectors are written as [x, y, z], the Ontario textbook form. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
type V = number[]
const vec = (rng: Rng, n: number): V => Array.from({ length: n }, () => rng.int(-6, 6))
const show = (v: V) => `[${v.map((x) => nm(x)).join(', ')}]`
const add = (a: V, b: V) => a.map((x, i) => x + b[i])
const scale = (k: number, a: V) => a.map((x) => k * x)
const dot = (a: V, b: V) => a.reduce((s, x, i) => s + x * b[i], 0)
const mag = (a: V) => Math.sqrt(dot(a, a))
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const U = ({ n }: { n: string }) => <span className="math">{n}&#8407;</span>
const par = (x: number) => (x < 0 ? `(${nm(x)})` : nm(x))
const vChoices = (rng: Rng, right: V, wrong: [V, string][]) =>
  choose(rng, { key: show(right), content: show(right) }, wrong.map(([w, h]) => ({ key: show(w), content: show(w), hint: h })))

/* =================== Vector operations =================== */
function vecops12(rng: Rng): Problem {
  const n = rng.pick([2, 3]), u = vec(rng, n), v = vec(rng, n)
  if (mag(u) === 0 || mag(v) === 0) return vecops12(rng)
  const k = rng.pick([2, 3, -2]), m = rng.pick([1, 2, -1])
  const w = add(scale(k, u), scale(-m, v))
  if (rng.chance(0.6)) {
    const steps: PStep[] = [{ ask: 'Result:', choices: vChoices(rng, w, [
      [add(scale(k, u), scale(m, v)), 'Subtracting a vector subtracts each component.'],
      [add(u, scale(-m, v)), `Multiply EVERY component of u by ${k}.`],
      [add(scale(k, u), scale(-1, v)), `Multiply v by ${m} before subtracting.`],
      [w.map((x, i) => (i === 0 ? x + 1 : x)), 'Check the first component.'],
    ]) }]
    const expr = <>{k === 1 ? '' : nm(k)}<U n="u" /> {m < 0 ? '+' : '−'} {Math.abs(m) === 1 ? '' : Math.abs(m)}<U n="v" /></>
    return prob(<>Given <U n="u" /> = {show(u)} and <U n="v" /> = {show(v)}, find {expr}.</>, steps, [
      { math: <>{show(scale(k, u))} − {show(scale(m, v))}</>, note: 'scalar multiplication: multiply each component' },
      { math: <>= {show(w)}</>, note: 'subtract component by component' },
    ])
  }
  const M = mag(u)
  const steps: PStep[] = [{ ask: <>|<U n="u" />| ≈</>, choices: numChoices(rng, M, [[u.reduce((s, x) => s + Math.abs(x), 0), 'Square each component, add, then take the square root.'], [dot(u, u), 'Take the square root at the end.'], [Math.sqrt(Math.abs(u.reduce((s, x) => s + x, 0))), 'Square the components BEFORE adding.']], (x) => nm(x, 2)) }]
  return prob(<>Find the magnitude of <U n="u" /> = {show(u)}.</>, steps, [
    { math: <>|<U n="u" />| = √({u.map((x) => `${par(x)}²`).join(' + ')}) = √{dot(u, u)} ≈ {nm(M, 2)}</>, note: 'Pythagoras in each direction' },
  ])
}

/* =================== Dot product =================== */
function dot12(rng: Rng): Problem {
  const n = rng.pick([2, 3]), u = vec(rng, n), v = vec(rng, n)
  if (mag(u) === 0 || mag(v) === 0) return dot12(rng)
  const d = dot(u, v)
  if (rng.chance(0.5)) {
    const steps: PStep[] = [{ ask: <><U n="u" /> · <U n="v" /> =</>, choices: numChoices(rng, d, [[d + 2 * u[0] * v[0] || d + 3, 'Multiply matching components, then add.'], [u.reduce((s, x) => s + x, 0) * v.reduce((s, x) => s + x, 0), 'Multiply component by component (x with x, y with y), not the sums.'], [-d || 5, 'Check the signs of the products.']], (x) => nm(x)) }]
    return prob(<>Find <U n="u" /> · <U n="v" /> for <U n="u" /> = {show(u)} and <U n="v" /> = {show(v)}</>, steps, [
      { math: <>{u.map((x, i) => `${par(x)}(${nm(v[i])})`).join(' + ')} = {nm(d)}</>, note: 'the dot product is a number (a scalar)' },
      { math: <>{d === 0 ? 'the vectors are perpendicular' : d > 0 ? 'positive: the angle is acute' : 'negative: the angle is obtuse'}</>, note: 'because u · v = |u||v| cos θ' },
    ])
  }
  const cosT = Math.max(-1, Math.min(1, d / (mag(u) * mag(v))))
  if (Math.abs(cosT) > 0.995) return dot12(rng)
  const th = (Math.acos(cosT) * 180) / Math.PI
  const steps: PStep[] = [{ ask: 'θ ≈', choices: numChoices(rng, th, [[180 - th, 'Keep the sign of the dot product: a negative cosine means an obtuse angle.'], [(Math.acos(Math.min(1, Math.abs(d) / (dot(u, u) * dot(v, v) || 1))) * 180) / Math.PI, 'Divide by the product of the MAGNITUDES (square roots).'], [90 - th, 'Use cos⁻¹, not sin⁻¹.'], [th > 90 ? th - 35 : th + 35, 'Recalculate cos θ: dot product over the product of the magnitudes.']], (x) => `${nm(x, 0)}°`, () => th + rng.pick([-12, -6, 6, 12])) }]
  return prob(<>Find the angle between <U n="u" /> = {show(u)} and <U n="v" /> = {show(v)}, to the nearest degree.</>, steps, [
    { math: <>cos θ = <Frac n={<><U n="u" /> · <U n="v" /></>} d={<>|<U n="u" />||<U n="v" />|</>} /> = <Frac n={nm(d)} d={<>√{dot(u, u)} × √{dot(v, v)}</>} /></>, note: 'from the cosine law applied to the triangle u, v, u − v' },
    { math: <>θ ≈ {nm(th, 0)}°</>, note: '' },
  ])
}

/* =================== Cross product =================== */
function cross12(rng: Rng): Problem {
  const u = vec(rng, 3), v = vec(rng, 3)
  const c = cross(u, v)
  if (mag(c) === 0) return cross12(rng)
  if (rng.chance(0.6)) {
    const steps: PStep[] = [{ ask: <><U n="u" /> × <U n="v" /> =</>, choices: vChoices(rng, c, [
      [cross(v, u), 'Order matters: v × u = −(u × v).'],
      [u.map((x, i) => x * v[i]), 'That multiplies matching components. The cross product uses the cover-up pattern.'],
      [[c[0], -c[1], c[2]], 'Check the middle component: u₃v₁ − u₁v₃.'],
    ]) }]
    return prob(<>Find <U n="u" /> × <U n="v" /> for <U n="u" /> = {show(u)} and <U n="v" /> = {show(v)}.</>, steps, [
      { math: <>[u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁]</>, note: 'the cross product formula' },
      { math: <>[{par(u[1])}({nm(v[2])}) − {par(u[2])}({nm(v[1])}), {par(u[2])}({nm(v[0])}) − {par(u[0])}({nm(v[2])}), {par(u[0])}({nm(v[1])}) − {par(u[1])}({nm(v[0])})] = {show(c)}</>, note: '' },
      { math: <>check: {show(c)} · <U n="u" /> = {dot(c, u)}, {show(c)} · <U n="v" /> = {dot(c, v)}</>, note: 'the result is perpendicular to both' },
    ], () => (dot(c, u) === 0 && dot(c, v) === 0 ? null : 'not perpendicular'))
  }
  const A = mag(c)
  const steps: PStep[] = [{ ask: 'Area ≈', choices: numChoices(rng, A, [[Math.abs(dot(u, v)), 'Area uses the cross product, not the dot product.'], [mag(u) * mag(v), 'That’s only right when the vectors are perpendicular: |u × v| = |u||v| sin θ.'], [A / 2, 'That’s the triangle; the parallelogram is the whole |u × v|.']], (x) => `${nm(x, 2)} units²`) }]
  return prob(<>Find the area of the parallelogram formed by <U n="u" /> = {show(u)} and <U n="v" /> = {show(v)}.</>, steps, [
    { math: <><U n="u" /> × <U n="v" /> = {show(c)}</>, note: '' },
    { math: <>area = |<U n="u" /> × <U n="v" />| = √{dot(c, c)} ≈ {nm(A, 2)}</>, note: '|u × v| = |u||v| sin θ = base × height' },
  ])
}

/* =================== Lines in 3D =================== */
function line12(rng: Rng): Problem {
  const P = vec(rng, 3)
  let d = vec(rng, 3)
  while (mag(d) === 0) d = vec(rng, 3)
  const Q = add(P, d)
  if (rng.chance(0.5)) {
    const eq = (p: V, dd: V) => <><U n="r" /> = {show(p)} + t{show(dd)}</>
    const steps: PStep[] = [{ ask: 'A vector equation:', choices: choose(rng, { key: 'ok', content: eq(P, d) }, [
      { key: 'pq', content: eq(P, Q), hint: 'The direction is Q − P, not the point Q.' },
      { key: 'sum', content: eq(P, add(P, Q)), hint: 'Subtract the points to get the direction.' },
      { key: 'neg', content: eq(Q, add(d, [1, 0, 0])), hint: 'Check the direction components: Q − P.' },
    ]) }]
    return prob(<>Find a vector equation of the line through P{show(P).replace('[', '(').replace(']', ')')} and Q{show(Q).replace('[', '(').replace(']', ')')}.</>, steps, [
      { math: <>direction <U n="m" /> = Q − P = {show(d)}</>, note: 'any vector along the line' },
      { math: eq(P, d), note: 'a point on the line, plus any multiple of the direction' },
    ])
  }
  const t = rng.pick([-2, -1, 2, 3])
  const on = add(P, scale(t, d))
  const e = d[1] || d[2] ? [1, 0, 0] : [0, 1, 0]
  const off = add(on, e)
  const isOn = rng.chance(0.5)
  const R = isOn ? on : off
  const steps: PStep[] = [{ ask: 'Is the point on the line?', choices: choose(rng, { key: isOn ? 'yes' : 'no', content: isOn ? `yes, at t = ${nm(t)}` : 'no' }, [
    { key: isOn ? 'no' : 'yes', content: isOn ? 'no' : `yes, at t = ${nm(t)}`, hint: 'Solve for t in EACH component; the point is on the line only if all three t-values agree.' },
    { key: 'two', content: 'only if two components match', hint: 'All three components must give the same t.' },
    { key: 'never', content: 'a point can’t be tested without a graph', hint: 'Set the parametric equations equal to the point.' },
  ]) }]
  return prob(<>Is the point ({R.map(nm).join(', ')}) on the line <U n="r" /> = {show(P)} + t{show(d)}?</>, steps, [
    { math: <>x = {nm(P[0])} + {par(d[0])}t, y = {nm(P[1])} + {par(d[1])}t, z = {nm(P[2])} + {par(d[2])}t</>, note: 'parametric equations' },
    { math: <>{isOn ? `every component gives t = ${nm(t)}` : 'the components don’t all give the same t'}</>, note: isOn ? 'one t works for all three: on the line' : 'no single t works: not on the line' },
  ], () => ((mag(cross(add(R, scale(-1, P)), d)) === 0) === isOn ? null : 'on-line check wrong'))
}

/* =================== Planes =================== */
function plane12(rng: Rng): Problem {
  let N = vec(rng, 3)
  while (mag(N) === 0) N = vec(rng, 3)
  const P = vec(rng, 3)
  const D = -dot(N, P)
  const eq = (n: V, dd: number) => {
    const terms = (['x', 'y', 'z'] as const).map((v, i) => [n[i], v] as const).filter(([c]) => c !== 0)
    return `${terms.map(([c, v], i) => `${i === 0 ? (c < 0 ? '−' : '') : c < 0 ? ' − ' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}`).join('')}${dd ? ` ${dd < 0 ? '−' : '+'} ${Math.abs(dd)}` : ''} = 0`
  }
  if (rng.chance(0.6)) {
    const steps: PStep[] = [{ ask: 'Scalar equation:', choices: choose(rng, { key: eq(N, D), content: eq(N, D) }, [
      { key: eq(N, -D), content: eq(N, -D), hint: 'D = −(Ax₀ + By₀ + Cz₀): substitute the point and solve for D.' },
      { key: eq(P, -dot(P, N)), content: eq(P, -dot(P, N)), hint: 'The coefficients A, B, C come from the normal, not the point.' },
      { key: eq(N, D + 1), content: eq(N, D + 1), hint: 'Substitute the point carefully.' },
    ].filter((c) => c.key !== eq(N, D))) }]
    return prob(<>Find the scalar equation of the plane through ({P.map(nm).join(', ')}) with normal <U n="n" /> = {show(N)}.</>, steps, [
      { math: <>{eq(N, 0).replace(' = 0', '')} + D = 0</>, note: 'the normal’s components are A, B, C' },
      { math: <>{P.map((x, i) => `${par(N[i])}(${nm(x)})`).join(' + ')} + D = 0 → D = {nm(D)}</>, note: 'the point satisfies the equation' },
      { math: <>{eq(N, D)}</>, note: 'every vector in the plane is perpendicular to the normal' },
    ], () => (dot(N, P) + D === 0 ? null : 'point not on plane'))
  }
  const R = rng.chance(0.5) ? P : P.map((x, i) => (i === 0 ? x + 1 : x))
  const val = dot(N, R) + D
  const on = val === 0
  const steps: PStep[] = [{ ask: 'The point is', choices: choose(rng, { key: on ? 'on' : 'off', content: on ? 'on the plane' : 'not on the plane' }, [
    { key: on ? 'off' : 'on', content: on ? 'not on the plane' : 'on the plane', hint: `Substitute: the left side is ${nm(val)}${on ? '' : ', not 0'}.` },
    { key: 'normal', content: 'on the normal vector', hint: 'Substitute the point into the equation.' },
    { key: 'cant', content: 'can’t tell without a diagram', hint: 'A point is on the plane exactly when it satisfies the equation.' },
  ]) }]
  return prob(<>Is ({R.map(nm).join(', ')}) on the plane {eq(N, D)}?</>, steps, [
    { math: <>{R.map((x, i) => `${par(N[i])}(${nm(x)})`).join(' + ')} {D < 0 ? '−' : '+'} {Math.abs(D)} = {nm(val)}</>, note: on ? 'it gives 0: on the plane' : 'not 0: not on the plane' },
  ])
}

export const vectorKinds: Kind[] = [
  { id: 'vecops12', label: 'Vector operations & magnitude', group: 'Vectors', make: vecops12 },
  { id: 'dot12', label: 'Dot product & angles', group: 'Vectors', make: dot12 },
  { id: 'cross12', label: 'Cross product & area', group: 'Vectors', make: cross12 },
  { id: 'line12', label: 'Lines in 3-space', group: 'Lines & planes', make: line12 },
  { id: 'plane12', label: 'Planes', group: 'Lines & planes', make: plane12 },
]
