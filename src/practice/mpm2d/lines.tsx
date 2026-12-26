/* oxlint-disable react/only-export-components -- question data file */
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, Curve, Eqn, near, nz, par, prob, pt, q, Table, terms, test } from '../kit'
import type { Kind, Problem } from '../types'

/* Grade 10 (MPM2D): equations of lines (the 2022 addendum), right bisectors, medians, altitudes, distance to a line,
   verifying shapes with coordinates, and more linear-system problems. */

/** y = mx + b with m = [rise, run] and b = [top, bottom] */
type Q = [number, number]
const val = ([a, b]: Q) => a / b
const line = (m: Q, b: Q) => (val(m) === 0 ? `y = ${q(b[0], b[1])}` : `y = ${terms([m, 'x'], [b, ''])}`)
/** the b that makes a line of slope m pass through (x, y) */
const bAt = (m: Q, x: number, y: number): Q => [y * m[1] - m[0] * x, m[1]]
const flip = (m: Q): Q => (m[0] > 0 ? [-m[1], m[0]] : [m[1], -m[0]])
const slope = (p: number[], r: number[]): Q => {
  const dy = r[1] - p[1], dx = r[0] - p[0]
  return dx < 0 ? [-dy, -dx] : [dy, dx]
}
/** Ax + By + C = 0 with whole numbers, no common factor, A > 0 */
const std = (A: number, B: number, C: number) => {
  const g = gcd(gcd(A, B), C) * (A < 0 || (A === 0 && B < 0) ? -1 : 1)
  return `${terms([A / g, 'x'], [B / g, 'y'], [C / g, ''])} = 0`
}

