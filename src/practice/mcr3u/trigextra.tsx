/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, rootify } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { CastSketch } from '../CastSketch'
import { Big, close, nm, numChoices } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: (d: boolean) => ReactNode): Problem => ({
  prompt, steps, solution, visual, hint: visual ? 'diagram' : undefined, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI
/** a square, with brackets around a negative base: (−8)² */
const sq = (v: number) => (v < 0 ? `(${nm(v)})²` : `${v}²`)
export const dg = (x: number, d = 1) => `${nm(x, d)}°`
export const T = { sin: Math.sin, cos: Math.cos, tan: Math.tan }

/** n/d reduced, sign in front, a whole number when it divides */
export function Fx({ n, d }: { n: number; d: number }) {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1
  const nn = Math.abs(n) / g, dd = Math.abs(d) / g, neg = n * d < 0
  return <>{neg && '−'}{dd === 1 ? nn : <Frac n={nn} d={dd} />}</>
}
/** √n as [outside, inside] with the largest square pulled out */
export function surd(n: number): [number, number] {
  let out = 1, inn = n
  for (let f = 2; f * f <= inn; f++) while (inn % (f * f) === 0) { inn /= f * f; out *= f }
  return [out, inn]
}
export const surdStr = (n: number) => {
  const [o, i] = surd(n)
  return i === 1 ? `${o}` : o === 1 ? `√${i}` : `${o}√${i}`
}
/** exact special values, so 1 over √2 reads the way the teacher writes it */
const SPECIAL: [number, ReactNode][] = [
  [0, '0'], [0.5, <Frac n="1" d="2" />], [1 / Math.SQRT2, <Frac n="1" d="√2" />], [Math.sqrt(3) / 2, <Frac n="√3" d="2" />], [1, '1'],
  [Math.sqrt(3), '√3'], [1 / Math.sqrt(3), <Frac n="1" d="√3" />], [2, '2'], [Math.SQRT2, '√2'], [2 / Math.sqrt(3), <Frac n="2" d="√3" />],
]
export function Ex({ v }: { v: number }) {
  const hit = SPECIAL.find(([x]) => close(Math.abs(v), x, 1e-9))
  return <>{v < -1e-9 && '−'}{hit ? rootify(hit[1]) : nm(Math.abs(v), 4)}</>
}
export const QN = ['', 'I', 'II', 'III', 'IV']
export const quadOf = (a: number) => {
  const r = ((a % 360) + 360) % 360
  return r < 90 ? 1 : r < 180 ? 2 : r < 270 ? 3 : 4
}
/** where a primary ratio is positive (CAST) */
export const POS: Record<'sin' | 'cos' | 'tan', [number, number]> = { sin: [1, 2], cos: [1, 4], tan: [1, 3] }
export const quadsFor = (fn: 'sin' | 'cos' | 'tan', positive: boolean): [number, number] => {
  const p = POS[fn]
  return positive ? p : ([1, 2, 3, 4].filter((q) => !p.includes(q)) as [number, number])
}
export const pairTxt = ([a, b]: number[]) => `quadrants ${QN[a]} and ${QN[b]}`
export const PAIRS = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]

/* =================== 3-D: the traffic helicopter =================== */
function helicopter(rng: Rng): Problem {
  for (;;) {
    const th = rng.pick([30, 34, 38, 40, 45, 48, 50]), v1 = rng.pick([60, 64, 70, 80]), v2 = v1 + rng.pick([20, 24, 30, 40]), t = rng.pick([1, 1.5, 2, 0.25, 0.5])
    const small = t < 1, tTxt = small ? `${t * 60} minutes` : `${nm(t)} h`
    const a = v1 * t, b = v2 * t
    const s = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(th)))
    const al = rng.pick([15, 18, 20, 22, 25, 28])
    const Ls = Array.from({ length: 60 }, (_, i) => (small ? 0.5 : 5) * (i + 1)).filter((L) => L * Math.cos(rad(al)) > 0.45 * s && L * Math.cos(rad(al)) < 0.9 * s)
    if (!Ls.length) continue
    const L = rng.pick(Ls)
    const h = L * Math.sin(rad(al)), g1 = L * Math.cos(rad(al)), g2 = s - g1
    const far = Math.sqrt(g2 * g2 + h * h)
    const km = (x: number) => `${nm(x, 1)} km`
    const dp = small ? 1 : 0, rd = (x: number) => (small ? Math.round(x * 10) / 10 : Math.round(x))
    const steps: PStep[] = [
      {
        ask: 'Step 1: the distance between the cars (one decimal)',
        choices: numChoices(rng, s, [
          [Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(rad(th))), 'Cosine law: c² = a² + b² − 2ab cos C (minus, not plus).'],
          [Math.sqrt(Math.abs(a * a + b * b - 2 * a * b * Math.cos(th))), 'Your calculator must be in degrees.'],
          [Math.sqrt(a * a + b * b), 'The roads meet at ' + th + '°, not 90°: use the cosine law.'],
        ], km),
        show: showLine(<>d² = {nm(a)}² + {nm(b)}² − 2({nm(a)})({nm(b)}) cos {th}° → d ≈ {km(s)}</>),
      },
      {
        ask: `Step 2: the altitude of the helicopter (${small ? 'one decimal' : 'nearest km'})`,
        choices: numChoices(rng, rd(h), [[rd(g1), 'Altitude is opposite the angle of depression: use sin.'], [rd(L * Math.tan(rad(al))), `${nm(L)} km is the hypotenuse: use sin, not tan.`], [rd(L / Math.sin(rad(al))), 'altitude = hypotenuse × sin α.']], (x) => `${nm(x, dp)} km`),
        show: showLine(<>altitude = {nm(L)} sin {al}° ≈ {km(h)}</>),
      },
      {
        ask: 'Step 3: the ground distance from below the helicopter to the faster car (one decimal)',
        choices: numChoices(rng, g2, [[s - L, `Use the ground distance ${nm(L)} cos ${al}°, not the slant distance.`], [b - g1, 'The helicopter is between the cars: subtract from the distance between the cars.'], [g1, 'That’s the ground distance to the slower car.']], km),
        show: showLine(<>{km(s)} − {nm(L)} cos {al}° ≈ {km(g2)}</>),
      },
      {
        ask: `Step 4: the distance from the helicopter to the faster car (${small ? 'one decimal' : 'nearest km'})`,
        choices: numChoices(rng, rd(far), [[rd(g2 + h), 'Use the Pythagorean theorem, not a sum.'], [rd(Math.sqrt((s - L) ** 2 + h * h)), `Use the ground distance ${nm(L)} cos ${al}° for the slower car.`], [rd(Math.sqrt(Math.abs(h * h - g2 * g2))), 'The line of sight is the hypotenuse: add the squares.']], (x) => `${nm(x, dp)} km`),
      },
    ]
    const visual = () => {
      const O = [20, 190], A = [300, 190], B = [215, 105]
      // a sketch, not to scale: the point below the helicopter sits at a fixed spot so the labels never crowd
      const f = 0.5, G = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f], H = [G[0], G[1] - 95]
      const lab = (x: number, y: number, txt: string, color: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
        <text x={x} y={y} textAnchor={anchor} fontSize={12} fontWeight={500} fill={color} paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>{txt}</text>
      )
      return (
        <svg viewBox="0 0 330 210" className="w-full">
          <line x1={O[0]} y1={O[1]} x2={A[0] + 20} y2={A[1]} stroke="var(--color-muted)" strokeWidth={2} />
          <line x1={O[0]} y1={O[1]} x2={B[0] + 30} y2={B[1] - 12} stroke="var(--color-muted)" strokeWidth={2} />
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="5 4" />
          <line x1={H[0]} y1={H[1]} x2={G[0]} y2={G[1]} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={H[0]} y1={H[1]} x2={A[0]} y2={A[1]} stroke="var(--color-side-a)" strokeWidth={2.5} />
          <line x1={H[0]} y1={H[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-b)" strokeWidth={2.5} />
          <line x1={H[0]} y1={H[1]} x2={H[0] + 55} y2={H[1]} stroke="var(--color-muted)" strokeDasharray="3 3" />
          <circle cx={H[0]} cy={H[1]} r={5} fill="var(--color-ink)" />
          <circle cx={A[0]} cy={A[1]} r={4} fill="var(--color-side-a)" />
          <circle cx={B[0]} cy={B[1]} r={4} fill="var(--color-side-b)" />
          {lab(H[0], H[1] - 11, 'helicopter', 'var(--color-ink)')}
          {lab(A[0], A[1] + 17, 'slower car', 'var(--color-side-a)', 'end')}
          {lab(B[0] - 8, B[1] - 8, 'faster car', 'var(--color-side-b)', 'end')}
          {lab(O[0] + 40, O[1] - 5, `${th}°`, 'var(--color-hi)', 'start')}
          {lab((H[0] + A[0]) / 2 + 8, (H[1] + A[1]) / 2, `${nm(L)} km`, 'var(--color-side-a)', 'start')}
          {lab(H[0] + 42, H[1] + 14, `${al}°`, 'var(--color-hi)')}
          {lab(G[0] - 6, (H[1] + G[1]) / 2 + 4, 'h', 'var(--color-hi)', 'end')}
        </svg>
      )
    }
    return prob(
      <>Two roads meet at {th}°. Two cars leave the intersection on different roads at {v1} km/h and {v2} km/h. After {tTxt}, a traffic helicopter <strong>above and between</strong> the two cars takes readings: the angle of depression to the slower car is {al}°, and the straight-line distance to that car is {nm(L)} km. Find the distance from the helicopter to the faster car and the helicopter’s altitude, {small ? 'to one decimal' : 'to the nearest km'}.</>,
      steps,
      [
        { math: <>slow car: {v1} × {nm(t)} = {nm(a)} km, fast car: {v2} × {nm(t)} = {nm(b)} km</>, note: 'distance = speed × time' },
        { math: <>d² = {nm(a)}² + {nm(b)}² − 2({nm(a)})({nm(b)}) cos {th}°, d ≈ {km(s)}</>, note: 'cosine law on the ground triangle' },
        { math: <>altitude = {nm(L)} sin {al}° ≈ {km(h)}, ground distance = {L} cos {al}° ≈ {km(g1)}</>, note: 'right triangle with the slower car: the angle of depression equals the angle at the car' },
        { math: <>{km(s)} − {km(g1)} ≈ {km(g2)}</>, note: 'the point below the helicopter is on the line between the cars' },
        { math: <>√({nm(g2, 1)}² + {nm(h, 1)}²) ≈ {nm(far, dp)} km</>, note: 'right triangle with the faster car' },
      ],
      () => (g2 > 0 && h > 0 ? null : 'helicopter not between'),
      visual,
    )
  }
}

