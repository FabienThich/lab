/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import { checkChoices, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 (MTH1W): geometry and measurement. Proved on pythagoras, angle-sum, circle-area and area-volume. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const PI = Math.PI

/* =================== Pythagorean theorem =================== */
function pyth9(rng: Rng): Problem {
  const [a, b] = rng.pick([[3, 4], [5, 12], [6, 8], [8, 15], [7, 24], [9, 12], [2, 5], [4, 7], [5, 9], [6, 10], [3, 8]])
  const c = Math.hypot(a, b)
  const where = rng.pick(['A ladder leans against a wall', 'A ramp rises', 'A TV screen has sides', 'A kite string runs'])
  if (rng.chance(0.5)) {
    const steps: PStep[] = [{ ask: 'Hypotenuse:', choices: numChoices(rng, c, [[a + b, 'Square the legs, add, then take the square root.'], [a * a + b * b, 'Take the square root at the end.'], [Math.sqrt(Math.abs(b * b - a * a)), 'For the hypotenuse, ADD the squares.']], (x) => nm(x, 1)) }]
    return prob(<>A right triangle has legs {a} cm and {b} cm. Find the hypotenuse, to one decimal place if needed.<span className="mt-1 block text-base text-muted">({where}: the same right-triangle idea.)</span></>, steps, [
      { math: <>c² = a² + b² = {a}² + {b}² = {a * a + b * b}</>, note: 'the square on the hypotenuse equals the two other squares together' },
      { math: <>c = √{a * a + b * b} ≈ {nm(c, 1)} cm</>, note: '' },
    ])
  }
  const C = Math.round(c * 10) / 10
  const leg = Math.sqrt(C * C - a * a)
  const steps: PStep[] = [{ ask: 'The other leg:', choices: numChoices(rng, leg, [[Math.sqrt(C * C + a * a), 'The hypotenuse is the longest side: SUBTRACT to find a leg.'], [C - a, 'Square first, subtract, then take the root.'], [C * C - a * a, 'Take the square root at the end.']], (x) => nm(x, 1)) }]
  return prob(<>A right triangle has a hypotenuse of {nm(C)} m and one leg of {a} m. Find the other leg, to one decimal place.</>, steps, [
    { math: <>b² = c² − a² = {nm(C)}² − {a}² = {nm(C * C - a * a, 2)}</>, note: 'rearrange a² + b² = c²' },
    { math: <>b = √{nm(C * C - a * a, 2)} ≈ {nm(leg, 1)} m</>, note: '' },
  ])
}

/* =================== Angle relationships =================== */
function angles9(rng: Rng): Problem {
  const kind = rng.pick(['tri', 'supp', 'comp', 'opp', 'alt', 'corr', 'coint', 'ext', 'poly'] as const)
  const x = rng.int(25, 80)
  const facts: Record<typeof kind, { q: ReactNode; ans: number; wrong: [number, string][]; why: string }> = {
    tri: { q: <>Two angles of a triangle are {x}° and {x + 20}°. Find the third angle.</>, ans: 180 - 2 * x - 20, wrong: [[360 - 2 * x - 20, 'The angles of a triangle add to 180°, not 360°.'], [90 - x, 'Not every triangle has a right angle.'], [2 * x + 20, 'Subtract the two from 180°.']], why: 'the angles in a triangle add to 180°' },
    supp: { q: <>Two angles form a straight line. One is {x + 40}°. Find the other.</>, ans: 140 - x, wrong: [[50 - x > 0 ? 50 - x : 360 - x - 40, 'A straight line is 180°.'], [x + 40, 'They aren’t equal: they add to 180°.'], [320 - x, 'A straight line is 180°, not 360°.']], why: 'angles on a straight line are supplementary: they add to 180°' },
    comp: { q: <>Two angles together make a right angle. One is {x - 10 > 0 ? x - 10 : x}°. Find the other.</>, ans: 90 - (x - 10 > 0 ? x - 10 : x), wrong: [[180 - (x - 10 > 0 ? x - 10 : x), 'A right angle is 90°.'], [x - 10 > 0 ? x - 10 : x, 'They add to 90°; they aren’t equal.'], [360 - (x - 10 > 0 ? x - 10 : x), 'A right angle is 90°.']], why: 'complementary angles add to 90°' },
    opp: { q: <>Two lines cross. One of the angles is {x + 50}°. What is the angle opposite it?</>, ans: x + 50, wrong: [[130 - x, 'That’s the angle beside it (supplementary). The opposite angle is equal.'], [310 - x, 'Opposite angles are equal.'], [(x + 50) / 2, 'Opposite angles are equal.']], why: 'opposite (vertically opposite) angles are equal' },
    alt: { q: <>A transversal crosses two parallel lines. One angle is {x + 30}°. What is the alternate angle (the Z-pattern)?</>, ans: x + 30, wrong: [[150 - x, 'Alternate angles are equal; co-interior angles add to 180°.'], [90 - x, 'Alternate angles are equal.'], [2 * x + 60, 'Alternate angles are equal.']], why: 'alternate angles (Z-pattern) are equal' },
    corr: { q: <>A transversal crosses two parallel lines. One angle is {x + 30}°. What is the corresponding angle (the F-pattern)?</>, ans: x + 30, wrong: [[150 - x, 'Corresponding angles are equal.'], [330 - x, 'Corresponding angles are equal.'], [(x + 30) / 2, 'Corresponding angles are equal.']], why: 'corresponding angles (F-pattern) are equal' },
    coint: { q: <>A transversal crosses two parallel lines. One angle is {x + 30}°. What is the co-interior angle (the C-pattern)?</>, ans: 150 - x, wrong: [[x + 30, 'Co-interior angles add to 180°; they aren’t equal.'], [330 - x, 'They add to 180°.'], [60 - x > 0 ? 60 - x : 30 + x / 2, 'They add to 180°, not 90°.']], why: 'co-interior angles (C-pattern) add to 180°' },
    ext: { q: <>A triangle has interior angles of {x}° and {x + 15}°. Find the exterior angle at the third vertex.</>, ans: 2 * x + 15, wrong: [[165 - 2 * x, 'That’s the third interior angle. The exterior angle is beside it.'], [360 - 2 * x - 15, 'The exterior angle equals the two opposite interior angles added.'], [x + 15, 'Add both opposite interior angles.']], why: 'an exterior angle equals the sum of the two opposite interior angles' },
    poly: (() => {
      const n = rng.pick([5, 6, 8, 10, 12])
      return { q: <>What is the measure of each interior angle of a regular polygon with {n} sides?</>, ans: (180 * (n - 2)) / n, wrong: [[360 / n, 'That’s each exterior angle.'], [(180 * n) / n, 'The angle sum is 180(n − 2), not 180n.'], [180 * (n - 2), 'Divide the total by the number of angles.']], why: `the angle sum is 180°(n − 2) = ${180 * (n - 2)}°; ${n} equal angles` }
    })(),
  }
  const f = facts[kind]
  const steps: PStep[] = [{ ask: 'The angle:', choices: numChoices(rng, f.ans, f.wrong.filter(([w]) => w > 0), (v) => `${nm(v, 1)}°`, () => f.ans + rng.pick([-20, -10, 10, 20])) }]
  return prob(<>{f.q}</>, steps, [{ math: <>{nm(f.ans, 1)}°</>, note: f.why }])
}

/* =================== Circles =================== */
function circle9(rng: Rng): Problem {
  const r = rng.pick([2, 3, 4, 5, 6, 7.5, 8, 10, 12])
  const given = rng.pick(['r', 'd'] as const)
  const want = rng.pick(['A', 'C'] as const)
  const ans = want === 'A' ? PI * r * r : 2 * PI * r
  const wrong: [number, string][] = want === 'A' ? [[2 * PI * r, 'That’s the circumference. Area = πr².'], [PI * (2 * r) ** 2, 'Use the radius, half the diameter.'], [PI * r * 2, 'Square the radius: r × r.']] : [[PI * r * r, 'That’s the area. Circumference = 2πr.'], [PI * r, 'Circumference = πd = 2πr.'], [4 * PI * r, 'Circumference = πd: use the diameter once.']]
  const steps: PStep[] = [{ ask: want === 'A' ? 'Area:' : 'Circumference:', choices: numChoices(rng, ans, given === 'r' ? wrong : wrong, (x) => `${nm(x, 1)} ${want === 'A' ? 'cm²' : 'cm'}`) }]
  return prob(<>A circle has a {given === 'r' ? `radius of ${nm(r)}` : `diameter of ${nm(2 * r)}`} cm. Find its {want === 'A' ? 'area' : 'circumference'} to one decimal place.</>, steps, [
    ...(given === 'd' ? [{ math: <>r = <Frac n={nm(2 * r)} d="2" /> = {nm(r)} cm</>, note: 'the radius is half the diameter' }] : []),
    want === 'A' ? { math: <>A = πr² = π({nm(r)})² ≈ {nm(ans, 1)} cm²</>, note: 'unroll the circle into a triangle: base 2πr, height r (the circle-area page)' } : { math: <>C = 2πr = 2π({nm(r)}) ≈ {nm(ans, 1)} cm</>, note: 'π is how many diameters fit around the circle' },
  ])
}

/* =================== Volume and surface area =================== */
function vol9(rng: Rng): Problem {
  const shape = rng.pick(['prism', 'cylinder', 'cone', 'sphere', 'pyramid'] as const)
  const r = rng.pick([2, 3, 4, 5, 6]), h = rng.pick([4, 5, 6, 8, 10, 12]), l = rng.pick([3, 4, 5, 6]), w = rng.pick([2, 3, 4, 5])
  const data = {
    prism: { q: <>a rectangular prism {l} cm by {w} cm by {h} cm</>, V: l * w * h, f: <>V = lwh</>, sub: <>{l} × {w} × {h}</>, wrong: [[2 * (l * w + l * h + w * h), 'That’s the surface area.'], [l + w + h, 'Multiply the dimensions.'], [l * w * h / 3, 'Only pyramids and cones have the one third.']] as [number, string][] },
    cylinder: { q: <>a cylinder with radius {r} cm and height {h} cm</>, V: PI * r * r * h, f: <>V = πr²h</>, sub: <>π({r})²({h})</>, wrong: [[2 * PI * r * h, 'Use the AREA of the base, πr², times the height.'], [PI * r * r * h / 3, 'That’s a cone.'], [PI * (2 * r) ** 2 * h, 'Use the radius, not the diameter.']] as [number, string][] },
    cone: { q: <>a cone with radius {r} cm and height {h} cm</>, V: (PI * r * r * h) / 3, f: <>V = <Frac n="1" d="3" />πr²h</>, sub: <><Frac n="1" d="3" />π({r})²({h})</>, wrong: [[PI * r * r * h, 'A cone holds one third of the cylinder around it.'], [(PI * r * h) / 3, 'Square the radius.'], [(2 * PI * r * h) / 3, 'Use the base area πr².']] as [number, string][] },
    sphere: { q: <>a sphere with radius {r} cm</>, V: (4 / 3) * PI * r ** 3, f: <>V = <Frac n="4" d="3" />πr³</>, sub: <><Frac n="4" d="3" />π({r})³</>, wrong: [[4 * PI * r * r, 'That’s the surface area.'], [PI * r ** 3, 'Multiply by 4 over 3.'], [(4 / 3) * PI * r * r, 'Cube the radius for volume.']] as [number, string][] },
    pyramid: { q: <>a square-based pyramid with base {l} cm by {l} cm and height {h} cm</>, V: (l * l * h) / 3, f: <>V = <Frac n="1" d="3" />(base area)h</>, sub: <><Frac n="1" d="3" />({l})²({h})</>, wrong: [[l * l * h, 'A pyramid holds one third of the prism around it.'], [(l * h) / 3, 'Use the base AREA.'], [(l * l * h) / 2, 'It’s one third, not one half.']] as [number, string][] },
  }[shape]
  const steps: PStep[] = [{ ask: 'Volume:', choices: numChoices(rng, data.V, data.wrong, (x) => `${nm(x, 1)} cm³`) }]
  return prob(<>Find the volume of {data.q}, to one decimal place.</>, steps, [
    { math: data.f, note: shape === 'cone' || shape === 'pyramid' ? 'a point-topped shape holds one third of the matching prism or cylinder (shown on the area and volume page)' : shape === 'sphere' ? 'a sphere fills two thirds of the cylinder that just fits around it (Archimedes)' : 'base area × height' },
    { math: <>V = {data.sub} ≈ {nm(data.V, 1)} cm³</>, note: '' },
  ])
}

function surf9(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const l = rng.int(2, 9), w = rng.int(2, 8), h = rng.int(2, 10)
    const SA = 2 * (l * w + l * h + w * h)
    const steps: PStep[] = [
      { ask: 'Step 1: the three different faces', choices: numChoices(rng, l * w + l * h + w * h, [[l * w * h, 'That’s the volume.'], [l * w + l * h, 'There are three different faces: lw, lh and wh.'], [l + w + h, 'Each face is a rectangle: multiply its sides.']], (x) => `${nm(x)} cm²`), show: showLine(`lw + lh + wh = ${l * w} + ${l * h} + ${w * h} = ${l * w + l * h + w * h} cm²`) },
      { ask: 'Step 2: surface area', choices: numChoices(rng, SA, [[SA / 2, 'Each face appears twice: top and bottom, front and back, left and right.'], [l * w * h, 'That’s the volume.'], [SA + l * w, 'Six faces, in three matching pairs.']], (x) => `${nm(x)} cm²`) },
    ]
    return prob(<>Find the surface area of a rectangular prism {l} cm by {w} cm by {h} cm.</>, steps, [
      { math: <>SA = 2(lw + lh + wh) = 2({l * w} + {l * h} + {w * h}) = {SA} cm²</>, note: 'unfold the box: six rectangles in three matching pairs' },
    ])
  }
  const r = rng.pick([2, 3, 4, 5, 6]), h = rng.pick([5, 8, 10, 12, 15])
  const SA = 2 * PI * r * r + 2 * PI * r * h
  const steps: PStep[] = [{ ask: 'Surface area:', choices: numChoices(rng, SA, [[2 * PI * r * h, 'Add the two circles (top and bottom).'], [PI * r * r * h, 'That’s the volume.'], [PI * r * r + 2 * PI * r * h, 'There are TWO circles.']], (x) => `${nm(x, 1)} cm²`) }]
  return prob(<>Find the surface area of a closed cylinder with radius {r} cm and height {h} cm, to one decimal place.</>, steps, [
    { math: <>SA = 2πr² + 2πrh</>, note: 'unfold it: two circles, plus a rectangle whose length is the circumference 2πr' },
    { math: <>SA = 2π({r})² + 2π({r})({h}) ≈ {nm(SA, 1)} cm²</>, note: '' },
  ])
}

export const geometryKinds9: Kind[] = [
  { id: 'pyth9', label: 'Pythagorean theorem', group: 'Geometry', make: pyth9 },
  { id: 'angles9', label: 'Angle relationships', group: 'Geometry', make: angles9 },
  { id: 'circle9', label: 'Circles: area & circumference', group: 'Measurement', make: circle9 },
  { id: 'vol9', label: 'Volume', group: 'Measurement', make: vol9 },
  { id: 'surf9', label: 'Surface area', group: 'Measurement', make: surf9 },
]