/* =================== Equation of a line =================== */
function lineeq2(rng: Rng): Problem {
  const mode = rng.pick(['points', 'points', 'table', 'parallel', 'graph'] as const)
  const m: Q = mode === 'table' ? [nz(rng, -5, 5), 1] : rng.pick([[2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [-2, 3], [4, 3], [-3, 4], [1, 1], [-1, 1], [5, 2]] as Q[])
  const x1 = mode === 'graph' ? 0 : rng.int(-5, 5), y1 = rng.int(-4, 4)
  const b = bAt(m, x1, y1)
  const x2 = x1 + m[1] * (mode === 'graph' ? 1 : rng.pick([1, 2, -2])), y2 = (m[0] * x2 + b[0]) / m[1]
  const right = line(m, b)
  const wrong: [string, string][] = [
    [line([-m[0], m[1]], bAt([-m[0], m[1]], x1, y1)), 'Check the sign of the slope: does the line rise or fall from left to right?'],
    [line([m[1] * Math.sign(m[0]), Math.abs(m[0])], bAt([m[1] * Math.sign(m[0]), Math.abs(m[0])], x1, y1)), 'Slope is rise over run, not run over rise.'],
    [line(m, [y1 * m[1] + m[0] * x1, m[1]]), 'Substitute the point carefully when you solve for b.'],
    [line(m, [b[0] + 2 * b[1], b[1]]), 'Check that the point fits your equation.'],
  ]
  const steps = [ask(rng, 'The equation:', right, wrong)]
  const ok = test(near(val(m) * x2 + val(b), y2) && near(val(m) * x1 + val(b), y1), 'the line misses a point')
  if (mode === 'parallel') {
    const c = rng.int(-6, 6)
    if (near(c, val(b))) return lineeq2(rng)
    return prob(<>Find the equation of the line through {pt(x1, y1)} that is parallel to<Eqn s={line(m, [c, 1])} /></>, [ask(rng, 'The equation:', right, [[line(flip(m), bAt(flip(m), x1, y1)), 'That line is perpendicular. Parallel lines have the same slope.'], ...wrong])], [
      [`m = ${q(m[0], m[1])}`, 'parallel lines have equal slopes'],
      [`${nm(y1)} = ⟨${q(m[0], m[1])}⟩(${nm(x1)}) + b, so b = ${q(b[0], b[1])}`, 'put the point into y = mx + b'],
      [right],
    ], ok)
  }
  const lines: [string, string?][] = [
    [`m = {y₂ − y₁|x₂ − x₁} = {${nm(y2)} − ${par(y1)}|${nm(x2)} − ${par(x1)}} = ${q(m[0], m[1])}`, 'rise over run between two points'],
    [`${nm(y1)} = ⟨${q(m[0], m[1])}⟩(${nm(x1)}) + b, so b = ${q(b[0], b[1])}`, 'put either point into y = mx + b'],
    [right],
  ]
  if (mode === 'graph') return prob('Find the equation of this line.', steps, lines, ok, {
    visual: () => <Curve x={[-7, 7]} y={[-7, 7]} box={22} f={(x) => val(m) * x + val(b)} dots={[[x1, y1], [x2, y2]]} />,
  })
  if (mode === 'table') {
    const xs = [0, 1, 2, 3].map((k) => x1 + k * 2)
    return prob(<>Find the equation of the line that fits this table.<Table rows={[['x', xs.map((x) => nm(x))], ['y', xs.map((x) => nm(val(m) * x + val(b)))]]} /></>, steps, [
      [`m = {${nm(2 * m[0])}|2} = ${nm(m[0])}`, 'x goes up by 2 each time: divide the change in y by the change in x'], ...lines.slice(1)], ok)
  }
  return prob(<>Find the equation of the line through {pt(x1, y1)} and {pt(x2, y2)}.</>, steps, lines, ok)
}

/* =================== Forms of a line =================== */
function forms2(rng: Rng): Problem {
  const m: Q = rng.pick([[2, 3], [-3, 4], [1, 2], [-5, 2], [3, 5], [-1, 3], [4, 1], [-2, 1], [3, 2]] as Q[]), b = nz(rng, -6, 6)
  // y = (p/q)x + b  ⟺  px − qy + bq = 0
  const [p, d] = m
  const S = std(p, -d, b * d), I = line(m, [b, 1])
  const ok = test([0, d].every((x) => near(p * x - d * (val(m) * x + b) + b * d, 0)), 'forms differ')
  if (rng.chance(0.5)) return prob(<>Write in standard form, Ax + By + C = 0, with whole numbers:<Eqn s={I} /></>, [ask(rng, 'Standard form:', S, [
    [std(p, d, b * d), 'Moving y to the other side changes its sign.'], [std(p, -d, b), `Multiply EVERY term by ${d}, including the constant.`],
    [std(p, -d, -b * d), 'Check the sign of the constant.'], [std(d, -p, b * d), 'x keeps the numerator of the slope.'], [std(p, -d, b * d + d), 'Check with the point (0, b).'],
  ])], [
    [d === 1 ? I : `${d}y = ${terms([p, 'x'], [b * d, ''])}`, d === 1 ? 'no fractions to clear' : `multiply every term by ${d} to clear the fraction`],
    [S, 'move everything to one side, with A positive'],
  ], ok)
  return prob(<>Write in slope–intercept form, y = mx + b:<Eqn s={S} /></>, [ask(rng, 'Slope–intercept form:', I, [
    [line([-p, d], [b, 1]), 'Divide by the coefficient of y, sign included.'], [line(m, [-b, 1]), 'Divide the constant by the coefficient of y too, sign included.'],
    [line(m, [b * d + (d === 1 ? 1 : 0), 1]), 'Divide every term, including the constant.'], [line([d * Math.sign(p), Math.abs(p)], [b, 1]), 'Isolate y, not x.'], [line([p * (d + 1), 1], [b, 1]), 'Divide the x-term by the coefficient of y.'],
  ])], [
    [`${terms([Math.abs(d), 'y'])} = ${terms([p, 'x'], [b * d, ''])}`, 'get the y-term alone on one side'],
    [I, `divide every term by ${d}`],
  ], ok)
}

/* =================== Right bisectors, medians and altitudes =================== */
function bisect2(rng: Rng): Problem {
  const dx = 2 * nz(rng, -4, 4), dy = 2 * nz(rng, -4, 4), x1 = rng.int(-5, 5), y1 = rng.int(-5, 5)
  const A = [x1, y1], B = [x1 + dx, y1 + dy], mid = [x1 + dx / 2, y1 + dy / 2]
  const m = slope(A, B), n = flip(m), b = bAt(n, mid[0], mid[1])
  const right = line(n, b)
  return prob(<>Find the equation of the right bisector (perpendicular bisector) of the line segment from A{pt(A[0], A[1])} to B{pt(B[0], B[1])}.</>, [ask(rng, 'The right bisector:', right, [
    [line(m, bAt(m, mid[0], mid[1])), 'The bisector is perpendicular to AB: use the negative reciprocal slope.'],
    [line(n, bAt(n, A[0], A[1])), 'It goes through the midpoint, not through A.'],
    [line([-n[0], n[1]], bAt([-n[0], n[1]], mid[0], mid[1])), 'Negative reciprocal: flip the slope AND change its sign.'],
    [line(n, bAt(n, B[0], B[1])), 'It goes through the midpoint, not through B.'],
  ])], [
    [`midpoint = ${pt(mid[0], mid[1])}`, 'average the x-coordinates and the y-coordinates'],
    [`m_{AB} = {${nm(dy)}|${nm(dx)}} = ${q(m[0], m[1])}, so m_{⊥} = ${q(n[0], n[1])}`, 'perpendicular slopes are negative reciprocals'],
    [`${nm(mid[1])} = ⟨${q(n[0], n[1])}⟩(${nm(mid[0])}) + b, so b = ${q(b[0], b[1])}`],
    [right, 'every point on this line is the same distance from A and B'],
  ], () => {
    // two points on the line must be equally far from A and B
    const ok = [0, 3].every((x) => { const y = val(n) * x + val(b); return near(Math.hypot(x - A[0], y - A[1]), Math.hypot(x - B[0], y - B[1])) })
    return ok ? null : 'not equidistant'
  })
}
function median2(rng: Rng): Problem {
  const A = [rng.int(-6, 6), rng.int(-6, 6)], B = [rng.int(-6, 6), rng.int(-6, 6)], C = [B[0] + 2 * rng.int(-4, 4), B[1] + 2 * rng.int(-4, 4)]
  const area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])
  const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2]
  // no vertical or horizontal lines, so every answer is y = mx + b
  if (area === 0 || M[0] === A[0] || M[1] === A[1] || B[0] === C[0] || B[1] === C[1]) return median2(rng)
  const med = slope(A, M), bc = slope(B, C), alt = flip(bc)
  if (near(val(med), val(alt))) return median2(rng)
  const lm = line(med, bAt(med, A[0], A[1])), la = line(alt, bAt(alt, A[0], A[1]))
  const lp = line(bc, bAt(bc, A[0], A[1])), lb = line(alt, bAt(alt, M[0], M[1]))
  const median = rng.chance(0.5)
  const wrong: [string, string][] = [
    median ? [la, 'That is the altitude from A. A median goes to the midpoint of BC.'] : [lm, 'That is the median from A. An altitude is perpendicular to BC.'],
    [lp, 'That line is parallel to BC.'], [lb, 'That is the right bisector of BC: it doesn’t pass through A.'],
  ]
  const T = <>△ABC has vertices A{pt(A[0], A[1])}, B{pt(B[0], B[1])} and C{pt(C[0], C[1])}.</>
  if (median) return prob(<>{T} Find the equation of the median from A.</>, [ask(rng, 'The median from A:', lm, wrong)], [
    [`midpoint of BC: M = ${pt(M[0], M[1])}`, 'a median joins a vertex to the midpoint of the opposite side'],
    [`m_{AM} = {${nm(M[1])} − ${par(A[1])}|${nm(M[0])} − ${par(A[0])}} = ${q(med[0], med[1])}`],
    [lm, 'put A into y = mx + b to find b'],
  ], test(near(val(med) * M[0] + val(bAt(med, A[0], A[1])), M[1]), 'median misses the midpoint'))
  return prob(<>{T} Find the equation of the altitude from A.</>, [ask(rng, 'The altitude from A:', la, wrong)], [
    [`m_{BC} = {${nm(C[1])} − ${par(B[1])}|${nm(C[0])} − ${par(B[0])}} = ${q(bc[0], bc[1])}`, 'an altitude is perpendicular to the opposite side'],
    [`m_{⊥} = ${q(alt[0], alt[1])}`, 'negative reciprocal'],
    [la, 'put A into y = mx + b to find b'],
  ], test(near(val(alt) * val(bc), -1), 'altitude not perpendicular'))
}