/* =================== Special triangle from its perimeter =================== */
function specialPerimeter(rng: Rng): Problem {
  const x = rng.int(2, 12), t3060 = rng.chance(0.65)
  const r = t3060 ? 3 : 2 // the surd under the root
  const sides = t3060 ? [`${x}`, `${x}√3`, `${2 * x}`] : [`${x}`, `${x}`, `${x}√2`]
  const per = t3060 ? <>{3 * x} + {x}√3</> : <>{2 * x} + {x}√2</>
  const ratio = t3060 ? 'x, x√3, 2x' : 'x, x, x√2'
  const steps: PStep[] = [
    {
      ask: 'Step 1: the sides in terms of the shortest side x',
      choices: choose(rng, { key: 'ok', content: ratio }, t3060
        ? [{ key: 'a', content: 'x, 2x, x√3', hint: 'The hypotenuse is the longest side: 2x (√3 ≈ 1.73).' }, { key: 'b', content: 'x, x√2, 2x', hint: 'That mixes in the 45-45-90 triangle.' }, { key: 'c', content: 'x, x, x√2', hint: 'That’s the 45-45-90 triangle.' }]
        : [{ key: 'a', content: 'x, x√3, 2x', hint: 'That’s the 30-60-90 triangle.' }, { key: 'b', content: 'x, x, 2x', hint: 'The hypotenuse of an isosceles right triangle is x√2.' }, { key: 'c', content: 'x, x√2, x√2', hint: 'Two equal legs, and the hypotenuse is x√2.' }]),
      show: showLine(<>perimeter = {t3060 ? 'x + x√3 + 2x = 3x + x√3' : 'x + x + x√2 = 2x + x√2'}</>),
    },
    {
      ask: 'Step 2: the sides',
      choices: choose(rng, { key: 'ok', content: sides.join(', ') }, t3060
        ? [
          { key: 'a', content: `${3 * x}, ${x}√3, ${6 * x}`, hint: '3x is the sum of x and 2x: x itself is smaller.' },
          { key: 'b', content: `${x}, ${2 * x}, ${x}√3`, hint: 'The hypotenuse is opposite the 90°: 2x.' },
          { key: 'c', content: `${x}√3, ${3 * x}, ${2 * x}√3`, hint: 'Match the whole-number part 3x and the √3 part x√3.' },
        ]
        : [
          { key: 'a', content: `${2 * x}, ${2 * x}, ${2 * x}√2`, hint: '2x is two legs together: each leg is x.' },
          { key: 'b', content: `${x}, ${x}√2, ${x}√2`, hint: 'Both legs are x.' },
          { key: 'c', content: `${x}, ${x}, ${2 * x}`, hint: 'The hypotenuse is x√2.' },
        ]),
    },
  ]
  return prob(
    <>A <strong>{t3060 ? '30-60-90' : '45-45-90'}</strong> triangle has a perimeter of <Big>{per}</Big> Find the length of each side.</>,
    steps,
    [
      { math: ratio, note: t3060 ? 'half an equilateral triangle: hypotenuse 2x, then Pythagoras gives x√3' : 'half a square: Pythagoras gives x√2' },
      { math: <>{t3060 ? '3x + x√3' : '2x + x√2'} = {per}</>, note: 'match the whole part and the root part' },
      { math: <>x = {x}, sides {sides.join(', ')}</>, note: '' },
    ],
    () => {
      const p = t3060 ? x + x * Math.sqrt(3) + 2 * x : 2 * x + x * Math.SQRT2
      const want = (t3060 ? 3 * x : 2 * x) + x * Math.sqrt(r)
      return close(p, want) ? null : 'perimeter mismatch'
    },
  )
}

