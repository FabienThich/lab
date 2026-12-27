/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, terms } from '../kit'
import { draw, lesson, Parallel, PolyFig, Qn, quadPts, regular, Tri, type Pt } from './lessonkit'

/* Grade 9 lessons on angles: lines, triangles, quadrilaterals and polygons. */

const dg = (x: number) => `${nm(x, 1)}°`
const deg = (rng: Rng, words: string, v: number, wrong: [number, string][]) => askNum(rng, words, v, wrong, dg)
/** three angles of a triangle that are easy to draw, all different unless asked */
const three = (rng: Rng, lo = 35, hi = 100) => draw(() => { const a = rng.int(lo, hi), b = rng.int(lo, hi); return [a, b, 180 - a - b] }, ([a, b, c]) => c >= lo && c <= hi && a !== b && b !== c && a !== c)
/** ax + b in degrees, as a label */
const ex = (a: number, b: number) => (b === 0 ? `${a === 1 ? '' : a}x` : terms([a, 'x'], [b, '']))
const solveX = (words: string, a: number, b: number, total: number, x: number): [string, string?][] => [[`${words} = ${total}`], [`${ex(a, b)} = ${total}`, 'collect like terms'], [`x = ${x}`]]
/** `n` expressions in x that add to `total`, all at least `lo` and at most `hi` */
const parts = (rng: Rng, n: number, total: number, lo: number, hi: number) => draw(() => {
  const x = rng.int(12, 60), a = Array.from({ length: n }, () => rng.int(1, 3)), b = a.map(() => 5 * rng.int(-6, 8)), S = a.reduce((s, k, i) => s + k * x + b[i], 0)
  b[n - 1] += total - S
  return { x, a, b, v: a.map((k, i) => k * x + b[i]) }
}, (p) => p.v.every((v) => v >= lo && v <= hi) && new Set(p.v).size === n && Math.abs(p.b[n - 1]) <= 60)