/* =================== Distance from a point to a line =================== */
function ptline2(rng: Rng): Problem {
  const m: Q = rng.pick([[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2], [3, 1], [-3, 1], [1, 3]] as Q[])
  const fx = m[1] * rng.int(-3, 3), b = rng.int(-5, 5), fy = val(m) * fx + b
  const k = nz(rng, -3, 3), px = fx - m[0] * k, py = fy + m[1] * k // step along the perpendicular [−rise, run]
  const d = Math.hypot(px - fx, py - fy), n = flip(m)
  return prob(<>Find the shortest distance from the point P{pt(px, py)} to the line<Eqn s={line(m, [b, 1])} />Round to two decimal places if needed.</>, [askNum(rng, 'The distance:', d, [
    [Math.abs(val(m) * px + b - py), 'That is the vertical distance. The shortest path meets the line at 90°.'],
    [Math.abs((py - b) / val(m) - px), 'That is the horizontal distance. The shortest path meets the line at 90°.'],
    [Math.abs(px - fx) + Math.abs(py - fy), 'Use the length formula, not run plus rise.'],
    [Math.hypot(px, py - b), 'That is the distance to the y-intercept.'],
  ], (x) => `${nm(x)} units`)], [
    [`perpendicular slope: ${q(n[0], n[1])}`, 'the shortest distance is along the perpendicular'],
    [`perpendicular through P: ${line(n, bAt(n, px, py))}`],
    [`the lines meet at ${pt(fx, fy)}`, 'solve the linear system'],
    [`d = √((${nm(px)} − ${par(fx)})² + (${nm(py)} − ${par(fy)})²) = √${nm(d * d)} ≈ ${nm(d)}`, 'length of the segment from P to that point'],
  ], test(near(Math.abs(val(m) * px - py + b) / Math.hypot(val(m), 1), d), 'distance wrong'))
}