/* =================== Terminal arm and CAST =================== */
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]
function castTerminal(rng: Rng): Problem {
  const [p, q, r] = rng.pick(TRIPLES)
  const [X, Y] = rng.chance(0.5) ? [p, q] : [q, p]
  const Q = rng.int(2, 4) as 2 | 3 | 4
  const x = Q === 2 || Q === 3 ? -X : X, y = Q === 3 || Q === 4 ? -Y : Y
  const val = { sin: [y, r], cos: [x, r], tan: [y, x] } as const
  const given = rng.pick(['sin', 'cos', 'tan'] as const)
  const asks = (['sin', 'cos', 'tan'] as const).filter((f) => f !== given)
  const ratio = (f: 'sin' | 'cos' | 'tan', xx = x, yy = y) => (f === 'sin' ? [yy, r] : f === 'cos' ? [xx, r] : [yy, xx])
  const expr = rng.pick(['sum', 'prod', 'diff'] as const)
  const eName = { sum: 'sin θ + cos θ', prod: 'sin θ × cos θ', diff: 'cos θ − sin θ' }[expr]
  const eVal = (xx: number, yy: number): [number, number] => (expr === 'sum' ? [yy + xx, r] : expr === 'prod' ? [xx * yy, r * r] : [xx - yy, r])
  const [en, ed] = eVal(x, y)
  const why = (n: number, d: number) => <>{n * d > 0 ? 'positive' : 'negative'}, because {eName} = <Fx n={n} d={d} /></>
  const ratioStep = (f: 'sin' | 'cos' | 'tan', i: number): PStep => {
    const [n, d] = ratio(f)
    const w: Choice[] = [
      { key: 'sg', content: <>{f} θ = <Fx n={-n} d={d} /></>, hint: `In quadrant ${QN[Q]}, x is ${x < 0 ? 'negative' : 'positive'} and y is ${y < 0 ? 'negative' : 'positive'}.` },
      { key: 'fl', content: <>{f} θ = <Fx n={d} d={n} /></>, hint: f === 'tan' ? 'tan θ = y over x.' : `${f} θ = ${f === 'sin' ? 'y' : 'x'} over r.` },
      { key: 'sw', content: <>{f} θ = <Fx n={f === 'tan' ? x : f === 'sin' ? x : y} d={f === 'tan' ? y : r} /></>, hint: f === 'tan' ? 'tan θ = y over x.' : `${f} uses ${f === 'sin' ? 'y' : 'x'}, not ${f === 'sin' ? 'x' : 'y'}.` },
    ]
    return { ask: `Step ${i}: ${f} θ`, choices: choose(rng, { key: 'ok', content: <>{f} θ = <Fx n={n} d={d} /></> }, w), show: showLine(<>{f} θ = <Fx n={n} d={d} /></>) }
  }
  const [wn1, wd1] = eVal(Math.abs(x), Math.abs(y)), [wn2, wd2] = eVal(-x, y), [wn3, wd3] = eVal(x, -y)
  const wrongE: Choice[] = [
    { key: `w1${wn1}/${wd1}`, content: why(wn1, wd1), hint: `Use the signs for quadrant ${QN[Q]}.` },
    { key: `w2${wn2}/${wd2}`, content: why(wn2, wd2), hint: 'Check the sign of cos θ (x).' },
    { key: `w3${wn3}/${wd3}`, content: why(wn3, wd3), hint: 'Check the sign of sin θ (y).' },
  ].filter((c) => c.key !== `w${en}/${ed}`)
  const steps: PStep[] = [
    {
      ask: 'Step 1: x, y and r',
      choices: choose(rng, { key: 'ok', content: `x = ${nm(x)}, y = ${nm(y)}, r = ${r}` }, [
        { key: 'a', content: `x = ${nm(-x)}, y = ${nm(y)}, r = ${r}`, hint: `In quadrant ${QN[Q]}, x is ${x < 0 ? 'negative' : 'positive'}.` },
        { key: 'b', content: `x = ${nm(x)}, y = ${nm(-y)}, r = ${r}`, hint: `In quadrant ${QN[Q]}, y is ${y < 0 ? 'negative' : 'positive'}.` },
        { key: 'c', content: `x = ${nm(x)}, y = ${nm(y)}, r = −${r}`, hint: 'r is a distance: always positive.' },
      ]),
      show: showLine(`x = ${nm(x)}, y = ${nm(y)}, r = ${r}`),
    },
    ratioStep(asks[0], 2),
    ratioStep(asks[1], 3),
    {
      ask: <>Step 4: is {eName} positive or negative?</>,
      choices: choose(rng, { key: `w${en}/${ed}`, content: why(en, ed) }, wrongE, () => ({ key: 'z', content: <>{en * ed > 0 ? 'negative' : 'positive'}: {eName} always has that sign</>, hint: 'Work out the value.' })),
    },
  ]
  const [gn, gd] = val[given]
  return prob(
    <>The terminal arm of θ lies in <strong>quadrant {QN[Q]}</strong>, and <Big>{given} θ = <Fx n={gn} d={gd} /></Big> Find the exact values of {asks[0]} θ and {asks[1]} θ, and decide whether {eName} is positive or negative.</>,
    steps,
    [
      { math: <>{given === 'tan' ? 'y over x' : given === 'sin' ? 'y over r' : 'x over r'}: {given === 'sin' ? `y = ${nm(y)}, r = ${r}` : given === 'cos' ? `x = ${nm(x)}, r = ${r}` : `y = ${nm(y)}, x = ${nm(x)}`}</>, note: `signs from quadrant ${QN[Q]} (CAST)` },
      { math: <>{given === 'tan' ? `r = √(${sq(x)} + ${sq(y)}) = ${r}` : given === 'sin' ? `x = ±√(${r}² − ${sq(y)}) = ${nm(x)}` : `y = ±√(${r}² − ${sq(x)}) = ${nm(y)}`}</>, note: 'Pythagoras; pick the sign for the quadrant' },
      ...asks.map((f) => ({ math: <>{f} θ = <Fx n={ratio(f)[0]} d={ratio(f)[1]} /></>, note: '' })),
      { math: <>{eName} = <Fx n={en} d={ed} /></>, note: en * ed > 0 ? 'positive' : 'negative' },
    ],
    () => {
      const th = Math.atan2(y, x)
      if (quadOf(deg(th)) !== Q) return 'wrong quadrant'
      for (const f of ['sin', 'cos', 'tan'] as const) if (!close(T[f](th), val[f][0] / val[f][1])) return 'ratio wrong'
      const e = expr === 'sum' ? Math.sin(th) + Math.cos(th) : expr === 'prod' ? Math.sin(th) * Math.cos(th) : Math.cos(th) - Math.sin(th)
      return close(e, en / ed) ? null : 'expression wrong'
    },
  )
}

