/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, close, M, nm, numChoices } from '../fmt'
import { DEG, QUADRATIC, quadratic, setChoice, SetR, solve, square, union } from '../trigEquations'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'
import { dg, pairTxt, quadsFor, T } from './trigextra'

/**
 * Two equation methods the other types don't reach (calculator angles; sin and cos in one equation), and the "Test
 * traps": questions built around a mistake that costs marks on tests. A printed worksheet ends with the traps that
 * go with its topics (`trapFor`), and explains each one on its last page (`trap`).
 */

type F3 = 'sin' | 'cos' | 'tan'
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
const r1 = (x: number) => Math.round(x * 10) / 10
const DOMAIN = <M>0° ≤ θ ≤ 360°</M>

const make = (prompt: ReactNode, steps: PStep[], solution: Line[], check: () => string | null, more: Partial<Problem> = {}): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? check(), ...more,
})
/** do these angles, and no others from 0° to 360° in 15° steps, satisfy f(θ) = 0? */
const exactly = (sols: number[], f: (t: number) => number) => {
  for (let d = 0; d <= 360; d += 15) {
    const y = f(rad(d))
    const zero = Number.isFinite(y) && Math.abs(y) < 1e-9 && Math.abs(y) < 1e6
    if (zero !== sols.includes(d)) return `θ = ${d}° is ${zero ? 'missing' : 'not a solution'}`
  }
  return null
}

/* ---------- calculator angles ---------- */
function calculatorEq(rng: Rng): Problem {
  const fn = rng.pick<F3>(['sin', 'cos', 'tan'])
  const size = fn === 'tan' ? rng.int(3, 45) / 10 : rng.int(12, 92) / 100
  if ([0.5, 1].includes(size)) return calculatorEq(rng)
  const value = rng.chance(0.5) ? size : -size
  const ref = deg(fn === 'sin' ? Math.asin(size) : fn === 'cos' ? Math.acos(size) : Math.atan(size))
  const at = (q: number) => [0, ref, 180 - ref, 180 + ref, 360 - ref][q]
  const quads = quadsFor(fn, value > 0)
  const others = [1, 2, 3, 4].filter((q) => !quads.includes(q))
  const list = (xs: number[]) => `θ ≈ ${xs.map((x) => dg(x)).join(', ')}`
  const pick = (xs: number[], hint?: string): Choice => ({ key: list(xs), content: list(xs), hint })
  const how = (q: number) => (q === 1 ? `θ ≈ ${dg(ref)}` : `θ ≈ ${q === 4 ? '360°' : '180°'} ${q === 3 ? '+' : '−'} ${dg(ref)} = ${dg(at(q))}`)
  const steps: PStep[] = [
    { ask: 'Step 1: the related acute angle', choices: numChoices(rng, ref, [[90 - ref, `Use ${fn}⁻¹, and check which ratio you are given.`], [180 - ref, 'The related angle is always acute.']], (x) => dg(x)) },
    {
      ask: 'Step 2: all the solutions:',
      choices: choose(rng, pick(quads.map(at)), [
        pick(others.map(at), `${fn} is ${value > 0 ? 'positive' : 'negative'} here. Check CAST for the right quadrants.`),
        pick([at(quads[0])], 'There are two angles between 0° and 360°.'),
        pick([at(quads[0]), at(others[1])], 'Check CAST: only two quadrants give the right sign.'),
      ]),
    },
  ]
  return make(
    <>Solve <Big>{fn} θ = {nm(value)}</Big> for {DOMAIN}, to the nearest tenth of a degree.</>,
    steps,
    [
      { math: <>{fn} α = {nm(size)} → α = {fn}⁻¹({nm(size)}) ≈ {dg(ref)}</>, note: 'the related acute angle: leave the sign out' },
      { math: <>{fn} θ is {value > 0 ? 'positive' : 'negative'} in {pairTxt(quads)}</>, note: 'CAST' },
      ...quads.map((q) => ({ math: how(q), note: `quadrant ${['', 'I', 'II', 'III', 'IV'][q]}` })),
      { math: list(quads.map(at)), note: 'all the solutions' },
    ],
    () => (quads.every((q) => close(T[fn](rad(at(q))), value, 1e-9)) ? null : 'a solution is wrong'),
  )
}