/* =================== Verify a shape with coordinates =================== */
function verify2(rng: Rng): Problem {
  const o = [rng.int(-4, 4), rng.int(-4, 4)]
  const [a, b] = rng.pick([[2, 1], [3, 1], [3, 2], [4, 1], [4, 3], [1, 2], [1, 3], [2, 3]])
  const at = (x: number, y: number) => [o[0] + x, o[1] + y]
  if (rng.chance(0.5)) {
    const kind = rng.pick(['right isosceles', 'right scalene', 'isosceles, not right', 'scalene, not right'] as const)
    const k = rng.pick([2, 3])
    const V = kind === 'right isosceles' ? [at(0, 0), at(a, b), at(-b, a)]
      : kind === 'right scalene' ? [at(0, 0), at(a, b), at(-b * k, a * k)]
        : kind === 'isosceles, not right' ? [at(0, 0), at(a, b), at(a, -b)] : [at(0, 0), at(a + 1, b), at(-b, a + 3)]
    const s2 = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => (V[i][0] - V[j][0]) ** 2 + (V[i][1] - V[j][1]) ** 2)
    const [x, y, z] = [...s2].sort((p, r) => p - r)
    const isR = x + y === z, isI = x === y || y === z
    if (x === z || z >= (Math.sqrt(x) + Math.sqrt(y)) ** 2 - 1e-9) return verify2(rng)
    const real = `${isR ? (isI ? 'right isosceles' : 'right scalene') : isI ? 'isosceles, not right' : 'scalene, not right'}`
    const all = ['right isosceles', 'right scalene', 'isosceles, not right', 'scalene, not right']
    return prob(<>Classify the triangle with vertices A{pt(V[0][0], V[0][1])}, B{pt(V[1][0], V[1][1])} and C{pt(V[2][0], V[2][1])}.</>, [ask(rng, 'The triangle is', real, all.filter((w) => w !== real).map((w) => [w, 'Compare the three side lengths, then test a² + b² = c².']))], [
      [`AB = √${s2[0]}, BC = √${s2[1]}, AC = √${s2[2]}`, 'the length formula on each side'],
      [isI ? 'two sides are equal: isosceles' : 'all three sides are different: scalene'],
      [`${x} + ${y} = ${x + y}, and ${isR ? 'the longest side squared is also' : 'the longest side squared is'} ${z}`, isR ? 'Pythagoras holds, so there is a right angle (or check that two slopes multiply to −1)' : 'Pythagoras fails, so there is no right angle'],
    ])
  }
  const kind = rng.pick(['square', 'rectangle', 'rhombus', 'parallelogram'] as const)
  const k = rng.pick([2, 3])
  const u = [a, b], v = kind === 'square' ? [-b, a] : kind === 'rectangle' ? [-b * k, a * k] : kind === 'rhombus' ? [a, -b] : [a + 2, b - 3]
  const uu = a * a + b * b, vv = v[0] ** 2 + v[1] ** 2, uv = u[0] * v[0] + u[1] * v[1]
  if (u[0] * v[1] - u[1] * v[0] === 0) return verify2(rng)
  const real = uv === 0 ? (uu === vv ? 'square' : 'rectangle') : uu === vv ? 'rhombus' : 'parallelogram'
  const V = [at(0, 0), at(u[0], u[1]), at(u[0] + v[0], u[1] + v[1]), at(v[0], v[1])]
  const sl = (w: number[]) => (w[0] === 0 ? 'vertical (undefined)' : q(w[1], w[0]))
  return prob(<>Quadrilateral ABCD has vertices A{pt(V[0][0], V[0][1])}, B{pt(V[1][0], V[1][1])}, C{pt(V[2][0], V[2][1])} and D{pt(V[3][0], V[3][1])}. What is the most specific name for it?</>, [ask(rng, 'Most specific name:', real, [
    ...['square', 'rectangle', 'rhombus', 'parallelogram'].filter((w) => w !== real).map((w): [string, string] => [w, 'Check whether all sides are equal, and whether neighbouring sides are perpendicular.'])])], [
    [`slopes: AB and DC are ${sl(u)}, AD and BC are ${sl(v)}`, 'opposite sides are parallel, so it is at least a parallelogram'],
    [`AB = √${uu}, AD = √${vv}`, uu === vv ? 'neighbouring sides are equal: a rhombus or a square' : 'neighbouring sides are different lengths'],
    [uv === 0 ? 'AB and AD are perpendicular' : 'AB and AD are not perpendicular', 'do the two slopes multiply to −1 (or is one horizontal and the other vertical)?'],
    [`so ABCD is a ${real}`],
  ])
}