/* =================== Review: names and lines =================== */
const POLY = ['', '', '', 'triangle', 'quadrilateral', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'nonagon', 'decagon']
export const classify = lesson('class9', 'Classify triangles & polygons', 'Classify triangles & polygons', {
  'Triangle: by angles and by sides (diagram)': (rng) => {
    const f = rng.int(0, 2), [A, B, C] = f === 0 ? [60, 60, 60] : f === 1 ? (() => { const b = rng.pick([30, 35, 40, 45, 50, 55, 65, 70]); return [180 - 2 * b, b, b] })() : rng.chance(0.3) ? (() => { const b = rng.int(28, 40); return [90, b, 90 - b] })() : rng.shuffle(three(rng, 28, 118))
    const m = Math.max(A, B, C), k = m < 90 ? 0 : m === 90 ? 1 : 2, N = ['acute', 'right', 'obtuse'], S = ['equilateral', 'isosceles', 'scalene']
    return Qn('Two angles of this triangle are given.', [
      deg(rng, 'Find the third angle.', C, [[180 - C, 'Subtract both angles from 180°.'], [360 - A - B, 'The angles in a triangle add to 180°.'], [C + 10, 'Check the subtraction.']]),
      ask(rng, 'Classify the triangle by its angles.', N[k], N.filter((_, i) => i !== k).map((w) => [w, 'Compare the biggest angle with 90°.'])),
      ask(rng, 'Classify the triangle by its sides.', S[f], S.filter((_, i) => i !== f).map((w) => [w, 'Equal angles are across from equal sides.'])),
    ], [[`180° − ${A}° − ${B}° = ${C}°`, 'the angles add to 180°'], [N[k], `the biggest angle is ${m}°`], [S[f], ['three equal angles, so three equal sides', 'two equal angles, so two equal sides', 'three different angles, so three different sides'][f]]], A + B + C === 180, <Tri A={A} B={B} C={C} a={`${A}°`} b={`${B}°`} />)
  },
  'Name the polygon (diagram)': (rng) => {
    const n = rng.int(5, 10)
    return Qn('All the sides are equal and all the angles are equal.', ask(rng, 'Name this polygon.', `regular ${POLY[n]}`, [[`irregular ${POLY[n]}`, 'Equal sides and equal angles make it regular.'], [`regular ${POLY[n === 10 ? 9 : n + 1]}`, 'Count the sides again.'], [`regular ${POLY[n - 1]}`, 'Count the sides again.']]), [[`regular ${POLY[n]}`, `${n} equal sides and ${n} equal angles`]], true, <PolyFig pts={regular(n)} />)
  },
})
export const lineAngles = lesson('lines9', 'Angles on lines & parallel lines', 'Angles & parallel lines', {
  'Angles on a line (diagram)': (rng) => {
    const t = rng.int(38, 78), r = rng.chance(0.5)
    return Qn('Find the angle marked x.', deg(rng, 'x =', r ? 180 - t : t, [[r ? t : 180 - t, 'The two angles on a line aren’t equal here.'], [360 - (r ? t : 180 - t), 'A straight line is 180°.'], [Math.abs(90 - t), 'A straight line is 180°, not 90°.']]), [[`x + ${r ? t : 180 - t}° = 180°`, 'angles on a line add to 180°'], [`x = ${r ? 180 - t : t}°`]], true, <Parallel one t={t} labels={r ? { 0: 'x', 1: `${t}°` } : { 1: 'x', 0: `${180 - t}°` }} />)
  },
  'Opposite angles (diagram)': (rng) => {
    const t = rng.int(38, 78)
    return Qn('Find the angles marked x and y.', [deg(rng, 'x =', t, [[180 - t, 'x is opposite the angle that is given.'], [90 - t, 'Opposite angles are equal.'], [t + 10, 'Opposite angles are equal.']]), deg(rng, 'y =', 180 - t, [[t, 'y is on a line with the angle that is given.'], [360 - t, 'A straight line is 180°.'], [90 - t, 'A straight line is 180°.']])], [[`x = ${t}°`, 'opposite angles are equal'], [`y = 180° − ${t}° = ${180 - t}°`, 'angles on a line add to 180°']], t + 180 - t === 180, <Parallel one t={t} labels={{ 1: `${t}°`, 2: 'x', 3: 'y' }} />)
  },
  'Parallel lines (diagram)': (rng) => {
    const t = rng.int(40, 76), size = (i: number) => (i % 4 === 1 || i % 4 === 2 ? t : 180 - t)
    const [g, xs] = rng.pick([[2, [5, 7]], [3, [4, 6]], [1, [5, 4]], [6, [2, 0]], [5, [3, 1]]] as [number, number[]][]), [i, j] = xs
    const why = (a: number) => { const [p, q] = [Math.min(a, g), Math.max(a, g)]; return p % 4 === q % 4 ? 'corresponding angles are equal (F pattern)' : p >= 2 && q <= 5 ? (p + q === 7 ? 'alternate angles are equal (Z pattern)' : 'co-interior angles add to 180° (C pattern)') : 'use an equal angle, then angles on a line add to 180°' }
    const one = (w: string, k: number): ReturnType<typeof deg> => deg(rng, `${w} =`, size(k), [[180 - size(k), 'Is this angle bigger or smaller than 90°?'], [Math.abs(90 - size(k)), 'Look for an F, Z or C pattern.'], [size(k) + 10, 'Look for an F, Z or C pattern.']])
    return Qn('The two lines are parallel. Find the angles marked x and y.', [one('x', i), one('y', j)], [[`x = ${size(i)}°`, why(i)], [`y = ${size(j)}°`, why(j)]], [i, j].every((k) => size(k) === size(g) || size(k) + size(g) === 180), <Parallel t={t} labels={{ [g]: `${size(g)}°`, [i]: 'x', [j]: 'y' }} />)
  },
  'Parallel lines with algebra (diagram)': (rng) => {
    const eq = rng.chance(0.5), [t, x, a, b, c, d] = draw(() => { const t = rng.int(45, 76), x = rng.int(8, 30), a = rng.int(2, 4), c = rng.int(1, 3); return [t, x, a, t - a * x, c, (eq ? t : 180 - t) - c * x] }, ([, , a, b, c, d]) => a !== c && Math.abs(b) <= 50 && Math.abs(d) <= 60 && b % 5 === 0 && b !== 0)
    const labels: Record<number, string> = eq ? { 2: ex(a, b), 5: ex(c, d) } : { 2: ex(a, b), 4: ex(c, d) }
    return Qn('The two lines are parallel, and the angles are in degrees. Find x.', askNum(rng, 'x =', x, [[(eq ? 180 - b - d : d - b) / (eq ? a + c : Math.abs(a - c)), eq ? 'Alternate angles are equal.' : 'Co-interior angles add to 180°.'], [t, 'That is the size of an angle.'], [x + 5, 'Put your x back in to check.']]), [[eq ? `${ex(a, b)} = ${ex(c, d)}` : `(${ex(a, b)}) + (${ex(c, d)}) = 180`, eq ? 'alternate angles are equal (Z pattern)' : 'co-interior angles add to 180° (C pattern)'], [eq ? `${nm(a - c)}x = ${nm(d - b)}` : `${ex(a + c, b + d)} = 180`], [`x = ${x}`, `the marked angles are ${t}°${eq ? '' : ` and ${180 - t}°`}`]], eq ? a * x + b === c * x + d : a * x + b + c * x + d === 180, <Parallel t={t} labels={labels} />)
  },
})