/* ---------- a common factor when the equation has both sin and cos ---------- */
/** exact values as [number, how it is written after "2 fn θ"] */
const HALVES: [number, string, ReactNode][] = [
  [1, '', <Frac n="1" d="2" />],
  [Math.SQRT2, '√2 ', <Frac n="√2" d="2" />],
  [Math.sqrt(3), '√3 ', <Frac n="√3" d="2" />],
]
function commonFactor(rng: Rng): Problem {
  const f = rng.pick<F3>(['sin', 'cos']), g: F3 = f === 'sin' ? 'cos' : 'sin' // f is the common factor
  const [k, root, half] = rng.pick(HALVES)
  const neg = rng.chance(0.5) // is the other ratio's value negative?
  const v = ((neg ? -1 : 1) * k) / 2
  const zero = solve(f, 0), rest = solve(g, v), sols = union(zero, rest)
  const op = neg ? '+' : '−'
  const bracket = `(2 ${g} θ ${op} ${root.trim() || '1'})`
  const steps: PStep[] = [
    {
      ask: 'Step 1: factor.',
      choices: choose(rng, { key: 'ok', content: `${f} θ ${bracket} = 0` }, [
        { key: 'sign', content: `${f} θ (2 ${g} θ ${neg ? '−' : '+'} ${root.trim() || '1'}) = 0`, hint: 'Expand to check the sign.' },
        { key: 'div', content: `2 ${g} θ ${op} ${root.trim() || '1'} = 0`, hint: `Dividing by ${f} θ loses every solution where ${f} θ = 0.` },
        { key: 'wrong', content: `${g} θ (2 ${f} θ ${op} ${root.trim() || '1'}) = 0`, hint: `The factor both terms share is ${f} θ.` },
      ]),
    },
    {
      ask: 'Step 2: all the solutions:',
      choices: choose(rng, setChoice(sols, DEG), [
        setChoice(rest, DEG, `You lost the solutions from ${f} θ = 0.`),
        setChoice(zero, DEG, 'That is only the first factor.'),
        setChoice(union(zero, solve(g, -v)), DEG, 'Check the sign in the bracket.'),
      ]),
    },
  ]
  return make(
    <>Solve <Big>2 sin θ cos θ {op} {root}{f} θ = 0</Big> for {DOMAIN}.</>,
    steps,
    [
      { math: <>2 sin θ cos θ {op} {root}{f} θ = 0</>, note: `both terms have ${f} θ` },
      { math: `${f} θ ${bracket} = 0`, note: 'take out the common factor (don’t divide by it)' },
      { math: <>{f} θ = 0 → <SetR s={zero} u={DEG} /></>, note: 'first factor = 0' },
      { math: <>{g} θ = {neg && '−'}{half} → <SetR s={rest} u={DEG} /></>, note: 'second factor = 0' },
      { math: <SetR s={sols} u={DEG} />, note: 'all the solutions together' },
    ],
    () => exactly(sols, (t) => 2 * Math.sin(t) * Math.cos(t) - 2 * v * T[f](t)),
  )
}

/* =================== Test traps =================== */
/** the sine law gives sin B, but sin⁻¹ only ever gives the acute angle */
function obtuseSine(rng: Rng): Problem {
  for (;;) {
    const A = rng.int(20, 40), a = rng.int(5, 12), b = a + rng.int(2, 8)
    const s = (b * Math.sin(rad(A))) / a
    if (s < 0.6 || s > 0.95) continue
    const acute = deg(Math.asin(s)), B = 180 - acute
    const steps: PStep[] = [
      {
        ask: '∠B:',
        choices: numChoices(rng, B, [
          [acute, 'That is the acute angle from sin⁻¹. The question says ∠B is obtuse.'],
          [180 - A - acute, 'That is the third angle of the acute triangle.'],
          [90 + acute, 'Subtract from 180°; don’t add 90°.'],
        ], (x) => dg(x)),
      },
    ]
    return make(
      <>In △ABC, ∠A = {A}°, a = {a} cm, b = {b} cm, and ∠B is obtuse. Find ∠B, to the nearest tenth of a degree.</>,
      steps,
      [
        { math: <><Frac n="sin B" d={b} /> = <Frac n={`sin ${A}°`} d={a} /></>, note: 'sine law, with the angles on top' },
        { math: <>sin B = <Frac n={`${b} sin ${A}°`} d={a} /> ≈ {nm(s, 4)}</>, note: `multiply both sides by ${b}` },
        { math: <>sin⁻¹({nm(s, 4)}) ≈ {dg(acute)}</>, note: 'the calculator only gives the acute angle' },
        { math: <>∠B ≈ 180° − {dg(acute)} = {dg(B)}</>, note: '180° minus the angle has the same sine, and this one is obtuse' },
      ],
      () => (close(Math.sin(rad(B)) / b, Math.sin(rad(A)) / a, 1e-9) && B > 90 && A + B < 180 ? null : 'not a triangle'),
      { method: SINE, trap: <>sin⁻¹ only ever gives the acute angle, {dg(acute)}. The angle 180° − {dg(acute)} = {dg(B)} has the same sine, and it is the obtuse one.</> },
    )
  }
}
const SINE = 'sin⁻¹ gives only the acute angle'