/* =================== More linear-system problems =================== */
function sysapp2(rng: Rng): Problem {
  const mode = rng.pick(['interest', 'mixture', 'current', 'travel'] as const)
  if (mode === 'interest') {
    const r1 = rng.pick([3, 4, 5]), r2 = r1 + rng.pick([1, 2, 3]), x = 500 * rng.int(2, 12), y = 500 * rng.int(2, 12)
    const T = x + y, I = (r1 * x + r2 * y) / 100
    if (x === y) return sysapp2(rng)
    return prob(<>${T} is split between two investments. One earns {r1}% simple interest a year and the other earns {r2}%. After one year the total interest is ${nm(I)}. How much was invested at {r1}%?</>, [askNum(rng, `Invested at ${r1}%:`, x, [[y, `That is the amount at ${r2}%.`], [T / 2, 'The money isn’t split evenly: set up two equations.'], [x + 500, 'Check that the interest adds up.'], [x - 500, 'Check that the interest adds up.']], (v) => `$${nm(v)}`)], [
      [`x + y = ${T}`, `x at ${r1}%, y at ${r2}%`], [`${r1 / 100}x + ${r2 / 100}y = ${nm(I)}`, 'interest = rate × amount, for one year'],
      [`${r1 / 100}x + ${r2 / 100}(${T} − x) = ${nm(I)}`, 'substitute y from the first equation'], [`x = ${x}, y = ${y}`],
    ], test(near(r1 / 100 * x + r2 / 100 * y, I), 'interest wrong'))
  }
  if (mode === 'mixture') {
    const p1 = rng.pick([10, 20]), p2 = rng.pick([40, 50, 60]), pm = rng.pick([25, 30, 35]), V = rng.pick([10, 20, 30, 40, 60])
    const y = (V * (pm - p1)) / (p2 - p1), x = V - y
    if (!Number.isInteger(y * 2) || x === y) return sysapp2(rng)
    return prob(<>A chemist mixes a {p1}% acid solution with a {p2}% acid solution to make {V} L of a {pm}% solution. How many litres of the {p1}% solution are needed?</>, [askNum(rng, `Litres of the ${p1}% solution:`, x, [[y, `That is the amount of the ${p2}% solution.`], [V / 2, 'Equal amounts would give the average strength.'], [(V * pm) / 100, 'That is the amount of pure acid in the mixture.']], (v) => `${nm(v)} L`)], [
      [`x + y = ${V}`, 'total volume'], [`${p1 / 100}x + ${p2 / 100}y = ${pm / 100}(${V})`, 'pure acid in = pure acid out'], [`x = ${nm(x)}, y = ${nm(y)}`, 'substitution or elimination'],
    ], test(near(p1 * x + p2 * y, pm * V), 'mixture wrong'))
  }
  if (mode === 'current') {
    const c = rng.int(1, 5), b = c + rng.int(4, 14), t1 = rng.int(2, 4), t2 = rng.int(3, 6), plane = rng.chance(0.4), s = plane ? 20 : 1
    const B = b * s, C = c * s, down = B + C, up = B - C, wantB = rng.chance(0.5)
    const [craft, flow] = plane ? ['plane', 'wind'] : ['boat', 'current']
    return prob(<>A {craft} travels {down * t1} km {plane ? 'with the wind' : 'downstream'} in {t1} h, and {up * t2} km {plane ? 'against the wind' : 'upstream'} in {t2} h. Find the speed of the {wantB ? `${craft} in still ${plane ? 'air' : 'water'}` : flow}.</>, [askNum(rng, 'Speed:', wantB ? B : C, [[wantB ? C : B, `That is the speed of the ${wantB ? flow : craft}.`], [down, 'That is the combined speed.'], [up, 'That is the speed against the flow.']], (v) => `${nm(v)} km/h`)], [
      [`x + y = {${down * t1}|${t1}} = ${down}`, `x: ${craft}, y: ${flow}; the ${flow} helps`], [`x − y = {${up * t2}|${t2}} = ${up}`, `the ${flow} slows it down`],
      [`2x = ${down + up}, so x = ${B} and y = ${C}`, 'add the equations to eliminate y'],
    ])
  }
  const v1 = rng.pick([80, 90, 100]), v2 = rng.pick([40, 50, 60]), t1 = rng.int(1, 5), t2 = rng.int(1, 4), T = t1 + t2, D = v1 * t1 + v2 * t2
  if (t1 === t2) return sysapp2(rng)
  return prob(<>A driver covers {D} km in {T} h, part of it on a highway at {v1} km/h and the rest on a country road at {v2} km/h. How long was the driver on the highway?</>, [askNum(rng, 'Time on the highway:', t1, [[t2, 'That is the time on the country road.'], [T / 2, 'The time isn’t split evenly.'], [t1 + 0.5, 'Check that the distances add up.'], [T - 0.5, 'Check that the distances add up.']], (v) => `${nm(v)} h`)], [
    [`x + y = ${T}`, 'hours'], [`${v1}x + ${v2}y = ${D}`, 'distance = speed × time'], [`${v1}x + ${v2}(${T} − x) = ${D}, so x = ${t1}`, 'substitute y from the first equation'],
  ], test(v1 * t1 + v2 * t2 === D, 'distance wrong'))
}

export const lineKinds10: Kind[] = [
  { id: 'sysapp2', label: 'Interest, mixtures & speed', group: 'Linear systems', make: sysapp2 },
  { id: 'lineeq2', label: 'Equation of a line', group: 'Equations of lines', make: lineeq2 },
  { id: 'forms2', label: 'Switch between forms', group: 'Equations of lines', make: forms2 },
  { id: 'bisect2', label: 'Right bisector', group: 'Triangle centres', make: bisect2 },
  { id: 'median2', label: 'Median or altitude equation', group: 'Triangle centres', make: median2 },
  { id: 'ptline2', label: 'Distance from a point to a line', group: 'Shapes & distance', make: ptline2 },
  { id: 'verify2', label: 'Classify a shape', group: 'Shapes & distance', make: verify2 },
]