/* =================== 7.1 Triangles =================== */
export const triangles = lesson('tri9', 'Angles in triangles', 'Angles in triangles', {
  'Exterior angle from two interior angles (diagram)': (rng) => {
    const [A, B, C] = three(rng)
    return Qn('Find the exterior angle marked x.', deg(rng, 'x =', A + B, [[C, 'That is the interior angle beside x.'], [360 - A - B, 'The exterior angle equals the sum of the two far interior angles.'], [Math.abs(A - B), 'Add the two far interior angles.']]), [[`x = ${A}° + ${B}°`, 'an exterior angle equals the sum of the two far interior angles'], [`x = ${A + B}°`]], A + B === 180 - C, <Tri A={A} B={B} C={C} a={`${A}°`} b={`${B}°`} ext={{ C: 'x' }} />)
  },
  'Interior angle from an exterior angle (diagram)': (rng) => {
    const [A, B, C] = three(rng), E = 180 - C
    return Qn('Find the angles marked x and y.', [deg(rng, 'x =', A, [[180 - A, 'Subtract from the exterior angle.'], [E + B, 'Subtract; don’t add.'], [180 - E - B > 0 ? 180 - E - B : A + 10, `${E}° is an exterior angle.`]]), deg(rng, 'y =', C, [[E, 'y and the exterior angle are on a line.'], [360 - E, 'A straight line is 180°.'], [A === C ? C + 5 : A, 'y and the exterior angle are on a line.']])], [[`x = ${E}° − ${B}° = ${A}°`, 'the exterior angle equals the sum of the two far interior angles'], [`y = 180° − ${E}° = ${C}°`, 'angles on a line']], A + B + C === 180, <Tri A={A} B={B} C={C} a="x" b={`${B}°`} c="y" ext={{ C: `${E}°` }} />)
  },
  'The third exterior angle (diagram)': (rng) => {
    const [A, B, C] = three(rng), [a, b, c] = [180 - A, 180 - B, 180 - C]
    return Qn('Find the exterior angle marked x.', deg(rng, 'x =', b, [[B, 'That is the interior angle beside x.'], [a + c - 180 === b ? b + 20 : a + c - 180, 'The exterior angles add to 360°.'], [a + c, 'Subtract from 360°.']]), [[`x + ${a}° + ${c}° = 360°`, 'the exterior angles of a triangle add to 360°'], [`x = ${b}°`]], a + b + c === 360, <Tri A={A} B={B} C={C} ext={{ A: `${a}°`, B: 'x', C: `${c}°` }} />)
  },
  'Isosceles triangle with an exterior angle (diagram)': (rng) => {
    const b = rng.int(35, 72), A = 180 - 2 * b, E = 180 - b
    return Qn('Two sides of this triangle are equal. Find the angles marked x and y.', [deg(rng, 'x =', b, [[E, 'x equals the interior angle beside the exterior angle.'], [E / 2, 'First find the interior angle beside the exterior angle.'], [90 - b / 2, 'The angles across from the equal sides are equal.']]), deg(rng, 'y =', A, [[b === A ? A + 6 : b, 'y is between the two equal sides.'], [180 - A, 'Subtract both equal angles from 180°.'], [180 - b, 'Subtract both equal angles from 180°.']])], [[`180° − ${E}° = ${b}°`, 'the interior angle at the right'], [`x = ${b}°`, 'angles across from equal sides are equal'], [`y = 180° − 2(${b}°) = ${A}°`, 'the angles add to 180°']], A + b === E, <Tri A={A} B={b} C={b} a="y" b="x" ext={{ C: `${E}°` }} equal />)
  },
  'With algebra (diagram)': (rng) => {
    const p = parts(rng, 3, 180, 38, 95), s = p.a.map((k, i) => ex(k, p.b[i])), A = p.a.reduce((u, v) => u + v), B = p.b.reduce((u, v) => u + v)
    return Qn('The angles are in degrees.', [
      askNum(rng, 'Find x.', p.x, [[(360 - B) / A, 'The angles in a triangle add to 180°.'], [180 / A === p.x ? p.x + 4 : 180 / A, 'Include the numbers without x.'], [(180 + B) / A, 'Subtract the number from both sides.']], (x) => nm(x, 1)),
      ask(rng, 'Find the three angles, from smallest to largest.', [...p.v].sort((u, v) => u - v).map(dg).join(', '), [[[...p.a].map((k) => k * p.x).sort((u, v) => u - v).map(dg).join(', '), 'Put x into the whole expression.'], [[...p.v].map((v, i) => v + [5, -10, 5][i]).sort((u, v) => u - v).map(dg).join(', '), 'Put x into each expression again.'], [[...p.v].map((v) => v + 10).sort((u, v) => u - v).map(dg).join(', '), 'They must add to 180°.']]),
    ], [...solveX(s.map((e) => `(${e})`).join(' + '), A, B, 180, p.x), [[...p.v].sort((u, v) => u - v).map(dg).join(', '), 'put x into each expression']], p.v.reduce((u, v) => u + v) === 180, <Tri A={p.v[0]} B={p.v[1]} C={p.v[2]} a={s[0]} b={s[1]} c={s[2]} />)
  },
})