/** a student uses the sine law for the largest angle and doesn't notice that it is obtuse */
function hiddenObtuse(rng: Rng): Problem {
  for (;;) {
    const a = rng.int(4, 9), b = a + rng.int(1, 4), c = b + rng.int(2, 5)
    const cosC = (a * a + b * b - c * c) / (2 * a * b)
    if (cosC > -0.15 || cosC < -0.6) continue
    const C = deg(Math.acos(cosC)), A = r1(deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))))
    const s = (c * Math.sin(rad(A))) / a // the student uses the rounded ∠A
    if (s >= 0.99) continue
    const wrong = deg(Math.asin(s))
    const who = rng.pick(['Sam', 'Ana', 'Leo', 'Maya'])
    const steps: PStep[] = [
      {
        ask: 'The correct ∠C:',
        choices: numChoices(rng, C, [
          [wrong, `That is ${who}’s answer. Which angle is across from the longest side?`],
          [180 - A - wrong, 'Check with the cosine law.'],
          [180 - A, 'That leaves nothing for ∠B.'],
        ], (x) => dg(x)),
      },
    ]
    return make(
      <>In △ABC, a = {a} cm, b = {b} cm, c = {c} cm, and ∠A ≈ {dg(A)}. {who} uses the sine law and gets ∠C ≈ {dg(wrong)}. Find {who}’s mistake and the correct ∠C.</>,
      steps,
      [
        { math: <>{c}² = {c * c}, and {a}² + {b}² = {a * a + b * b}</>, note: 'c² is bigger, so ∠C is obtuse: the sine law answer can’t be right' },
        { math: <>cos C = <Frac n="a² + b² − c²" d="2ab" /> = <Frac n={`${a}² + ${b}² − ${c}²`} d={`2(${a})(${b})`} /> ≈ {nm(cosC, 4)}</>, note: 'cosine law: a negative cosine means an obtuse angle' },
        { math: <>∠C = cos⁻¹({nm(cosC, 4)}) ≈ {dg(C)}</>, note: `${who} took the acute angle from sin⁻¹` },
      ],
      () => (c < a + b && close(c * c, a * a + b * b - 2 * a * b * Math.cos(rad(C)), 1e-9) && C > 90 ? null : 'not a triangle'),
      { method: LARGEST, trap: <>∠C is across from the longest side, and {c}² is greater than {a}² + {b}², so ∠C is obtuse. The sine law can’t tell you that. The cosine law can: a negative cosine means an obtuse angle.</> },
    )
  }
}
const LARGEST = 'The sine law hides an obtuse angle'

/** 2sin²θ = sin θ: dividing by sin θ loses solutions */
function lostSolutions(rng: Rng): Problem {
  const f = rng.pick<F3>(['sin', 'cos', 'sin', 'cos', 'tan'])
  const lead = f === 'tan' || rng.chance(0.3) ? 1 : 2
  const neg = rng.chance(0.5)
  const v = (neg ? -1 : 1) / lead
  const zero = solve(f, 0), rest = solve(f, v), sols = union(zero, rest)
  const k = lead === 2 ? '2' : ''
  const value = <>{neg && '−'}{lead === 2 ? <Frac n="1" d="2" /> : 1}</>
  const steps: PStep[] = [
    {
      ask: 'All the solutions:',
      choices: choose(rng, setChoice(sols, DEG), [
        setChoice(rest, DEG, `Dividing by ${f} θ loses the solutions where ${f} θ = 0.`),
        setChoice(zero, DEG, 'That is only one of the two factors.'),
        setChoice(union(zero, solve(f, -v)), DEG, 'Check the sign in the bracket.'),
      ]),
    },
  ]
  return make(
    <>Solve <Big>{k}{f}² θ = {neg && '−'}{f} θ</Big> for {DOMAIN}.</>,
    steps,
    [
      { math: <>{k}{f}² θ {neg ? '+' : '−'} {f} θ = 0</>, note: 'move everything to one side (don’t divide)' },
      { math: <>{f} θ ({k}{f} θ {neg ? '+' : '−'} 1) = 0</>, note: 'take out the common factor' },
      { math: <>{f} θ = 0 → <SetR s={zero} u={DEG} /></>, note: 'first factor = 0' },
      { math: <>{f} θ = {value} → <SetR s={rest} u={DEG} /></>, note: 'second factor = 0' },
      { math: <SetR s={sols} u={DEG} />, note: 'all the solutions together' },
    ],
    () => exactly(sols, (t) => (f === 'tan' && Math.abs(Math.cos(t)) < 1e-9 ? 1 : lead * T[f](t) ** 2 - (neg ? -1 : 1) * T[f](t))),
    {
      method: DIVIDE,
      trap: <>Dividing both sides by {f} θ throws away every solution where {f} θ = 0. Move everything to one side and factor instead.{(sols.includes(0) || sols.includes(360)) && ' Check both ends of the domain too: 0° and 360° both count.'}</>,
    },
  )
}
const DIVIDE = 'Dividing by a trig ratio loses solutions'