/* =================== CAST: related angle, quadrants, smallest negative angle =================== */
function castNegative(rng: Rng): Problem {
  const fn = rng.pick(['sin', 'cos'] as const)
  let p: number, q: number
  do { q = rng.int(3, 9); p = rng.int(1, q - 1) } while (gcd(p, q) !== 1 || 2 * p === q)
  const pos = rng.chance(0.5), v = (pos ? p : -p) / q
  const al = deg(fn === 'sin' ? Math.asin(p / q) : Math.acos(p / q))
  const quads = quadsFor(fn, pos)
  const negOf = (Qd: number) => [0, al - 360, -180 - al, -180 + al, -al][Qd]
  const negs = quads.map(negOf), th = Math.max(...negs)
  const other = fn === 'sin' ? 'cos' : 'sin'
  const leg = q * q - p * p
  const oSign = Math.sign(T[other](rad(th)))
  const OV = ({ s, n = leg }: { s: number; n?: number }) => <>{other} θ = {s < 0 && '−'}<Frac n={surdStr(n)} d={q} /></>
  const steps: PStep[] = [
    {
      ask: 'Step 1: the related acute angle (one decimal)',
      choices: numChoices(rng, al, [[90 - al, `Use ${fn}⁻¹, the inverse of the ratio you’re given.`], [deg(fn === 'sin' ? Math.acos(p / q) : Math.asin(p / q)), `Use ${fn}⁻¹, not ${other}⁻¹.`], [deg(Math.atan(p / q)), `Use ${fn}⁻¹.`]], (x) => dg(x)),
      show: showLine(<>α = {fn}⁻¹(<Frac n={p} d={q} />) ≈ {dg(al)}</>),
    },
    {
      ask: <>Step 2: where can θ be? ({fn} θ is {pos ? 'positive' : 'negative'})</>,
      choices: choose(rng, { key: 'ok', content: pairTxt(quads) }, PAIRS.filter((pr) => pr.join() !== quads.join()).map((pr) => ({ key: pr.join(), content: pairTxt(pr), hint: `CAST: ${fn} is positive in quadrants ${POS[fn].map((x) => QN[x]).join(' and ')}.` }))),
      show: showLine(pairTxt(quads)),
    },
    {
      ask: 'Step 3: the negative angle closest to 0° (one decimal)',
      choices: numChoices(rng, th, [[Math.min(...negs), 'That works, but there is a negative angle closer to 0°.'], [-th, 'The question wants a negative angle (clockwise).'], [-al, `−α is in quadrant IV, where ${fn} is ${fn === 'cos' ? 'positive' : 'negative'}.`], [th + 360, 'That’s the positive version. Go clockwise.']], (x) => dg(x)),
      show: showLine(`θ ≈ ${dg(th)}`),
    },
    {
      ask: <>Step 4: the exact value of {other} θ for that angle</>,
      choices: choose(rng, { key: 'ok', content: <OV s={oSign} /> }, [
        { key: 's', content: <OV s={-oSign} />, hint: `θ ≈ ${dg(th)} is in quadrant ${QN[quadOf(th)]}: check the sign of ${other} there.` },
        { key: 'a', content: <OV s={oSign} n={q * q + p * p} />, hint: `The missing side is √(${q}² − ${p}²): subtract, ${q} is the hypotenuse.` },
        { key: 'b', content: <>{other} θ = {oSign < 0 && '−'}<Frac n={surdStr(leg)} d={p} /></>, hint: `${other} θ = ${other === 'sin' ? 'opposite' : 'adjacent'} over hypotenuse (${q}).` },
      ]),
    },
  ]
  return prob(
    <><Big>{fn} θ = {pos ? '' : '−'}<Frac n={p} d={q} /></Big> Find the related acute angle, the possible quadrants, the <strong>negative angle closest to 0°</strong>, and the exact value of {other} θ for that angle.</>,
    steps,
    [
      { math: <>α = {fn}⁻¹(<Frac n={p} d={q} />) ≈ {dg(al)}</>, note: 'the related angle uses the positive value' },
      { math: pairTxt(quads), note: `CAST: ${fn} is ${pos ? 'positive' : 'negative'} there` },
      { math: <>{quads.map((Qd) => `quadrant ${QN[Qd]}: ${dg(negOf(Qd))}`).join(', ')} → θ ≈ {dg(th)}</>, note: 'go clockwise from 0°' },
      { math: <>missing side = √({q}² − {p}²) = {surdStr(leg)}</>, note: 'Pythagoras' },
      { math: <OV s={oSign} />, note: `quadrant ${QN[quadOf(th)]}: ${other} is ${oSign > 0 ? 'positive' : 'negative'}` },
    ],
    () => {
      if (!close(T[fn](rad(th)), v)) return 'angle does not satisfy'
      const [o, i] = surd(leg)
      return close(T[other](rad(th)), (oSign * o * Math.sqrt(i)) / q) ? null : 'other ratio wrong'
    },
  )
}

/* =================== An angle: quadrant, related angle, exact value, same value elsewhere =================== */
function castAngle(rng: Rng): Problem {
  const ref = rng.pick([30, 45, 60]), Q = rng.int(2, 4)
  const A = [0, ref, 180 - ref, 180 + ref, 360 - ref][Q]
  const fn = rng.pick(['sin', 'cos', 'tan'] as const)
  const v = T[fn](rad(A)), sign = v > 0
  const both = quadsFor(fn, sign), otherQ = both.find((x) => x !== Q)!
  const steps: PStep[] = [
    {
      ask: <>Step 1: the related acute angle of {A}°</>,
      choices: numChoices(rng, ref, [[90 - ref, 'The related angle is measured to the x-axis, not the y-axis.'], [A - 90, 'Measure to the nearest part of the x-axis (180° or 360°).'], [180 - ref === A ? 180 : A - 180 + 90, 'Measure to the nearest part of the x-axis.']], (x) => dg(x, 0)),
      show: showLine(`quadrant: ${QN[Q]}, related angle: ${ref}°`),
    },
    {
      ask: <>Step 2: the exact value of {fn} {A}°</>,
      choices: choose(rng, { key: 'ok', content: <Ex v={v} /> }, [
        { key: 's', content: <Ex v={-v} />, hint: `CAST: in quadrant ${QN[Q]}, ${fn} is ${sign ? 'positive' : 'negative'}.` },
        { key: 'c', content: <Ex v={(sign ? 1 : -1) * Math.abs(fn === 'sin' ? Math.cos(rad(ref)) : fn === 'cos' ? Math.sin(rad(ref)) : 1 / Math.tan(rad(ref)))} />, hint: `Use ${fn} of the related angle ${ref}°.` },
        { key: 'c2', content: <Ex v={-(sign ? 1 : -1) * Math.abs(fn === 'sin' ? Math.cos(rad(ref)) : fn === 'cos' ? Math.sin(rad(ref)) : 1 / Math.tan(rad(ref)))} />, hint: `Use ${fn} of the related angle ${ref}°, with the CAST sign.` },
      ]),
      show: showLine(<>{fn} {A}° = <Ex v={v} /></>),
    },
    {
      ask: <>Step 3: another angle between 0° and 360° has the same {fn} value. Which quadrant is it in?</>,
      choices: choose(rng, { key: 'ok', content: `quadrant ${QN[otherQ]}` }, [1, 2, 3, 4].filter((x) => x !== otherQ && x !== Q).map((x) => ({ key: `${x}`, content: `quadrant ${QN[x]}`, hint: `${fn} is ${sign ? 'negative' : 'positive'} in quadrant ${QN[x]}: the sign wouldn’t match.` })).concat([{ key: 'same', content: `quadrant ${QN[Q]} (no other quadrant works)`, hint: `Each sign of ${fn} happens in two quadrants (CAST).` }])),
    },
  ]
  const B = [0, ref, 180 - ref, 180 + ref, 360 - ref][otherQ]
  return prob(
    <>For the angle <Big>{A}°</Big> find the related acute angle and the exact value of {fn} {A}°. Then decide where another angle with the same {fn} value could be.</>,
    steps,
    [
      { math: <>{A}° is in quadrant {QN[Q]}; related angle {ref}°</>, note: 'distance to the nearest part of the x-axis' },
      { math: <>{fn} {A}° = {sign ? '+' : '−'}{fn} {ref}° = <Ex v={v} /></>, note: `CAST: ${fn} is ${sign ? 'positive' : 'negative'} in quadrant ${QN[Q]}` },
      { math: <>{fn} {B}° = <Ex v={v} /></>, note: `${fn} is also ${sign ? 'positive' : 'negative'} in quadrant ${QN[otherQ]}; in the other quadrants it has the opposite sign` },
    ],
    () => (close(T[fn](rad(B)), v) && quadOf(A) === Q ? null : 'cast wrong'),
  )
}