/* =================== 7.2 Quadrilaterals =================== */
const quad = (rng: Rng) => draw(() => { const a = [0, 0, 0].map(() => rng.int(62, 122)); const v = [...a, 360 - a[0] - a[1] - a[2]]; return { v, pts: v[3] >= 62 && v[3] <= 122 ? quadPts(v) : null } }, (q) => !!q.pts && new Set(q.v).size === 4) as { v: number[]; pts: Pt[] }
export const quadrilaterals = lesson('quad9', 'Angles in quadrilaterals', 'Angles in quadrilaterals', {
  'The fourth interior angle (diagram)': (rng) => {
    const { v, pts } = quad(rng), i = rng.int(0, 3), S = 360 - v[i]
    return Qn('Find the angle marked x.', deg(rng, 'x =', v[i], [[Math.abs(S - 180), 'The interior angles add to 360°.'], [S, 'Subtract from 360°.'], [180 - v[i] === v[i] ? 100 : 180 - v[i], 'Subtract from 360°.']]), [[`x + ${v.filter((_, j) => j !== i).map((k) => `${k}°`).join(' + ')} = 360°`, 'the interior angles of a quadrilateral add to 360°'], [`x = 360° − ${S}° = ${v[i]}°`]], v.reduce((a, b) => a + b) === 360, <PolyFig pts={pts} ins={v.map((k, j) => (j === i ? 'x' : `${k}°`))} />)
  },
  'The fourth exterior angle (diagram)': (rng) => {
    const { v, pts } = quad(rng), e = v.map((k) => 180 - k), i = rng.int(0, 3), S = 360 - e[i]
    return Qn('Find the exterior angle marked x.', deg(rng, 'x =', e[i], [[v[i] === e[i] ? 100 : v[i], 'That is the interior angle.'], [S, 'Subtract from 360°.'], [Math.abs(S - 180) === e[i] ? e[i] + 12 : Math.abs(S - 180), 'The exterior angles add to 360°.']]), [[`x + ${e.filter((_, j) => j !== i).map((k) => `${k}°`).join(' + ')} = 360°`, 'the exterior angles add to 360°'], [`x = 360° − ${S}° = ${e[i]}°`]], e.reduce((a, b) => a + b) === 360, <PolyFig pts={pts} ext={e.map((k, j) => (j === i ? 'x' : `${k}°`))} />)
  },
  'Interior and exterior angles together (diagram)': (rng) => {
    const { v, pts } = quad(rng), E = 180 - v[1]
    return Qn('Find the angles marked x and y.', [deg(rng, 'x =', v[1], [[E === v[1] ? 100 : E, 'x and the exterior angle are on a line.'], [360 - E, 'A straight line is 180°.'], [v[1] + 10, 'x and the exterior angle are on a line.']]), deg(rng, 'y =', v[3], [[360 - v[0] - v[2] - E === v[3] ? v[3] + 8 : 360 - v[0] - v[2] - E, 'Use the interior angle x, not the exterior angle.'], [360 - v[3], 'Subtract from 360°.'], [180 - v[3] === v[3] ? 100 : 180 - v[3], 'The interior angles add to 360°.']])], [[`x = 180° − ${E}° = ${v[1]}°`, 'angles on a line'], [`y = 360° − ${v[0]}° − ${v[1]}° − ${v[2]}° = ${v[3]}°`, 'the interior angles add to 360°']], v.reduce((a, b) => a + b) === 360, <PolyFig pts={pts} ins={[`${v[0]}°`, 'x', `${v[2]}°`, 'y']} ext={['', `${E}°`]} />)
  },
  'Parallelogram (diagram)': (rng) => {
    const t = rng.int(52, 80), k = t * (Math.PI / 180), pts: Pt[] = [[0, 0], [1.7, 0], [1.7 + Math.cos(k), Math.sin(k)], [Math.cos(k), Math.sin(k)]]
    return Qn('This shape is a parallelogram. Find the angles marked x and y.', [deg(rng, 'x =', t, [[180 - t, 'x is opposite the angle that is given.'], [90 - t, 'Opposite angles of a parallelogram are equal.'], [360 - t, 'Opposite angles of a parallelogram are equal.']]), deg(rng, 'y =', 180 - t, [[t, 'Side-by-side angles add to 180°.'], [360 - 2 * t, 'That is x’s partner and y together.'], [90 - t, 'Side-by-side angles add to 180°.']])], [[`x = ${t}°`, 'opposite angles of a parallelogram are equal'], [`y = 180° − ${t}° = ${180 - t}°`, 'co-interior angles between parallel sides (C pattern)']], 2 * t + 2 * (180 - t) === 360, <PolyFig pts={pts} ins={[`${t}°`, 'y', 'x']} />)
  },
  'With algebra (diagram)': (rng) => {
    const p = parts(rng, 4, 360, 62, 122), pts = quadPts(p.v)
    if (!pts) return null
    const s = p.a.map((k, i) => ex(k, p.b[i])), A = p.a.reduce((u, v) => u + v), B = p.b.reduce((u, v) => u + v), L = Math.max(...p.v)
    return Qn('The angles are in degrees.', [askNum(rng, 'Find x.', p.x, [[(180 - B) / A, 'The interior angles add to 360°.'], [360 / A === p.x ? p.x + 5 : 360 / A, 'Include the numbers without x.'], [(360 + B) / A, 'Subtract the number from both sides.']], (x) => nm(x, 1)), deg(rng, 'Find the largest angle.', L, [[p.x, 'Put x into the expressions.'], [Math.min(...p.v), 'That is the smallest one.'], [L + 10, 'Put x into the expression again.']])], [...solveX(s.map((e) => `(${e})`).join(' + '), A, B, 360, p.x), [`${L}°`, `the angles are ${p.v.map(dg).join(', ')}`]], p.v.reduce((u, v) => u + v) === 360, <PolyFig pts={pts} ins={s} />)
  },
})

