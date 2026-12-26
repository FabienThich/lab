/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import { checkChoices, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 10 (MPM2D): similar triangles and trigonometry. Proved on trig-ratios (similar triangles give fixed ratios) and
   sine-cosine-law. Sides follow the colour code: adjacent side-a, opposite side-b, hypotenuse side-c, angle hi. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], visual?: (done: boolean) => ReactNode, extra?: () => string | null): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const D = Math.PI / 180
const sin = (d: number) => Math.sin(d * D), cos = (d: number) => Math.cos(d * D), tan = (d: number) => Math.tan(d * D)

/** a triangle drawn from three points, labels on each side and at each vertex */
function Tri({ P, sides, verts, right }: { P: [number, number][]; sides: [ReactNode, string][]; verts: [string, ReactNode][]; right?: number }) {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1])
  const pad = 34
  const vb = `${Math.min(...xs) - pad} ${Math.min(...ys) - pad} ${Math.max(...xs) - Math.min(...xs) + 2 * pad} ${Math.max(...ys) - Math.min(...ys) + 2 * pad}`
  const cx = xs.reduce((a, b) => a + b) / 3, cy = ys.reduce((a, b) => a + b) / 3
  const out = (x: number, y: number, k: number): [number, number] => {
    const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1
    return [x + (dx / l) * k, y + (dy / l) * k]
  }
  return (
    <svg viewBox={vb} className="mx-auto w-full max-w-xs" role="img" aria-label="triangle">
      <polygon points={P.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--color-muted)" strokeWidth={1.5} />
      {P.map((p, i) => {
        const q = P[(i + 1) % 3]
        const [lx, ly] = out((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 16)
        return <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize={15} fill={`var(--color-${sides[i][1]})`} fontWeight={600}>{sides[i][0]}</text>
      })}
      {P.map((p, i) => {
        const [lx, ly] = out(p[0], p[1], 16)
        return <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize={14} fill={verts[i][0] ? `var(--color-${verts[i][0]})` : 'var(--color-ink)'}>{verts[i][1]}</text>
      })}
      {right !== undefined && (() => {
        const p = P[right], a = P[(right + 1) % 3], b = P[(right + 2) % 3]
        const u = (q: [number, number]): [number, number] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l * 12, (q[1] - p[1]) / l * 12] }
        const [ux, uy] = u(a), [vx, vy] = u(b)
        return <polyline points={`${p[0] + ux},${p[1] + uy} ${p[0] + ux + vx},${p[1] + uy + vy} ${p[0] + vx},${p[1] + vy}`} fill="none" stroke="var(--color-muted)" strokeWidth={1.2} />
      })()}
    </svg>
  )
}

/* =================== Similar triangles =================== */
function similar2(rng: Rng): Problem {
  const base: [number, number, number] = rng.pick([[3, 4, 5], [5, 12, 13], [4, 6, 8], [6, 7, 9], [5, 6, 10], [8, 15, 17]])
  const k = rng.pick([1.5, 2, 2.5, 3, 0.5, 4])
  const i = rng.int(0, 2), j = (i + rng.int(1, 2)) % 3
  const big = base.map((s) => s * k)
  const ans = big[j]
  const names = ['AB', 'BC', 'CA'], names2 = ['DE', 'EF', 'FD']
  const steps: PStep[] = [
    { ask: 'Step 1: scale factor (new side over matching side)', choices: numChoices(rng, k, [[1 / k, 'Divide the new triangle’s side by the matching side of the original.'], [big[i] - base[i], 'A scale factor multiplies; it isn’t a difference.'], [k + 1, `Check: ${nm(big[i])} ÷ ${base[i]}.`]], (x) => nm(x, 2)), show: showLine(<>k = <Frac n={nm(big[i])} d={base[i]} /> = {nm(k)}</>) },
    { ask: `Step 2: ${names2[j]}`, choices: numChoices(rng, ans, [[base[j] / k, 'Multiply by the scale factor, don’t divide.'], [base[j] + (big[i] - base[i]), 'Similar triangles scale by multiplying, not by adding the same amount.'], [base[j] * k * k, 'Multiply once by k.']], (x) => nm(x, 2)) },
  ]
  return prob(<>△ABC ~ △DEF. In △ABC, AB = {base[0]}, BC = {base[1]}, CA = {base[2]}. In △DEF, {names2[i]} = {nm(big[i])}. Find {names2[j]}.</>, steps, [
    { math: <><Frac n={names2[i]} d={names[i]} /> = <Frac n={nm(big[i])} d={base[i]} /> = {nm(k)}</>, note: 'matching sides of similar triangles are in the same ratio' },
    { math: <>{names2[j]} = {nm(k)} × {base[j]} = {nm(ans)}</>, note: `${names2[j]} matches ${names[j]}` },
  ])
}