/* =================== Reciprocal ratio equations: sec x = √2 =================== */
const RECIP = [
  { fn: 'sec', base: 'cos', vals: [Math.SQRT2, -Math.SQRT2, 2, -2, 2 / Math.sqrt(3), -2 / Math.sqrt(3)] },
  { fn: 'csc', base: 'sin', vals: [Math.SQRT2, -Math.SQRT2, 2, -2, 2 / Math.sqrt(3), -2 / Math.sqrt(3)] },
  { fn: 'cot', base: 'tan', vals: [1, -1, Math.sqrt(3), -Math.sqrt(3), 1 / Math.sqrt(3), -1 / Math.sqrt(3)] },
] as const
function reciprocalEq(rng: Rng): Problem {
  const R = rng.pick([...RECIP]), rv = rng.pick([...R.vals]), bv = 1 / rv
  const base = R.base
  const ref = Math.round(deg(base === 'tan' ? Math.atan(Math.abs(bv)) : base === 'sin' ? Math.asin(Math.abs(bv)) : Math.acos(Math.abs(bv))))
  const sols = [ref, 180 - ref, 180 + ref, 360 - ref].filter((x) => close(T[base](rad(x)), bv, 1e-9)).sort((a, b) => a - b)
  const list = (xs: number[]) => `x = ${xs.map((x) => dg(x)).join(', ')}`
  const wrongs: [number[], string][] = [
    [[ref, 180 - ref, 180 + ref, 360 - ref].filter((x) => !sols.includes(x)).sort((a, b) => a - b), `CAST: ${base} is ${bv > 0 ? 'positive' : 'negative'} in the quadrants you want.`],
    [[ref], 'There are two answers between 0° and 360°.'],
    [[90 - ref, 180 - (90 - ref)].map((x) => (x + 360) % 360).sort((a, b) => a - b), `Use the related angle for ${base} x = the flipped value.`],
  ]
  const steps: PStep[] = [
    {
      ask: <>Step 1: rewrite with {base}</>,
      choices: choose(rng, { key: 'ok', content: <>{base} x = <Ex v={bv} /></> }, [
        { key: 'a', content: <>{base} x = <Ex v={rv} /></>, hint: `${R.fn} x = 1 ÷ ${base} x: flip the value.` },
        { key: 'b', content: <>{base} x = <Ex v={-bv} /></>, hint: 'Flipping a fraction keeps its sign.' },
        { key: 'c', content: <>{base === 'cos' ? 'sin' : base === 'sin' ? 'cos' : 'sin'} x = <Ex v={bv} /></>, hint: `${R.fn} is the reciprocal of ${base}.` },
      ]),
      show: showLine(<>{base} x = <Ex v={bv} /></>),
    },
    {
      ask: 'Step 2: the related acute angle',
      choices: numChoices(rng, ref, [[90 - ref, 'Check your special triangle.'], [ref === 45 ? 30 : 45, 'Check your special triangle.']], (x) => dg(x, 0)),
      show: showLine(`related angle: ${ref}°`),
    },
    {
      ask: 'Step 3: all solutions for 0° ≤ x ≤ 360°',
      choices: choose(rng, { key: list(sols), content: list(sols) }, wrongs.filter(([w]) => w.length && list(w) !== list(sols)).map(([w, h]) => ({ key: list(w), content: list(w), hint: h }))),
    },
  ]
  return { method: `${R.fn}: flip to ${base}`, hint: 'CAST diagram', visual: (done) => <CastSketch lines={[{ fn: base, v: bv }]} sols={sols} x="x" done={done} />, ...prob(
    <>Solve for 0° ≤ x ≤ 360°: <Big>{R.fn} x = <Ex v={rv} /></Big></>,
    steps,
    [
      { math: <>{base} x = <Frac n="1" d={<Ex v={rv} />} />{rv !== Math.SQRT2 && rv !== Math.sqrt(3) && rv !== 2 && <> = <Ex v={bv} /></>}</>, note: `${R.fn} is the reciprocal of ${base}` },
      { math: <>related angle {ref}°</>, note: 'special triangle' },
      { math: list(sols), note: `CAST: ${base} is ${bv > 0 ? 'positive' : 'negative'} in quadrants ${quadsFor(base, bv > 0).map((x) => QN[x]).join(' and ')}` },
    ],
    () => (sols.length === 2 && sols.every((x) => close(1 / T[base](rad(x)), rv, 1e-9)) ? null : 'reciprocal sols wrong'),
  ) }
}

/* =================== Shifted angle: sin(x + 45°) = 1 over √2 =================== */
function shiftedEq(rng: Rng): Problem {
  const fn = rng.pick(['sin', 'cos'] as const)
  const b = rng.pick([-90, -60, -45, -30, 30, 45, 60, 90])
  const v = rng.pick([0.5, -0.5, 1 / Math.SQRT2, -1 / Math.SQRT2, Math.sqrt(3) / 2, -Math.sqrt(3) / 2, 1, -1, 0])
  const solve = (lo: number, hi: number, val = v) => {
    const out: number[] = []
    for (let t = Math.ceil(lo / 15) * 15; t <= hi + 1e-9; t += 15) if (close(T[fn](rad(t)), val, 1e-9)) out.push(t)
    return out
  }
  const thetas = solve(b, 360 + b), xs = thetas.map((t) => t - b)
  const inner = <>x {b > 0 ? '+' : '−'} {Math.abs(b)}°</>
  const list = (n: string, ys: number[]) => `${n} = ${ys.map((y) => dg(y)).join(', ')}`
  const plain = solve(0, 360)
  const cands: [number[], string][] = [
    [plain.map((t) => t - b).filter((x) => x >= 0 && x <= 360), `Shift the range first: x + ${b}° runs from ${b}° to ${360 + b}°, so solutions outside 0°–360° can come in.`],
    [thetas, `Those are values of x ${b > 0 ? '+' : '−'} ${Math.abs(b)}°. Now ${b > 0 ? 'subtract' : 'add'} ${Math.abs(b)}°.`],
    [thetas.map((t) => t + b).filter((x) => x >= 0 && x <= 360), `x ${b > 0 ? '+' : '−'} ${Math.abs(b)}° = θ, so x = θ ${b > 0 ? '−' : '+'} ${Math.abs(b)}°.`],
    [xs.filter((x) => x !== 0 && x !== 360), 'Check the ends: 0° and 360° are allowed.'],
    [solve(b, 360 + b, -v).map((t) => t - b), 'Check the sign with CAST.'],
    [xs.slice(1), 'Look through the whole range: one is missing.'],
  ]
  const steps: PStep[] = [
    {
      ask: <>Step 1: let θ = {inner}. Its range is</>,
      choices: choose(rng, { key: 'ok', content: `${nm(b)}° ≤ θ ≤ ${360 + b}°` }, [
        { key: 'a', content: '0° ≤ θ ≤ 360°', hint: `Add ${b}° to both ends of 0° ≤ x ≤ 360°.` },
        { key: 'b', content: `${nm(-b)}° ≤ θ ≤ ${360 - b}°`, hint: `θ = ${inner}: ${b > 0 ? 'add' : 'subtract'} ${Math.abs(b)}°.` },
        { key: 'c', content: `${nm(b)}° ≤ θ ≤ 360°`, hint: 'Shift both ends.' },
      ]),
      show: showLine(`${nm(b)}° ≤ θ ≤ ${360 + b}°`),
    },
    {
      ask: <>Step 2: solve {fn} θ = <Ex v={v} /> in that range</>,
      choices: choose(rng, { key: list('θ', thetas), content: list('θ', thetas) }, [
        [plain, 'Use the shifted range, not 0° to 360°.'],
        [thetas.slice(0, -1), 'Go all the way to the end of the range.'],
        [thetas.map((t) => -t).sort((p, q) => p - q), 'Check the signs with CAST.'],
        [solve(b, 360 + b, -v), 'Check the sign with CAST.'],
        [thetas.slice(1), 'Start at the beginning of the range.'],
        [[...thetas, thetas[thetas.length - 1] + 360], 'Stay inside the range.'],
      ].filter(([w]) => (w as number[]).length && list('θ', w as number[]) !== list('θ', thetas)).map(([w, h]) => ({ key: list('θ', w as number[]), content: list('θ', w as number[]), hint: h as string }))),
      show: showLine(list('θ', thetas)),
    },
    {
      ask: 'Step 3: the solutions for x',
      choices: choose(rng, { key: list('x', xs), content: list('x', xs) }, cands.filter(([w]) => w.length && list('x', w) !== list('x', xs)).map(([w, h]) => ({ key: list('x', w), content: list('x', w), hint: h }))),
    },
  ]
  const p = prob(
    <>Solve for 0° ≤ x ≤ 360°: <Big>{fn}({inner}) = <Ex v={v} /></Big></>,
    steps,
    [
      { math: <>θ = {inner}, {nm(b)}° ≤ θ ≤ {360 + b}°</>, note: 'shift the range along with the angle' },
      { math: list('θ', thetas), note: 'special triangles and CAST, then add or subtract 360° to stay in the range' },
      { math: list('x', xs), note: `x = θ ${b > 0 ? '−' : '+'} ${Math.abs(b)}°` },
    ],
    () => {
      if (!xs.length) return 'no solutions'
      for (const x of xs) if (x < 0 || x > 360 || !close(T[fn](rad(x + b)), v, 1e-9)) return 'bad x'
      for (let x = 0; x <= 360; x += 15) if (close(T[fn](rad(x + b)), v, 1e-9) && !xs.includes(x)) return 'missed x'
      return null
    },
  )
  // the sketch is of θ, the whole bracket; x comes from it by undoing the shift
  p.visual = (done) => <CastSketch lines={[{ fn, v }]} sols={thetas} done={done} />
  p.hint = 'CAST diagram'
  return p
}