/** the squared equation again, where forgetting ± loses half the answers */
function plusMinus(rng: Rng): Problem {
  const p = square(rng, DEG)
  return { ...p, method: PM, trap: 'A square root gives two values, one positive and one negative. Keeping only the positive one loses half of the solutions: there is one in every quadrant.' }
}
const PM = 'Forgetting the ± when you take a square root'

/** a quadratic where one bracket has no solution */
function tooBig(rng: Rng): Problem {
  for (;;) {
    const p = quadratic(rng, DEG)
    if (p.method !== QUADRATIC[2]) continue
    return { ...p, method: BIG, trap: 'One bracket gives a value of 2 or −2. Sine and cosine are never greater than 1 or less than −1, so that bracket has no solution. Write “no solution” to show you checked.' }
  }
}
const BIG = 'A bracket with no solution'

/** csc θ = 1/2 looks like sin θ = 1/2 */
function reciprocalTrap(rng: Rng): Problem {
  const [fn, base] = rng.pick<['csc' | 'sec', 'sin' | 'cos']>([['csc', 'sin'], ['sec', 'cos']])
  const neg = rng.chance(0.5)
  const [size, flip, node] = rng.pick<[number, ReactNode, ReactNode]>([
    [0.5, '2', <Frac n="1" d="2" />],
    [Math.SQRT2 / 2, '√2', <Frac n="√2" d="2" />],
    [Math.sqrt(3) / 2, <Frac n="2" d="√3" />, <Frac n="√3" d="2" />],
  ])
  const v = neg ? -size : size
  const s = neg && '−'
  const steps: PStep[] = [
    {
      ask: 'All the solutions:',
      choices: choose(rng, { key: 'S:', content: 'no solution' }, [
        setChoice(solve(base, v), DEG, `Those solve ${base} θ, not ${fn} θ. Flip the value first.`),
        setChoice(solve(base, -v), DEG, `${fn} θ is the reciprocal of ${base} θ. Flip the value first.`),
        setChoice(solve(base === 'sin' ? 'cos' : 'sin', v), DEG, `${fn} θ is the reciprocal of ${base} θ.`),
      ]),
    },
  ]
  return make(
    <>Solve <Big>{fn} θ = {s}{node}</Big> for {DOMAIN}.</>,
    steps,
    [
      { math: <>{base} θ = {s}{flip}</>, note: `${fn} is the reciprocal of ${base}: flip the value` },
      { math: <>{base} θ is always between −1 and 1</>, note: `${s || ''}${nm(1 / size)} is outside that` },
      { math: 'no solution', note: `${fn} θ is never between −1 and 1` },
    ],
    () => (Math.abs(1 / v) > 1 ? null : 'this one has a solution'),
    { method: FLIP, trap: <>This looks like {base} θ = {s}{node}, but {fn} θ is the reciprocal, so {base} θ = {s}{flip}. That is {neg ? 'less than −1' : 'greater than 1'}, so there is no solution.</> },
  )
}
const FLIP = 'Mixing up a ratio and its reciprocal'

export const trapKinds11: Kind[] = [
  { id: 'calceq', label: 'Calculator angles', group: 'Equations', partOf: 'basic', methods: ['Calculator angles (not a special triangle)'], make: (rng) => ({ ...calculatorEq(rng), method: 'Calculator angles (not a special triangle)' }) },
  { id: 'cofeq', label: 'sin and cos together', group: 'Equations', partOf: 'quad', methods: ['Common factor with sin and cos together'], make: (rng) => ({ ...commonFactor(rng), method: 'Common factor with sin and cos together' }) },
  { id: 'trapobt', label: 'Is it obtuse?', group: 'Test traps', methods: [SINE], trapFor: ['laws', 'ambig', 'basic', 'calceq'], make: obtuseSine },
  { id: 'traplaw', label: 'Find the mistake', group: 'Test traps', methods: [LARGEST], trapFor: ['laws', 'ambig', 'basic', 'calceq'], make: hiddenObtuse },
  { id: 'trapdiv', label: 'Same ratio on both sides', group: 'Test traps', methods: [DIVIDE], trapFor: ['quad', 'cofeq', 'sub'], make: lostSolutions },
  { id: 'trappm', label: 'Square roots', group: 'Test traps', methods: [PM], trapFor: ['sq'], make: plusMinus },
  { id: 'trapbig', label: 'Check each bracket', group: 'Test traps', methods: [BIG], trapFor: ['quad', 'sub'], make: tooBig },
  { id: 'traprec', label: 'Reciprocals', group: 'Test traps', methods: [FLIP], trapFor: ['receq'], make: reciprocalTrap },
]