/* =================== Right-triangle trig =================== */
const RT: [number, number][] = [[0, 120], [180, 120], [180, 0]] // A (angle), C (right angle), B
function trigside2(rng: Rng): Problem {
  const ang = rng.int(15, 75)
  const known = rng.pick(['adj', 'opp', 'hyp'] as const)
  let want = rng.pick(['adj', 'opp', 'hyp'] as const)
  while (want === known) want = rng.pick(['adj', 'opp', 'hyp'] as const)
  const L = rng.pick([5, 6, 8, 10, 12, 15, 20, 25])
  const hyp = known === 'hyp' ? L : known === 'adj' ? L / cos(ang) : L / sin(ang)
  const val = { adj: hyp * cos(ang), opp: hyp * sin(ang), hyp }
  const ans = val[want]
  const ratio = (known === 'hyp' || want === 'hyp') ? (known === 'opp' || want === 'opp' ? 'sin' : 'cos') : 'tan'
  const f = { sin, cos, tan }[ratio]
  const wrongR = ratio === 'sin' ? cos : ratio === 'cos' ? sin : (d: number) => 1 / tan(d)
  // answer either ratio × known or known ÷ ratio
  const top = ratio === 'tan' ? (want === 'opp') : (want !== 'hyp')
  const alt = top ? L / f(ang) : L * f(ang)
  const altR = top ? L * wrongR(ang) : L / wrongR(ang)
  const steps: PStep[] = [{ ask: `x =`, choices: numChoices(rng, ans, [[alt, top ? 'x is on top of the ratio: multiply, don’t divide.' : 'x is on the bottom of the ratio: divide.'], [altR, `Label the sides from angle ${ang}°: use ${ratio.toUpperCase()} (SOH CAH TOA).`], [L * f(ang) + 1 + (top ? 0 : 3), 'Check the calculator is in degrees.']], (x) => nm(x, 1), () => ans + rng.pick([-3, -2, 2, 3])) }]
  const lab = (s: 'adj' | 'opp' | 'hyp') => (s === known ? nm(L) : s === want ? 'x' : '')
  const name = { adj: 'adjacent', opp: 'opposite', hyp: 'hypotenuse' }
  return prob(<>In the right triangle, ∠A = {ang}°. The {name[known]} side is {nm(L)}. Find x, the {name[want]}, to one decimal place.</>, steps, [
    { math: <>{ratio} {ang}° = <Frac n={ratio === 'sin' ? 'opposite' : ratio === 'cos' ? 'adjacent' : 'opposite'} d={ratio === 'tan' ? 'adjacent' : 'hypotenuse'} /></>, note: `${name[known]} and ${name[want]} → ${ratio.toUpperCase()}` },
    { math: <>x = {top ? <>{nm(L)} × {ratio} {ang}°</> : <><Frac n={nm(L)} d={`${ratio} ${ang}°`} /></>} ≈ {nm(ans, 1)}</>, note: top ? 'multiply both sides' : 'x is in the denominator: rearrange' },
  ], () => <Tri P={RT} sides={[[lab('adj'), 'side-a'], [lab('opp'), 'side-b'], [lab('hyp'), 'side-c']]} verts={[['hi', `${ang}°`], ['', 'C'], ['', 'B']]} right={1} />,
  () => (Math.abs(f(ang) - (ratio === 'sin' ? val.opp / val.hyp : ratio === 'cos' ? val.adj / val.hyp : val.opp / val.adj)) < 1e-9 ? null : 'ratio wrong'))
}