/* =================== More 3-D: cliff, guy wires, tower, pyramid =================== */
const svgLab = (x: number, y: number, txt: string, color: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
  <text x={x} y={y} textAnchor={anchor} fontSize={12} fontWeight={500} fill={color} paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>{txt}</text>
)
const m1 = (x: number) => `${nm(x, 1)} m`
const d1 = (x: number) => `${nm(x, 1)}°`

function cliff(rng: Rng): Problem {
  const h = rng.pick([40, 50, 60, 75, 80, 90, 100, 120]), a = rng.int(15, 35), b = rng.int(12, 35)
  const right = rng.chance(0.6), g = right ? 90 : rng.pick([50, 60, 70, 110, 120, 130])
  const dA = h / Math.tan(rad(a)), dB = h / Math.tan(rad(b))
  const ab = Math.sqrt(dA * dA + dB * dB - 2 * dA * dB * Math.cos(rad(g)))
  const steps: PStep[] = [
    { ask: 'Step 1: the distance from the base of the cliff to boat A (one decimal)', choices: numChoices(rng, dA, [[h * Math.tan(rad(a)), 'The cliff is opposite the angle: tan = opposite ÷ adjacent, so adjacent = h ÷ tan.'], [h / Math.sin(rad(a)), 'That’s the line of sight. You want the distance along the water.'], [h / Math.tan(rad(90 - a)), 'The angle of depression equals the angle of elevation from the boat.']], m1), show: showLine(<>{h} ÷ tan {a}° ≈ {m1(dA)}</>) },
    { ask: 'Step 2: the distance from the base of the cliff to boat B (one decimal)', choices: numChoices(rng, dB, [[h * Math.tan(rad(b)), 'adjacent = h ÷ tan, not h × tan.'], [h / Math.sin(rad(b)), 'That’s the line of sight. You want the distance along the water.'], [h / Math.tan(rad(90 - b)), 'The angle of depression equals the angle of elevation from the boat.']], m1), show: showLine(<>{h} ÷ tan {b}° ≈ {m1(dB)}</>) },
    { ask: 'Step 3: the distance between the boats (one decimal)', choices: numChoices(rng, ab, [[dA + dB, right ? 'East and south are at 90°: use Pythagoras.' : 'Use the cosine law with the angle between them.'], [Math.abs(dA - dB), 'The boats are in different directions.'], [right ? Math.sqrt(Math.abs(dB * dB - dA * dA)) : Math.sqrt(dA * dA + dB * dB), right ? 'The boat-to-boat distance is the hypotenuse: add the squares.' : `The angle between them is ${g}°, not 90°.`]], m1) },
  ]
  const visual = () => {
    const C = [150, 120], top = [150, 40], A = [300, 140], B = [70, 186]
    return (
      <svg viewBox="0 0 320 200" className="w-full">
        <line x1={C[0]} y1={C[1]} x2={top[0]} y2={top[1]} stroke="var(--color-hi)" strokeWidth={3} />
        <line x1={C[0]} y1={C[1]} x2={A[0]} y2={A[1]} stroke="var(--color-side-a)" strokeWidth={2} strokeDasharray="5 4" />
        <line x1={C[0]} y1={C[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-b)" strokeWidth={2} strokeDasharray="5 4" />
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-c)" strokeWidth={2.5} />
        <line x1={top[0]} y1={top[1]} x2={A[0]} y2={A[1]} stroke="var(--color-muted)" />
        <line x1={top[0]} y1={top[1]} x2={B[0]} y2={B[1]} stroke="var(--color-muted)" />
        <circle cx={A[0]} cy={A[1]} r={4} fill="var(--color-side-a)" />
        <circle cx={B[0]} cy={B[1]} r={4} fill="var(--color-side-b)" />
        {svgLab(top[0] - 6, (top[1] + C[1]) / 2, `${h} m`, 'var(--color-hi)', 'end')}
        {svgLab(A[0] - 4, A[1] + 16, `A (${a}°)`, 'var(--color-side-a)')}
        {svgLab(B[0] + 4, B[1] + 2, `B (${b}°)`, 'var(--color-side-b)', 'start')}
        {svgLab(C[0] + 6, C[1] + 22, `${g}°`, 'var(--color-ink)', 'start')}
      </svg>
    )
  }
  return prob(
    <>From the top of a cliff {h} m high, boat A is {right ? 'due east' : 'in one direction'} at an angle of depression of {a}°, and boat B is {right ? 'due south' : `in another direction, ${g}° from the first (measured at the base of the cliff)`} at an angle of depression of {b}°. How far apart are the boats?</>,
    steps,
    [
      { math: <>to A: <Frac n={h} d={`tan ${a}°`} /> ≈ {m1(dA)}, to B: <Frac n={h} d={`tan ${b}°`} /> ≈ {m1(dB)}</>, note: 'angle of depression = angle of elevation from the boat; the cliff is the opposite side' },
      { math: right ? <>AB = √({nm(dA, 1)}² + {nm(dB, 1)}²) ≈ {m1(ab)}</> : <>AB² = {nm(dA, 1)}² + {nm(dB, 1)}² − 2({nm(dA, 1)})({nm(dB, 1)}) cos {g}°, AB ≈ {m1(ab)}</>, note: right ? 'east and south are at 90°' : 'cosine law on the water' },
    ],
    () => (ab > 0 ? null : 'bad'),
    visual,
  )
}