/* =================== 7.3 Polygons =================== */
const sum = (n: number) => 180 * (n - 2)
const NICE = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]
export const polygons = lesson('pgon9', 'Angles in polygons', 'Angles in polygons', {
  'Sum of the interior angles': (rng) => {
    const n = rng.int(5, 20), name = n <= 10 ? POLY[n] : `polygon with ${n} sides`, A = n === 8 || n === 11 || n === 18 ? 'an' : 'a'
    return Qn(<>Find the sum of the interior angles of {n <= 10 ? A : 'a'} {name}.</>, deg(rng, 'Sum:', sum(n), [[180 * n, 'Subtract 2 from the number of sides first.'], [180 * (n - 1), 'Diagonals from one corner make n − 2 triangles.'], [360, 'That is the sum of the exterior angles.']]), [[`180°(${n} − 2)`, 'diagonals from one corner cut it into n − 2 triangles'], [`= 180° × ${n - 2} = ${sum(n)}°`]], sum(n) === 180 * n - 360)
  },
  'Each angle of a regular polygon': (rng) => {
    const n = rng.pick(NICE), I = sum(n) / n, E = 360 / n
    return Qn(<>A regular polygon has {n} sides.</>, [deg(rng, 'Find the measure of each interior angle.', I, [[E, 'That is each exterior angle.'], [180 * n / (n - 2) > 180 ? sum(n) : 180, 'Divide the sum by the number of sides.'], [180 - 180 / n, 'Subtract 2 from the number of sides first.']]), deg(rng, 'Find the measure of each exterior angle.', E, [[I === E ? 45 : I, 'That is each interior angle.'], [180 / n, 'The exterior angles add to 360°.'], [2 * E, 'Divide 360° by the number of sides.']])], [[`180°(${n} − 2) = ${sum(n)}°`, 'the sum of the interior angles'], [`{${sum(n)}°|${n}} = ${dg(I)}`, `${n} equal angles`], [`{360°|${n}} = ${dg(E)}`, 'the exterior angles add to 360°']], I + E === 180)
  },
  'Sides from the sum': (rng) => {
    const n = rng.int(5, 24)
    return Qn(<>The interior angles of a polygon add to {sum(n)}°. How many sides does it have?</>, askNum(rng, 'Number of sides:', n, [[n - 2, 'Add 2 at the end.'], [n - 4, 'Add 2; don’t subtract.'], [sum(n) / 360, 'Divide by 180°, then add 2.']]), [[`180(n − 2) = ${sum(n)}`], [`n − 2 = {${sum(n)}|180} = ${n - 2}`], [`n = ${n}`]], sum(n) / 180 + 2 === n)
  },
  'Sides from one angle': (rng) => {
    const n = rng.pick(NICE), int = rng.chance(0.5), E = 360 / n, I = 180 - E
    return Qn(<>Each {int ? 'interior' : 'exterior'} angle of a regular polygon is {int ? I : E}°. How many sides does it have?</>, askNum(rng, 'Number of sides:', n, [[int ? 360 / I : 180 / E, int ? 'Find the exterior angle first.' : 'The exterior angles add to 360°.'], [n - 2, 'Divide 360° by the exterior angle.'], [n + 2, 'Divide 360° by the exterior angle.']], (x) => nm(x, 1)), [...(int ? [[`180° − ${I}° = ${E}°`, 'each exterior angle'] as [string, string]] : []), [`{360°|${E}°} = ${n}`, 'the exterior angles add to 360°']], sum(n) / n === I)
  },
  'A missing angle': (rng) => {
    const n = rng.int(5, 7), v = draw(() => { const a = Array.from({ length: n - 1 }, () => rng.int(85, 150)); return [...a, sum(n) - a.reduce((s, x) => s + x, 0)] }, (a) => a[n - 1] >= 80 && a[n - 1] <= 160), x = v[n - 1], S = sum(n) - x
    return Qn(<>{n - 1} of the interior angles of a {POLY[n]} are {v.slice(0, -1).map((k) => `${k}°`).join(', ')}. Find the last one.</>, deg(rng, 'The last angle:', x, [[Math.abs(sum(n) - 180 - S) === x ? x + 15 : Math.abs(sum(n) - 180 - S), `The angles add to ${sum(n)}°.`], [180 - x > 0 && 180 - x !== x ? 180 - x : x + 20, 'That is the exterior angle.'], [x + 10, 'Check the sum.']]), [[`180°(${n} − 2) = ${sum(n)}°`, 'the sum of the interior angles'], [`${v.slice(0, -1).join(' + ')} = ${S}`], [`${sum(n)}° − ${S}° = ${x}°`]], v.reduce((a, b) => a + b) === sum(n))
  },
  'With algebra': (rng) => {
    const p = parts(rng, 5, 540, 70, 160), s = p.a.map((k, i) => ex(k, p.b[i])), A = p.a.reduce((u, v) => u + v), B = p.b.reduce((u, v) => u + v), L = Math.max(...p.v)
    return Qn(<>The interior angles of a pentagon, in degrees, are {s.map((e, i) => <span key={i}>{i ? ', ' : ''}<span className="math">{e}</span></span>)}.</>, [askNum(rng, 'Find x.', p.x, [[(360 - B) / A, 'The interior angles of a pentagon add to 540°.'], [540 / A === p.x ? p.x + 5 : 540 / A, 'Include the numbers without x.'], [(540 + B) / A, 'Subtract the number from both sides.']], (x) => nm(x, 1)), deg(rng, 'Find the largest angle.', L, [[p.x, 'Put x into the expressions.'], [Math.min(...p.v), 'That is the smallest one.'], [L + 10, 'Put x into the expression again.']])], [['180°(5 − 2) = 540°', 'the sum of the interior angles'], ...solveX(s.map((e) => `(${e})`).join(' + '), A, B, 540, p.x).slice(1), [`${L}°`, `the angles are ${p.v.map(dg).join(', ')}`]], p.v.reduce((u, v) => u + v) === 540)
  },
})

export const angleKinds9 = [classify, lineAngles, triangles, quadrilaterals, polygons]