function trigangle2(rng: Rng): Problem {
  const pair = rng.pick([['opp', 'hyp'], ['adj', 'hyp'], ['opp', 'adj']] as const)
  const a = rng.int(3, 15)
  const b = pair[1] === 'hyp' ? a + rng.int(2, 12) : rng.int(3, 15)
  const ratio = pair[1] === 'adj' ? 'tan' : pair[0] === 'opp' ? 'sin' : 'cos'
  const inv = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[ratio]
  const ang = inv(a / b) / D
  const other = ratio === 'tan' ? Math.atan(b / a) / D : ratio === 'sin' ? Math.acos(a / b) / D : Math.asin(a / b) / D
  const steps: PStep[] = [{ ask: '∠A =', choices: numChoices(rng, ang, [[other, `Label from ∠A: the ${pair[0] === 'opp' ? 'opposite' : 'adjacent'} side and the ${pair[1] === 'hyp' ? 'hypotenuse' : 'adjacent'}: use ${ratio.toUpperCase()}.`], [(a / b) * 100, `Use the inverse: ${ratio}⁻¹.`], [90 - ang + 5, 'Check which angle is ∠A.']], (x) => `${nm(x, 0)}°`, () => ang + rng.pick([-8, -5, 5, 8])) }]
  const name = { adj: 'adjacent', opp: 'opposite', hyp: 'hypotenuse' }
  const lab = { adj: '', opp: '', hyp: '' } as Record<string, string>
  lab[pair[0]] = nm(a); lab[pair[1]] = nm(b)
  return prob(<>In right triangle ABC with ∠C = 90°, the side {name[pair[0]]} ∠A is {a} and the {name[pair[1]]} is {b}. Find ∠A to the nearest degree.</>, steps, [
    { math: <>{ratio} A = <Frac n={a} d={b} /></>, note: `${name[pair[0]]} and ${name[pair[1]]} → ${ratio.toUpperCase()}` },
    { math: <>A = {ratio}⁻¹(<Frac n={a} d={b} />) ≈ {nm(ang, 0)}°</>, note: 'the inverse ratio turns a ratio back into an angle' },
  ], () => <Tri P={RT} sides={[[lab.adj, 'side-a'], [lab.opp, 'side-b'], [lab.hyp, 'side-c']]} verts={[['hi', 'A'], ['', 'C'], ['', 'B']]} right={1} />)
}