function guyWires(rng: Rng): Problem {
  for (;;) {
    const h = rng.int(8, 20), a1 = rng.int(40, 65), a2 = rng.int(40, 65)
    const x1 = h / Math.tan(rad(a1)), x2 = h / Math.tan(rad(a2))
    const lo = Math.ceil(Math.abs(x1 - x2) + 1), hi = Math.floor(x1 + x2 - 1)
    if (hi <= lo) continue
    const d = rng.int(lo, hi)
    const cosC = (x1 * x1 + x2 * x2 - d * d) / (2 * x1 * x2), C = deg(Math.acos(cosC))
    if (C < 30 || C > 160) continue
    const steps: PStep[] = [
      { ask: 'Step 1: the distances from the base of the pole to A and to B (one decimal)', choices: choose(rng, { key: 'ok', content: `${m1(x1)} and ${m1(x2)}` }, [
        { key: 't', content: `${m1(h * Math.tan(rad(a1)))} and ${m1(h * Math.tan(rad(a2)))}`, hint: 'The pole is opposite the angle: ground distance = h ÷ tan.' },
        { key: 's', content: `${m1(h / Math.sin(rad(a1)))} and ${m1(h / Math.sin(rad(a2)))}`, hint: 'Those are the wire lengths. You want the distances along the ground.' },
        { key: 'c', content: `${m1(h * Math.cos(rad(a1)))} and ${m1(h * Math.cos(rad(a2)))}`, hint: 'Use tan: the pole is opposite, the ground is adjacent.' },
      ]), show: showLine(<><Frac n={h} d={`tan ${a1}°`} /> ≈ {m1(x1)}, <Frac n={h} d={`tan ${a2}°`} /> ≈ {m1(x2)}</>) },
      { ask: 'Step 2: the angle between the anchors at the base of the pole (one decimal)', choices: numChoices(rng, C, [[180 - C, 'Check the sign of cos: the cosine law gives the angle directly.'], [deg(Math.acos(Math.max(-1, Math.min(1, (h / Math.sin(rad(a1))) ** 2 / 2 + (h / Math.sin(rad(a2))) ** 2 / 2 - d * d / 2) / ((h / Math.sin(rad(a1))) * (h / Math.sin(rad(a2))))))), 'Use the ground distances, not the wire lengths (that’s the angle at the top).'], [a1 + a2, 'The angle at the base is on the ground: use the cosine law.']], d1) },
    ]
    const visual = () => {
      const P = [160, 150], T = [160, 30], A = [60, 175], B = [280, 165]
      return (
        <svg viewBox="0 0 320 200" className="w-full">
          <line x1={P[0]} y1={P[1]} x2={T[0]} y2={T[1]} stroke="var(--color-hi)" strokeWidth={3} />
          <line x1={T[0]} y1={T[1]} x2={A[0]} y2={A[1]} stroke="var(--color-side-a)" strokeWidth={2} />
          <line x1={T[0]} y1={T[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-b)" strokeWidth={2} />
          <line x1={P[0]} y1={P[1]} x2={A[0]} y2={A[1]} stroke="var(--color-side-a)" strokeDasharray="5 4" />
          <line x1={P[0]} y1={P[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-b)" strokeDasharray="5 4" />
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--color-side-c)" strokeWidth={2.5} />
          {svgLab(T[0] + 6, (T[1] + P[1]) / 2, `${h} m`, 'var(--color-hi)', 'start')}
          {svgLab(A[0] + 2, A[1] + 16, `A (${a1}°)`, 'var(--color-side-a)')}
          {svgLab(B[0] - 4, B[1] + 18, `B (${a2}°)`, 'var(--color-side-b)')}
          {svgLab((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 18, `${d} m`, 'var(--color-side-c)')}
        </svg>
      )
    }
    return prob(
      <>A vertical pole {h} m tall is held by two guy wires attached to its top and anchored on level ground at A and B. The wires make angles of {a1}° and {a2}° with the ground, and the anchors are {d} m apart. What is the angle between the anchors, measured at the base of the pole?</>,
      steps,
      [
        { math: <>ground distances <Frac n={h} d={`tan ${a1}°`} /> ≈ {m1(x1)} and <Frac n={h} d={`tan ${a2}°`} /> ≈ {m1(x2)}</>, note: 'two right triangles standing on the ground' },
        { math: <>cos C = <Frac n={`${nm(x1, 2)}² + ${nm(x2, 2)}² − ${d}²`} d={`2(${nm(x1, 2)})(${nm(x2, 2)})`} /> → C ≈ {d1(C)}</>, note: 'cosine law on the ground triangle' },
      ],
      undefined,
      visual,
    )
  }
}

function tower(rng: Rng): Problem {
  const c = rng.pick([60, 75, 85, 90, 100, 120, 150]), A = rng.int(40, 75), B = rng.int(40, 75), e = rng.int(20, 45)
  const fromB = rng.chance(0.5)
  const C = 180 - A - B
  const BC = (c * Math.sin(rad(A))) / Math.sin(rad(C)), AC = (c * Math.sin(rad(B))) / Math.sin(rad(C))
  const base = fromB ? BC : AC, H = base * Math.tan(rad(e))
  const P = fromB ? 'B' : 'A'
  const steps: PStep[] = [
    { ask: `Step 1: the distance from ${P} to the base of the tower (one decimal)`, choices: numChoices(rng, base, [[fromB ? AC : BC, `Use the side opposite angle ${fromB ? 'A' : 'B'}: that’s the side from ${P} to C.`], [(c * Math.sin(rad(fromB ? A : B))) / Math.sin(rad(A + B)), `Find the third angle first: ∠C = 180° − ${A}° − ${B}° = ${C}°.`], [c * Math.cos(rad(fromB ? B : A)), 'The ground triangle isn’t right-angled: use the sine law.']], m1), show: showLine(<>∠C = {C}°, {P}C = <Frac n={`${c} sin ${fromB ? A : B}°`} d={`sin ${C}°`} /> ≈ {m1(base)}</>) },
    { ask: 'Step 2: the height of the tower (one decimal)', choices: numChoices(rng, H, [[base * Math.sin(rad(e)), `${P}C is the adjacent side: height = ${P}C × tan.`], [base / Math.tan(rad(e)), 'height = adjacent × tan, not ÷ tan.'], [(fromB ? AC : BC) * Math.tan(rad(e)), `Use the distance from ${P}.`]], m1) },
  ]
  const visual = () => {
    const pa = [40, 170], pb = [260, 175], pc = [170, 120], top = [170, 30]
    return (
      <svg viewBox="0 0 320 200" className="w-full">
        <line x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke="var(--color-side-c)" strokeWidth={2.5} />
        <line x1={pa[0]} y1={pa[1]} x2={pc[0]} y2={pc[1]} stroke="var(--color-side-a)" strokeDasharray="5 4" strokeWidth={2} />
        <line x1={pb[0]} y1={pb[1]} x2={pc[0]} y2={pc[1]} stroke="var(--color-side-b)" strokeDasharray="5 4" strokeWidth={2} />
        <line x1={pc[0]} y1={pc[1]} x2={top[0]} y2={top[1]} stroke="var(--color-hi)" strokeWidth={4} />
        <line x1={(fromB ? pb : pa)[0]} y1={(fromB ? pb : pa)[1]} x2={top[0]} y2={top[1]} stroke="var(--color-muted)" />
        {svgLab(pa[0], pa[1] + 18, `A (${A}°)`, 'var(--color-side-a)')}
        {svgLab(pb[0], pb[1] + 18, `B (${B}°)`, 'var(--color-side-b)')}
        {svgLab(pc[0] + 8, pc[1] + 4, 'C', 'var(--color-ink)', 'start')}
        {svgLab((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + 18, `${c} m`, 'var(--color-side-c)')}
        {svgLab(top[0] + 8, top[1] + 30, 'h', 'var(--color-hi)', 'start')}
      </svg>
    )
  }
  return prob(
    <>Points A and B are {c} m apart on level ground, and C is the base of a tower. ∠CAB = {A}° and ∠CBA = {B}°. From {P}, the angle of elevation to the top of the tower is {e}°. How tall is the tower?</>,
    steps,
    [
      { math: <>∠ACB = 180° − {A}° − {B}° = {C}°</>, note: 'angles in the ground triangle' },
      { math: <>{P}C = <Frac n={`${c} sin ${fromB ? A : B}°`} d={`sin ${C}°`} /> ≈ {m1(base)}</>, note: 'sine law: the side opposite the angle at ' + (fromB ? 'A' : 'B') },
      { math: <>h = {nm(base, 2)} tan {e}° ≈ {m1(H)}</>, note: 'right triangle standing at C' },
    ],
    undefined,
    visual,
  )
}

function pyramid(rng: Rng): Problem {
  const s = rng.pick([20, 30, 40, 60, 100, 150, 180, 230]), H = Math.round(s * (0.5 + rng.int(0, 6) / 10))
  const half = s / 2, diag = s / Math.SQRT2
  const face = deg(Math.atan(H / half)), edge = Math.sqrt(diag * diag + H * H), edgeA = deg(Math.atan(H / diag))
  const steps: PStep[] = [
    { ask: 'Step 1: the angle each triangular face makes with the base (one decimal)', choices: numChoices(rng, face, [[deg(Math.atan(H / s)), `From the centre to the middle of a side is half of ${s}.`], [edgeA, 'That’s the angle of a sloping edge. A face uses the middle of a side.'], [90 - face, 'Measure the angle at the base, not at the top.']], d1), show: showLine(<>tan θ = <Frac n={H} d={half} />, θ ≈ {d1(face)}</>) },
    { ask: 'Step 2: the length of each sloping edge (one decimal)', choices: numChoices(rng, edge, [[Math.sqrt(half * half + H * H), 'That’s the slant height of a face (to the middle of a side). An edge goes to a corner.'], [Math.sqrt(s * s + H * H), 'From the centre to a corner is half the diagonal: s ÷ √2.'], [Math.sqrt(edge * edge + half * half), 'The edge runs from the top to a corner: half-diagonal and height.']], m1), show: showLine(<>half-diagonal = <Frac n={s} d="√2" /> ≈ {m1(diag)}, edge = √({nm(diag, 1)}² + {H}²) ≈ {m1(edge)}</>) },
    { ask: 'Step 3: the angle each sloping edge makes with the base (one decimal)', choices: numChoices(rng, edgeA, [[face, 'That’s the face angle. The edge uses the half-diagonal.'], [deg(Math.atan(H / s)), 'Use the half-diagonal s ÷ √2.'], [90 - edgeA, 'Measure the angle at the base.']], d1) },
  ]
  const visual = () => {
    const a = [40, 160], b = [220, 160], c2 = [280, 110], d2 = [100, 110], o = [160, 135], t = [160, 25], m = [130, 160]
    return (
      <svg viewBox="0 0 320 200" className="w-full">
        <polygon points={[a, b, c2, d2].map((p) => p.join(',')).join(' ')} fill="var(--color-side-a)" fillOpacity={0.08} stroke="var(--color-side-a)" strokeWidth={1.5} />
        {[a, b, c2].map((p, i) => <line key={i} x1={t[0]} y1={t[1]} x2={p[0]} y2={p[1]} stroke="var(--color-ink)" strokeWidth={1.5} />)}
        <line x1={t[0]} y1={t[1]} x2={d2[0]} y2={d2[1]} stroke="var(--color-muted)" strokeDasharray="4 3" />
        <line x1={t[0]} y1={t[1]} x2={o[0]} y2={o[1]} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="4 3" />
        <line x1={o[0]} y1={o[1]} x2={m[0]} y2={m[1]} stroke="var(--color-side-b)" strokeWidth={2} />
        <line x1={o[0]} y1={o[1]} x2={b[0]} y2={b[1]} stroke="var(--color-side-c)" strokeWidth={2} />
        {svgLab(t[0] + 6, 85, `${H} m`, 'var(--color-hi)', 'start')}
        {svgLab((a[0] + b[0]) / 2 - 20, a[1] + 18, `${s} m`, 'var(--color-side-a)')}
      </svg>
    )
  }
  return prob(
    <>A pyramid has a square base with sides of {s} m and a height of {H} m. Its top is directly above the centre of the base. Find a) the angle each triangular face makes with the base, b) the length of each sloping edge, and c) the angle each sloping edge makes with the base.</>,
    steps,
    [
      { math: <>centre to the middle of a side = <Frac n={s} d="2" /> = {nm(half)} m; tan θ = <Frac n={H} d={nm(half)} />, θ ≈ {d1(face)}</>, note: 'the face angle stands on the middle of a side' },
      { math: <>centre to a corner = <Frac n={s} d="√2" /> ≈ {m1(diag)}; edge = √({nm(diag, 1)}² + {H}²) ≈ {m1(edge)}</>, note: 'half the diagonal of the square, then Pythagoras' },
      { math: <>tan φ = <Frac n={H} d={nm(diag, 1)} />, φ ≈ {d1(edgeA)}</>, note: 'the edge angle stands on the corner' },
    ],
    undefined,
    visual,
  )
}

export const trigExtraKinds11: Kind[] = [
  { id: 'cliff3d', test: 'all', label: 'Two boats seen from a cliff', group: 'Triangles', make: cliff },
  { id: 'pole3d', test: 'all', label: 'A pole and two guy wires', group: 'Triangles', make: guyWires },
  { id: 'heli', test: [1], label: 'Traffic helicopter', group: 'Triangles', make: helicopter },
  { id: 'tower3d', test: 'all', label: 'A tower from a baseline', group: 'Triangles', make: tower },
  { id: 'pyramid3d', test: 'all', label: 'A square pyramid', group: 'Triangles', make: pyramid },
  { id: 'specper', label: 'Special triangle from its perimeter', group: 'Ratios', make: specialPerimeter },
  { id: 'castterm', test: 'all', label: 'Terminal arm and CAST', group: 'Ratios', make: castTerminal },
  { id: 'castneg', test: 'all', label: 'Related angle, quadrants, negative angle', group: 'Ratios', make: castNegative },
  { id: 'castangle', test: 'all', label: 'Exact values with CAST', group: 'Ratios', make: castAngle },
  { id: 'receq', test: 'all', label: 'Reciprocal equations: sec x = √2', group: 'Equations', printLast: true, methods: ['csc: flip to sin', 'sec: flip to cos', 'cot: flip to tan'], make: reciprocalEq },
  { id: 'shifteq', test: 'all', label: 'Shifted angle: sin(x + 45°)', group: 'Equations', printLast: true, make: shiftedEq },
]