/* =================== Sine law and cosine law (acute triangles) =================== */
function acuteTri(rng: Rng): [number, number, number] {
  for (;;) {
    const A = rng.int(35, 85), B = rng.int(35, 85), C = 180 - A - B
    if (C >= 35 && C <= 85) return [A, B, C]
  }
}
const triPts = (A: number, B: number, c: number): [number, number][] => {
  // A at the left, B at the right, side c along the bottom (scaled to 200 wide)
  const s = 200 / c
  const b = (c * sin(B)) / sin(180 - A - B)
  return [[0, 140], [200, 140], [b * cos(A) * s, 140 - b * sin(A) * s]]
}
function sinelaw2(rng: Rng): Problem {
  const [A, B, C] = acuteTri(rng)
  const a = rng.pick([8, 10, 12, 15, 20, 24])
  const scale = a / sin(A)
  const b = scale * sin(B), c = scale * sin(C)
  const findAngle = rng.chance(0.4)
  if (findAngle) {
    const bb = Math.round(b * 10) / 10
    const Bf = Math.asin((bb * sin(A)) / a) / D
    const steps: PStep[] = [{ ask: '∠B =', choices: numChoices(rng, Bf, [[Math.asin(a * sin(A) / bb > 1 ? 0.5 : (a * sin(A)) / bb) / D, 'Match each side with the angle OPPOSITE it.'], [(bb / a) * A, 'Angles aren’t proportional to sides: use the sines.'], [180 - A - Bf + 3, 'Find ∠B first with the sine law.']], (x) => `${nm(x, 0)}°`, () => Bf + rng.pick([-7, -4, 4, 7])) }]
    return prob(<>In acute △ABC, ∠A = {A}°, a = {a} and b = {nm(bb)}. Find ∠B to the nearest degree.</>, steps, [
      { math: <><Frac n="sin B" d="b" /> = <Frac n="sin A" d="a" /> → sin B = <Frac n={`${nm(bb)} sin ${A}°`} d={a} /></>, note: 'sine law: each side over the sine of its opposite angle is the same' },
      { math: <>B = sin⁻¹({nm((bb * sin(A)) / a, 4)}) ≈ {nm(Bf, 0)}°</>, note: '' },
    ], () => <Tri P={triPts(A, B, c)} sides={[['c', 'muted'], ['a = ' + a, 'side-a'], ['b = ' + nm(bb), 'side-b']]} verts={[['hi', `${A}°`], ['hi', 'B'], ['', 'C']]} />)
  }
  const steps: PStep[] = [{ ask: 'b =', choices: numChoices(rng, b, [[(a * sin(A)) / sin(B), 'Flip it: b over sin B equals a over sin A, so b = a sin B ÷ sin A.'], [(a * B) / A, 'Use the sines of the angles, not the angles.'], [a * sin(B), 'Divide by sin A too.']], (x) => nm(x, 1), () => b + rng.pick([-3, -1.5, 1.5, 3])) }]
  return prob(<>In △ABC, ∠A = {A}°, ∠B = {B}° and a = {a}. Find b to one decimal place.</>, steps, [
    { math: <><Frac n="b" d="sin B" /> = <Frac n="a" d="sin A" /> → b = <Frac n={`${a} sin ${B}°`} d={`sin ${A}°`} /></>, note: 'sine law: a side and its opposite angle are known (a, A)' },
    { math: <>b ≈ {nm(b, 1)}</>, note: '' },
  ], () => <Tri P={triPts(A, B, c)} sides={[['c', 'muted'], [`a = ${a}`, 'side-a'], ['b', 'side-b']]} verts={[['hi', `${A}°`], ['hi', `${B}°`], ['', 'C']]} />)
}

function coslaw2(rng: Rng): Problem {
  const [A, B, C] = acuteTri(rng)
  const scale = rng.pick([10, 12, 15, 20]) / sin(C)
  const a = Math.round(scale * sin(A)), b = Math.round(scale * sin(B))
  const c = Math.sqrt(a * a + b * b - 2 * a * b * cos(C))
  const steps: PStep[] = [{ ask: 'c =', choices: numChoices(rng, c, [[Math.sqrt(a * a + b * b), 'That’s Pythagoras: it needs a right angle. Subtract 2ab cos C.'], [Math.sqrt(Math.abs(a * a + b * b + 2 * a * b * cos(C))), 'It’s MINUS 2ab cos C.'], [a * a + b * b - 2 * a * b * cos(C), 'Take the square root at the end.']], (x) => nm(x, 1), () => c + rng.pick([-3, -1.5, 1.5, 3])) }]
  return prob(<>In △ABC, a = {a}, b = {b} and ∠C = {C}°. Find c to one decimal place.</>, steps, [
    { math: <>c² = a² + b² − 2ab cos C</>, note: 'cosine law: two sides and the angle between them' },
    { math: <>c² = {a}² + {b}² − 2({a})({b}) cos {C}° ≈ {nm(c * c, 2)}</>, note: '' },
    { math: <>c ≈ {nm(c, 1)}</>, note: 'square root' },
  ], () => <Tri P={triPts(A, B, scale * sin(C))} sides={[['c', 'side-c'], [`a = ${a}`, 'side-a'], [`b = ${b}`, 'side-b']]} verts={[['', 'A'], ['', 'B'], ['hi', `${C}°`]]} />)
}

export const trigKinds10: Kind[] = [
  { id: 'similar2', label: 'Similar triangles', group: 'Trigonometry', make: similar2 },
  { id: 'trigside2', label: 'Find a side (SOH CAH TOA)', group: 'Trigonometry', make: trigside2 },
  { id: 'trigangle2', label: 'Find an angle', group: 'Trigonometry', make: trigangle2 },
  { id: 'sinelaw2', label: 'Sine law', group: 'Trigonometry', make: sinelaw2 },
  { id: 'coslaw2', label: 'Cosine law', group: 'Trigonometry', make: coslaw2 },
]
