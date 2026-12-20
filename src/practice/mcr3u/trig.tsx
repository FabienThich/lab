/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, Sqrt } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, Fr, close, nm, numChoices, plus } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: (d: boolean) => ReactNode): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

/* =================== 1. Special angles (with reciprocal ratios) =================== */
type F6 = 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot'
/** exact value as top √r over bottom √s pieces: value = sg · (tn√tr) / (bn√br) */
type Ex = { sg: number; tn: number; tr: number; bn: number; br: number } | null
const VALS: Record<number, { s: Ex; c: Ex; t: Ex }> = {
  30: { s: { sg: 1, tn: 1, tr: 1, bn: 2, br: 1 }, c: { sg: 1, tn: 1, tr: 3, bn: 2, br: 1 }, t: { sg: 1, tn: 1, tr: 1, bn: 1, br: 3 } },
  45: { s: { sg: 1, tn: 1, tr: 1, bn: 1, br: 2 }, c: { sg: 1, tn: 1, tr: 1, bn: 1, br: 2 }, t: { sg: 1, tn: 1, tr: 1, bn: 1, br: 1 } },
  60: { s: { sg: 1, tn: 1, tr: 3, bn: 2, br: 1 }, c: { sg: 1, tn: 1, tr: 1, bn: 2, br: 1 }, t: { sg: 1, tn: 1, tr: 3, bn: 1, br: 1 } },
}
const exVal = (e: Ex) => (e ? (e.sg * e.tn * Math.sqrt(e.tr)) / (e.bn * Math.sqrt(e.br)) : NaN)
const flipEx = (e: Ex): Ex => (e ? { sg: e.sg, tn: e.bn, tr: e.br, bn: e.tn, br: e.tr } : null)
const negEx = (e: Ex): Ex => (e ? { ...e, sg: -e.sg } : null)
function ExR({ e }: { e: Ex }) {
  if (!e) return <>undefined</>
  const part = (n: number, r: number) => (r === 1 ? `${n}` : n === 1 ? `√${r}` : `${n}√${r}`)
  const top = part(e.tn, e.tr), bot = part(e.bn, e.br)
  return <>{e.sg < 0 && '−'}{bot === '1' ? top : <Frac n={top} d={bot} />}</>
}
function exactOf(fn: F6, angle: number): Ex {
  const ref = [0, 180, 360].includes(angle) ? 0 : angle % 90 === 0 ? 90 : angle < 90 ? angle : angle < 180 ? 180 - angle : angle < 270 ? angle - 180 : 360 - angle
  const sgn = Math.sign(Number(Math[fn === 'csc' ? 'sin' : fn === 'sec' ? 'cos' : fn === 'cot' ? 'tan' : fn](rad(angle)).toFixed(9)))
  if (ref === 0 || ref === 90) return null
  const v = VALS[ref]
  const base = fn === 'sin' || fn === 'csc' ? v.s : fn === 'cos' || fn === 'sec' ? v.c : v.t
  const e = fn === 'csc' || fn === 'sec' || fn === 'cot' ? flipEx(base) : base
  return e ? { ...e, sg: sgn || 1 } : null
}
function special(rng: Rng): Problem {
  const fn = rng.pick<F6>(['sin', 'cos', 'tan', 'sin', 'cos', 'tan', 'csc', 'sec', 'cot'])
  const ref = rng.pick([30, 45, 60])
  const q = rng.int(2, 4)
  const angle = q === 2 ? 180 - ref : q === 3 ? 180 + ref : 360 - ref
  const e = exactOf(fn, angle)!
  const positive = e.sg > 0
  const co: Record<F6, F6> = { sin: 'cos', cos: 'sin', tan: 'cot', csc: 'sec', sec: 'csc', cot: 'tan' }
  const sk = (r: number, pos: boolean) => `${r}:${pos}`
  const steps: PStep[] = [
    {
      ask: 'Step 1: related acute angle and sign',
      choices: choose(rng, { key: sk(ref, positive), content: `${ref}°, ${positive ? 'positive' : 'negative'}` }, [
        { key: sk(ref, !positive), content: `${ref}°, ${positive ? 'negative' : 'positive'}`, hint: `CAST: in quadrant ${['', 'I', 'II', 'III', 'IV'][q]}, only ${['', 'all', 'sin (and csc)', 'tan (and cot)', 'cos (and sec)'][q]} ${q === 1 ? 'are' : 'is'} positive.` },
        { key: sk(90 - ref, positive), content: `${90 - ref}°, ${positive ? 'positive' : 'negative'}`, hint: 'The related angle is measured to the x-axis, not the y-axis.' },
        { key: sk(angle - 90 * (q - 1), !positive), content: `${angle - 90 * (q - 1)}°, ${positive ? 'negative' : 'positive'}`, hint: 'Measure to the nearest part of the x-axis (180° or 360°).' },
        { key: sk(90 - ref, !positive), content: `${90 - ref}°, ${positive ? 'negative' : 'positive'}`, hint: 'Measure to the x-axis, and use CAST for the sign.' },
        { key: sk(angle, positive), content: `${angle}°, ${positive ? 'positive' : 'negative'}`, hint: 'The related angle is acute: between 0° and 90°.' },
      ]),
      show: showLine(`related angle ${ref}°, ${positive ? 'positive' : 'negative'}`),
    },
    {
      ask: 'Step 2: the exact value',
      choices: choose(rng, { key: `v:${exVal(e).toFixed(6)}`, content: <ExR e={e} /> }, [
        { key: `v:${(-exVal(e)).toFixed(6)}`, content: <ExR e={negEx(e)} />, hint: 'Check the sign with CAST.' },
        { key: `v:${exVal(exactOf(co[fn], angle)).toFixed(6)}`, content: <ExR e={exactOf(co[fn], angle)} />, hint: `That’s ${co[fn]} ${angle}°.` },
        { key: `v:${exVal(flipEx(e)).toFixed(6)}`, content: <ExR e={flipEx(e)} />, hint: 'csc = 1 over sin, sec = 1 over cos, cot = 1 over tan. Check which one you need.' },
        ...[30, 45, 60].filter((r) => r !== ref).map((r) => {
          const other = exactOf(fn, q === 2 ? 180 - r : q === 3 ? 180 + r : 360 - r)
          return { key: `v:${exVal(other).toFixed(6)}`, content: <ExR e={other} />, hint: `That’s the value for a related angle of ${r}°. Here it’s ${ref}°.` }
        }),
      ]),
    },
  ]
  const base = fn === 'csc' ? 'sin' : fn === 'sec' ? 'cos' : fn === 'cot' ? 'tan' : null
  return prob(
    <>Find the exact value of <Big>{fn} {angle}°</Big></>,
    steps,
    [
      { math: <>{angle}° is in quadrant {['', 'I', 'II', 'III', 'IV'][q]}; related angle {ref}°</>, note: q === 2 ? `180° − ${angle}°` : q === 3 ? `${angle}° − 180°` : `360° − ${angle}°` },
      { math: <>CAST: {fn} is {positive ? 'positive' : 'negative'} here</>, note: '' },
      ...(base ? [{ math: <>{fn} {angle}° = <Frac n="1" d={`${base} ${angle}°`} /></>, note: 'reciprocal ratio' }] : []),
      { math: <>{fn} {angle}° = <ExR e={e} /></>, note: `special triangle for ${ref}°` },
    ],
    () => (close(exVal(e), fn === 'sin' ? Math.sin(rad(angle)) : fn === 'cos' ? Math.cos(rad(angle)) : fn === 'tan' ? Math.tan(rad(angle)) : fn === 'csc' ? 1 / Math.sin(rad(angle)) : fn === 'sec' ? 1 / Math.cos(rad(angle)) : 1 / Math.tan(rad(angle))) ? null : 'exact value wrong'),
  )
}

/* =================== 2. Point on the terminal arm =================== */
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]] as const
function terminal(rng: Rng): Problem {
  const [p, q2, h] = rng.pick(TRIPLES)
  const [ax, ay] = rng.chance(0.5) ? [p, q2] : [q2, p]
  const Q = rng.int(2, 4)
  const x = ax * (Q === 2 || Q === 3 ? -1 : 1), y = ay * (Q >= 3 ? -1 : 1)
  const fn = rng.pick<F6>(['sin', 'cos', 'tan', 'csc', 'sec', 'cot'])
  const [n, d] = { sin: [y, h], cos: [x, h], tan: [y, x], csc: [h, y], sec: [h, x], cot: [x, y] }[fn]
  const theta = Math.round((deg(Math.atan2(y, x)) + 360) % 360)
  const refA = Math.round(deg(Math.atan(Math.abs(y / x))))
  const vk = (a: number, b: number) => `v:${(a / b).toFixed(6)}`
  const steps: PStep[] = [
    {
      ask: 'Step 1: r, the distance from the origin',
      choices: numChoices(rng, h, [[ax + ay, <>Use Pythagoras: r = <Sqrt>x² + y²</Sqrt>.</>], [Math.abs(x * x - y * y) ** 0.5, 'Add the squares: x² + y².'], [ax * ay, <>r = <Sqrt>x² + y²</Sqrt>.</>]], (v) => nm(v), () => h + rng.pick([-2, 1, 2])),
      show: showLine(`r = ${h}`),
    },
    {
      ask: <>Step 2: {fn} θ</>,
      choices: choose(rng, { key: vk(n, d), content: <Fr n={n} d={d} /> }, [
        { key: vk(-n, d), content: <Fr n={-n} d={d} />, hint: `Use the signs of x = ${nm(x)} and y = ${nm(y)}; r is always positive.` },
        { key: vk(d, n), content: <Fr n={d} d={n} />, hint: 'csc, sec and cot are the reciprocals of sin, cos and tan.' },
        { key: vk(fn === 'sin' || fn === 'csc' ? x : y, fn === 'tan' || fn === 'cot' ? (fn === 'tan' ? y : x) : h), content: <Fr n={fn === 'sin' || fn === 'csc' ? x : y} d={fn === 'tan' || fn === 'cot' ? (fn === 'tan' ? y : x) : h} />, hint: 'sin = y over r, cos = x over r, tan = y over x.' },
      ]),
      show: showLine(<>{fn} θ = <Fr n={n} d={d} /></>),
    },
    {
      ask: 'Step 3: θ to the nearest degree (0° ≤ θ ≤ 360°)',
      choices: numChoices(rng, theta, [[refA, 'That’s the related acute angle. Which quadrant is the point in?'], [Q === 2 ? 180 + refA : 180 - refA, 'Check the quadrant from the signs of x and y.'], [360 - theta, 'Measure counterclockwise from the positive x-axis.']], (v) => `${nm(v)}°`, () => theta + rng.pick([-90, 90])),
    },
  ]
  return prob(
    <>The point P({nm(x)}, {nm(y)}) is on the terminal arm of angle θ in standard position.</>,
    steps,
    [
      { math: <>r = <Sqrt>({nm(x)})² + ({nm(y)})²</Sqrt> = <Sqrt>{h * h}</Sqrt> = {h}</>, note: 'Pythagoras' },
      { math: <>{fn} θ = <Fr n={n} d={d} /></>, note: 'sin = y over r, cos = x over r, tan = y over x; csc, sec, cot flip them' },
      { math: <>related angle = tan⁻¹(<Frac n={ay} d={ax} />) ≈ {refA}°</>, note: `quadrant ${['', 'I', 'II', 'III', 'IV'][Q]}` },
      { math: <>θ ≈ {theta}°</>, note: Q === 2 ? `180° − ${refA}°` : Q === 3 ? `180° + ${refA}°` : `360° − ${refA}°` },
    ],
  )
}

/* =================== 3. Sine law and cosine law =================== */
function Tri({ A, B, a, b, c, show, done }: { A: number; B: number; a: number; b: number; c: number; show: Record<string, string>; done: boolean }) {
  // A at the left, B at the right, C above
  const Cx = b * Math.cos(rad(A)), Cy = b * Math.sin(rad(A))
  const minX = Math.min(0, Cx), maxX = Math.max(c, Cx)
  const s = Math.min(220 / (maxX - minX), 150 / Cy)
  const P = (x: number, y: number) => [30 + (x - minX) * s, 185 - y * s] as const
  const [ax, ay] = P(0, 0), [bx, by] = P(c, 0), [cx, cy] = P(Cx, Cy)
  void a; void B
  const lab = (x: number, y: number, t: string, col: string) => <text x={x} y={y} textAnchor="middle" fontSize={13} fontWeight={700} fill={col}>{t}</text>
  return (
    <svg viewBox="0 0 280 210">
      <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="var(--color-side-a)" fillOpacity={0.1} stroke="var(--color-ink)" strokeWidth={2} />
      {lab(ax - 10, ay + 14, 'A', 'var(--color-hi)')}
      {lab(bx + 10, by + 14, 'B', 'var(--color-hi)')}
      {lab(cx, cy - 8, 'C', 'var(--color-hi)')}
      {show.c && lab((ax + bx) / 2, ay + 18, show.c, 'var(--color-side-a)')}
      {show.b && lab((ax + cx) / 2 - 16, (ay + cy) / 2, show.b, 'var(--color-side-a)')}
      {show.a && lab((bx + cx) / 2 + 16, (by + cy) / 2, show.a, 'var(--color-side-a)')}
      {show.A && lab(ax + 26, ay - 8, show.A, 'var(--color-side-b)')}
      {show.B && lab(bx - 26, by - 8, show.B, 'var(--color-side-b)')}
      {show.C && lab(cx, cy + 22, show.C, 'var(--color-side-b)')}
      {done && show.ans && <text x={140} y={205} textAnchor="middle" fontSize={12} fill="var(--color-side-c)">{show.ans}</text>}
    </svg>
  )
}
function laws(rng: Rng): Problem {
  // a random triangle
  let A = 0, B = 0
  do {
    A = rng.int(30, 110)
    B = rng.int(25, 100)
  } while (A + B > 160 || 180 - A - B < 20)
  const C = 180 - A - B
  const k = rng.int(8, 30) / Math.sin(rad(A))
  const a = k * Math.sin(rad(A)), b = k * Math.sin(rad(B)), c = k * Math.sin(rad(C))
  const r1 = (v: number) => Math.round(v * 10) / 10
  const [A1, B1, C1, a1, b1, c1] = [A, B, C, r1(a), r1(b), r1(c)]
  const variant = rng.pick(['SAS', 'SSS', 'AAS', 'ASA'] as const)
  const D = (x: number) => `${x}°`
  if (variant === 'SAS') {
    // b, c and A: find a
    const ans = Math.sqrt(b1 * b1 + c1 * c1 - 2 * b1 * c1 * Math.cos(rad(A1)))
    const steps: PStep[] = [
      {
        ask: 'Step 1: which equation?',
        choices: choose(rng, { key: 'ok', content: <>a² = {b1}² + {c1}² − 2({b1})({c1}) cos {A1}°</> }, [
          { key: 'plus', content: <>a² = {b1}² + {c1}² + 2({b1})({c1}) cos {A1}°</>, hint: 'The cosine law subtracts 2bc cos A.' },
          { key: 'sine', content: <><Frac n="a" d={`sin ${A1}°`} /> = <Frac n={b1} d="sin B" /></>, hint: 'The sine law needs a side and its opposite angle. Two sides and the angle between them: cosine law.' },
          { key: 'pyth', content: <>a² = {b1}² + {c1}²</>, hint: `That’s only true for a right angle. A = ${A1}°.` },
        ]),
        show: showLine(<>a² = {b1}² + {c1}² − 2({b1})({c1}) cos {A1}°</>),
      },
      {
        ask: 'Step 2: a, to one decimal',
        choices: numChoices(rng, ans, [[Math.sqrt(b1 * b1 + c1 * c1 + 2 * b1 * c1 * Math.cos(rad(A1))), 'Subtract 2bc cos A.'], [ans * ans, 'Take the square root at the end.'], [Math.sqrt(b1 * b1 + c1 * c1 - 2 * b1 * c1) , `Multiply by cos ${A1}°, and do it before subtracting.`]], (v) => nm(v, 1)),
      },
    ]
    return prob(
      <>In △ABC, b = {b1}, c = {c1} and ∠A = {A1}°. Find a.</>,
      steps,
      [
        { math: <>two sides and the angle between them → cosine law</>, note: '' },
        { math: <>a² = {b1}² + {c1}² − 2({b1})({c1}) cos {A1}°</>, note: '' },
        { math: <>a² ≈ {nm(ans * ans, 2)}, a ≈ {nm(ans, 1)}</>, note: 'square root' },
      ],
      undefined,
      (done) => <Tri A={A} B={B} a={a} b={b} c={c} done={done} show={{ b: `${b1}`, c: `${c1}`, A: D(A1), a: 'a', ans: `a ≈ ${nm(ans, 1)}` }} />,
    )
  }
  if (variant === 'SSS') {
    const cosA = (b1 * b1 + c1 * c1 - a1 * a1) / (2 * b1 * c1)
    const ans = deg(Math.acos(cosA))
    const steps: PStep[] = [
      {
        ask: 'Step 1: which equation?',
        choices: choose(rng, { key: 'ok', content: <>cos A = <Frac n={`${b1}² + ${c1}² − ${a1}²`} d={`2(${b1})(${c1})`} /></> }, [
          { key: 'sw', content: <>cos A = <Frac n={`${a1}² + ${c1}² − ${b1}²`} d={`2(${a1})(${c1})`} /></>, hint: 'Angle A is opposite side a: the side being subtracted is a.' },
          { key: 'nod', content: <>cos A = <Frac n={`${b1}² + ${c1}² − ${a1}²`} d={`${b1} × ${c1}`} /></>, hint: 'The bottom is 2bc.' },
          { key: 'sine', content: <>sin A = <Frac n={a1} d={b1} /></>, hint: 'With three sides and no angles, use the cosine law.' },
        ]),
        show: showLine(<>cos A = <Frac n={`${b1}² + ${c1}² − ${a1}²`} d={`2(${b1})(${c1})`} /></>),
      },
      {
        ask: 'Step 2: ∠A to the nearest degree',
        choices: numChoices(rng, Math.round(ans), [[Math.round(deg(Math.acos((a1 * a1 + c1 * c1 - b1 * b1) / (2 * a1 * c1)))), 'That’s ∠B. A is opposite a.'], [Math.round(180 - ans), 'cos⁻¹ already gives the right angle between 0° and 180°.'], [Math.round(deg(Math.acos(Math.min(1, (b1 * b1 + c1 * c1 - a1 * a1) / (b1 * c1))))), 'Divide by 2bc.']], (v) => `${nm(v)}°`, () => Math.round(ans) + rng.pick([-6, -3, 4, 7])),
      },
    ]
    return prob(
      <>In △ABC, a = {a1}, b = {b1} and c = {c1}. Find ∠A.</>,
      steps,
      [
        { math: <>three sides → cosine law</>, note: '' },
        { math: <>cos A = <Frac n={`${b1}² + ${c1}² − ${a1}²`} d={`2(${b1})(${c1})`} /> ≈ {nm(cosA, 4)}</>, note: 'rearranged: a² = b² + c² − 2bc cos A' },
        { math: <>∠A ≈ {Math.round(ans)}°</>, note: 'cos⁻¹' },
      ],
      undefined,
      (done) => <Tri A={A} B={B} a={a} b={b} c={c} done={done} show={{ a: `${a1}`, b: `${b1}`, c: `${c1}`, A: '?', ans: `A ≈ ${Math.round(ans)}°` }} />,
    )
  }
  // AAS / ASA: know A, B and side a; find b  (ASA: know A, B, c; find a via C)
  const asa = variant === 'ASA'
  const known = asa ? c1 : a1
  const knownAngle = asa ? C1 : A1
  const ans = asa ? (c1 * Math.sin(rad(A1))) / Math.sin(rad(C1)) : (a1 * Math.sin(rad(B1))) / Math.sin(rad(A1))
  const wantSide = asa ? 'a' : 'b', wantAngle = asa ? A1 : B1
  const steps: PStep[] = [
    ...(asa
      ? [{
          ask: 'Step 1: ∠C',
          choices: numChoices(rng, C1, [[180 - A1, 'Subtract both angles from 180°.'], [90 - A1 + 90 - B1 - 90, 'The angles in a triangle add to 180°.'], [A1 + B1, 'The angles add to 180°: C = 180° − A − B.']], (v) => `${nm(v)}°`, () => C1 + rng.pick([-10, 10])),
          show: showLine(`∠C = ${C1}°`),
        } as PStep]
      : []),
    {
      ask: <>Step {asa ? 2 : 1}: which equation?</>,
      choices: choose(rng, { key: 'ok', content: <><Frac n={wantSide} d={`sin ${wantAngle}°`} /> = <Frac n={known} d={`sin ${knownAngle}°`} /></> }, [
        { key: 'flip', content: <><Frac n={wantSide} d={`sin ${knownAngle}°`} /> = <Frac n={known} d={`sin ${wantAngle}°`} /></>, hint: 'Each side goes with the angle opposite it.' },
        { key: 'cos', content: <>{wantSide}² = {known}² + {known}² − 2({known})({known}) cos {wantAngle}°</>, hint: 'You know two angles and a side: use the sine law.' },
        { key: 'mult', content: <>{wantSide} = {known} × sin {wantAngle}°</>, hint: 'Use the full ratio: side over sin of the opposite angle.' },
      ]),
      show: showLine(<><Frac n={wantSide} d={`sin ${wantAngle}°`} /> = <Frac n={known} d={`sin ${knownAngle}°`} /></>),
    },
    {
      ask: <>Step {asa ? 3 : 2}: {wantSide}, to one decimal</>,
      choices: numChoices(rng, ans, [[(known * Math.sin(rad(knownAngle))) / Math.sin(rad(wantAngle)), 'The sines are upside down: match each side with its opposite angle.'], [known * Math.sin(rad(wantAngle)), `Divide by sin ${knownAngle}°.`], [(known * wantAngle) / knownAngle, 'Use the sines of the angles, not the angles.']], (v) => nm(v, 1)),
    },
  ]
  return prob(
    asa ? <>In △ABC, ∠A = {A1}°, ∠B = {B1}° and c = {c1}. Find a.</> : <>In △ABC, ∠A = {A1}°, ∠B = {B1}° and a = {a1}. Find b.</>,
    steps,
    [
      ...(asa ? [{ math: <>∠C = 180° − {A1}° − {B1}° = {C1}°</>, note: 'angle sum' }] : []),
      { math: <><Frac n={wantSide} d={`sin ${wantAngle}°`} /> = <Frac n={known} d={`sin ${knownAngle}°`} /></>, note: 'a side and its opposite angle are known → sine law' },
      { math: <>{wantSide} = <Frac n={`${known} sin ${wantAngle}°`} d={`sin ${knownAngle}°`} /> ≈ {nm(ans, 1)}</>, note: '' },
    ],
    undefined,
    (done) => <Tri A={A} B={B} a={a} b={b} c={c} done={done} show={asa ? { A: D(A1), B: D(B1), c: `${c1}`, a: 'a', ans: `a ≈ ${nm(ans, 1)}` } : { A: D(A1), B: D(B1), a: `${a1}`, b: 'b', ans: `b ≈ ${nm(ans, 1)}` }} />,
  )
}

/* =================== 4. The ambiguous case =================== */
function ambiguous(rng: Rng): Problem {
  const A = rng.pick([25, 30, 35, 40, 50, 30, 120, 110])
  const b = rng.int(10, 24)
  const h = b * Math.sin(rad(A))
  let a: number, count: number
  if (A > 90) {
    a = rng.chance(0.5) ? b + rng.int(2, 8) : b - rng.int(1, 6)
    count = a > b ? 1 : 0
  } else {
    const pick = rng.pick(A === 30 && b % 2 === 0 ? [0, 1, 2, 3] : [0, 2, 3])
    if (pick === 0) { a = Math.max(1, Math.floor(h) - rng.int(0, 2)); if (a >= h) a = Math.floor(h - 0.5); count = 0 }
    else if (pick === 1) { a = b / 2; count = 1 }
    else if (pick === 2) { a = rng.int(Math.ceil(h + 0.5), b - 1); count = 2 }
    else { a = b + rng.int(0, 6); count = 1 }
    if (a <= 0 || (pick === 2 && a >= b)) { a = b + 2; count = 1 }
  }
  const B1 = count > 0 && a < b && A < 90 ? deg(Math.asin((b * Math.sin(rad(A))) / a)) : NaN
  const words = ['no triangle', 'one triangle', 'two triangles']
  const steps: PStep[] = [
    {
      ask: <>Step 1: the height h = b sin A</>,
      choices: numChoices(rng, h, [[b * Math.cos(rad(A)), 'The height uses sin A (opposite over hypotenuse).'], [a * Math.sin(rad(A)), 'The height is drawn from C, using side b.'], [b / Math.sin(rad(A)), 'h = b × sin A.']], (v) => nm(v, 1)),
      show: showLine(`h ≈ ${nm(h, 1)}`),
    },
    {
      ask: 'Step 2: how many triangles?',
      choices: choose(rng, { key: `${count}`, content: words[count] }, [0, 1, 2].filter((v) => v !== count).map((v) => ({
        key: `${v}`,
        content: words[v],
        hint: A > 90 ? 'With an obtuse angle, a must be longer than b, or there is no triangle.' : 'Compare a with h and b: a < h → none; a = h → one (right angle); h < a < b → two; a ≥ b → one.',
      }))),
    },
  ]
  if (count === 2) {
    steps.push({
      ask: 'Step 3: the possible values of ∠B (nearest degree)',
      choices: choose(rng, { key: 'ok', content: `${Math.round(B1)}° or ${180 - Math.round(B1)}°` }, [
        { key: 'one', content: `${Math.round(B1)}° only`, hint: 'sin is positive in quadrant II too: 180° − B also works.' },
        { key: 'sum', content: `${Math.round(B1)}° or ${180 - Math.round(B1) - A}°`, hint: 'The second angle is 180° − B, not 180° − B − A.' },
        { key: 'cos', content: `${Math.round(deg(Math.acos(Math.min(1, (b * Math.sin(rad(A))) / a))))}° or ${180 - Math.round(deg(Math.acos(Math.min(1, (b * Math.sin(rad(A))) / a))))}°`, hint: 'Use the sine law, so sin⁻¹.' },
      ]),
    })
  }
  return prob(
    <>In △ABC, ∠A = {A}°, a = {nm(a, 1)} and b = {b}. How many triangles are possible?</>,
    steps,
    [
      { math: <>h = {b} sin {A}° ≈ {nm(h, 1)}</>, note: 'the shortest distance from C to the other side' },
      {
        math: A > 90 ? <>∠A is obtuse: a {a > b ? '>' : '≤'} b</> : <>a = {nm(a, 1)}: {count === 0 ? `a < h` : count === 2 ? `h < a < b` : a >= b ? 'a ≥ b' : 'a = h'}</>,
        note: words[count],
      },
      ...(count === 2 ? [{ math: <>sin B = <Frac n={`${b} sin ${A}°`} d={nm(a, 1)} /> → B ≈ {Math.round(B1)}° or {180 - Math.round(B1)}°</>, note: 'sine law, then the quadrant II angle too' }] : []),
    ],
    () => {
      // count by trying both angles B
      const s = (b * Math.sin(rad(A))) / a
      if (s > 1 + 1e-9) return count === 0 ? null : 'expected no triangle'
      const Bs = [deg(Math.asin(Math.min(1, s)))]
      if (Math.abs(s - 1) > 1e-9) Bs.push(180 - Bs[0])
      const ok = Bs.filter((x) => A + x < 180 - 1e-9).length
      return ok === count ? null : `count ${count}, real ${ok}`
    },
  )
}

/* =================== 5. Sinusoid properties =================== */
const kR = (k: number) => (k === 0.5 ? <Frac n="1" d="2" /> : k === 1 ? '' : nm(k))
const inner = (k: number, d: number) => (d === 0 ? <>{kR(k)}x</> : <>{k === 1 ? '' : kR(k)}(x {d > 0 ? '−' : '+'} {Math.abs(d)}°)</>)
const SinEq = ({ a, fn, k, d, c }: { a: number; fn: string; k: number; d: number; c: number }) => (
  <>y = {a === 1 ? '' : a === -1 ? '−' : nm(a)}{fn} {k === 1 && d !== 0 ? <>{inner(k, d)}</> : d === 0 ? inner(k, d) : <>[{inner(k, d)}]</>}{plus(c)}</>
)
function sinProps(rng: Rng): Problem {
  const a = rng.pick([2, 3, 4, 5, -2, -3]), k = rng.pick([1, 2, 3, 4, 0.5]), d = rng.pick([-60, -45, -30, 15, 30, 45, 60, 90]), c = rng.int(-4, 6)
  const fn = rng.pick(['sin', 'cos'])
  const P = 360 / k, amp = Math.abs(a)
  const steps: PStep[] = [
    {
      ask: 'Step 1: amplitude and period',
      choices: choose(rng, { key: `${amp}:${P}`, content: `amplitude ${amp}, period ${P}°` }, [
        { key: `${amp}:${360 * k}`, content: `amplitude ${amp}, period ${360 * k}°`, hint: 'period = 360° ÷ k.' },
        { key: `${a}:${P}`, content: `amplitude ${nm(a)}, period ${P}°`, hint: 'Amplitude is a distance: always positive.' },
        { key: `${amp}:${P}:c`, content: `amplitude ${amp + Math.abs(c)}, period ${P}°`, hint: 'The vertical shift doesn’t change the amplitude.' },
        { key: `${2 * amp}:${P}`, content: `amplitude ${2 * amp}, period ${P}°`, hint: 'Amplitude is half the distance from max to min: it’s |a|.' },
        { key: `${amp}:${P / 2}`, content: `amplitude ${amp}, period ${nm(P / 2)}°`, hint: 'period = 360° ÷ k.' },
      ]),
      show: showLine(`amplitude ${amp}, period ${P}°`),
    },
    {
      ask: 'Step 2: maximum and minimum values',
      choices: choose(rng, { key: 'ok', content: `max ${nm(c + amp)}, min ${nm(c - amp)}` }, [
        { key: 'a', content: `max ${amp}, min ${nm(-amp)}`, hint: `Move the axis first: it is y = ${nm(c)}.` },
        { key: 'b', content: `max ${nm(c + 2 * amp)}, min ${nm(c)}`, hint: 'The axis is in the middle: go up and down by the amplitude.' },
        { key: 'c', content: `max ${nm(amp - c)}, min ${nm(-amp - c)}`, hint: `The axis is y = ${nm(c)}.` },
        { key: 'd', content: `max ${nm(c + amp)}, min ${nm(-(c + amp))}`, hint: 'Go down from the axis by the amplitude to get the minimum.' },
        { key: 'e', content: `max ${nm(c + amp)}, min ${nm(c)}`, hint: 'The axis is halfway between max and min.' },
      ]),
      show: showLine(`max ${nm(c + amp)}, min ${nm(c - amp)}`),
    },
    {
      ask: 'Step 3: the phase shift',
      choices: choose(rng, { key: 'ok', content: `${Math.abs(d)}° ${d > 0 ? 'right' : 'left'}` }, [
        { key: 'dir', content: `${Math.abs(d)}° ${d > 0 ? 'left' : 'right'}`, hint: `x ${d > 0 ? '−' : '+'} ${Math.abs(d)}° moves the graph ${d > 0 ? 'right' : 'left'}.` },
        { key: 'kd', content: `${Math.abs(d * k)}° ${d > 0 ? 'right' : 'left'}`, hint: 'Factor out k first: the shift is the number inside the bracket.' },
        { key: 'kd2', content: `${nm(Math.abs(d / k))}° ${d > 0 ? 'right' : 'left'}`, hint: 'The bracket is already factored: read the shift from (x − d).' },
        ...(c !== 0 ? [{ key: 'c', content: `${Math.abs(c)}° ${c > 0 ? 'right' : 'left'}`, hint: 'c is the vertical shift. The phase shift is the d inside the bracket.' }] : []),
        { key: 'none', content: 'no phase shift', hint: 'There is a number subtracted from x inside the bracket.' },
      ]),
    },
  ]
  return prob(
    <>For <Big><SinEq a={a} fn={fn} k={k} d={d} c={c} /></Big></>,
    steps,
    [
      { math: <>a = {nm(a)}, k = {kR(k) || 1}, d = {nm(d)}°, c = {nm(c)}</>, note: 'y = a sin[k(x − d)] + c' },
      { math: <>amplitude |a| = {amp}, period = <Frac n="360°" d={kR(k) || 1} /> = {P}°</>, note: '' },
      { math: <>max = {nm(c)} + {amp} = {nm(c + amp)}, min = {nm(c)} − {amp} = {nm(c - amp)}</>, note: `axis y = ${nm(c)}` },
      { math: <>phase shift {Math.abs(d)}° {d > 0 ? 'right' : 'left'}</>, note: '' },
    ],
  )
}

/* =================== 6. One graph, four equations (least phase shift) =================== */
function fourWays(rng: Rng): Problem {
  const P = rng.pick([360, 180, 120, 720])
  const k = 360 / P
  const amp = rng.int(2, 5), c = rng.int(-2, 5)
  let j: number
  do j = rng.int(-5, 6); while (j % 3 === 0)
  const xmax = (j * P) / 12
  const red = (d: number) => {
    let r = ((d % P) + P) % P
    if (r > P / 2) r -= P
    return r
  }
  const forms = [
    { fn: 'sin', a: amp, d: red(xmax - P / 4), why: 'sin starts on the axis going up: a quarter period before the max' },
    { fn: 'sin', a: -amp, d: red(xmax + P / 4), why: '−sin starts on the axis going down: a quarter period after the max' },
    { fn: 'cos', a: amp, d: red(xmax), why: 'cos starts at a maximum' },
    { fn: 'cos', a: -amp, d: red(xmax + P / 2), why: '−cos starts at a minimum: half a period from the max' },
  ]
  const steps: PStep[] = forms.map((f) => {
    const wrong: [number, string][] = [
      [f.d + (f.d > 0 ? -P : P), 'That works too, but it isn’t the least phase shift: you can move a full period closer to 0.'],
      [-f.d, 'Check the direction: x − d means a shift to the right.'],
      [red(f.d + P / 2), f.fn === 'cos' ? 'Check where the curve starts: cos starts at a max, −cos at a min.' : 'Check whether the curve is going up or down at its start.'],
    ]
    return {
      ask: <>{f.a < 0 ? '−' : ''}{f.fn}: y = {f.a < 0 ? '−' : ''}{amp} {f.fn}[…] + {c}</>,
      choices: choose(rng, { key: `d${f.d}`, content: <SinEq a={f.a} fn={f.fn} k={k} d={f.d} c={c} /> }, wrong.filter(([w]) => w !== f.d).map(([w, h]) => ({ key: `d${w}`, content: <SinEq a={f.a} fn={f.fn} k={k} d={w} c={c} />, hint: h }))),
      show: showLine(<SinEq a={f.a} fn={f.fn} k={k} d={f.d} c={c} />),
    }
  })
  const f = (x: number) => amp * Math.cos(rad(k * (x - xmax))) + c
  const visual = () => {
    const x0 = Math.min(-P / 2, xmax - P), x1 = x0 + 2 * P
    const X = (x: number) => 15 + ((x - x0) / (x1 - x0)) * 250
    const top = c + amp + 1, bot = c - amp - 1
    const Y = (y: number) => 15 + ((top - y) / (top - bot)) * 200
    const pts: string[] = []
    for (let i = 0; i <= 200; i++) {
      const x = x0 + ((x1 - x0) * i) / 200
      pts.push(`${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`)
    }
    const ticks: number[] = []
    for (let t = Math.ceil(x0 / (P / 4)) * (P / 4); t <= x1; t += P / 4) ticks.push(t)
    return (
      <svg viewBox="0 0 280 250">
        {ticks.map((t) => <line key={t} x1={X(t)} x2={X(t)} y1={10} y2={220} stroke="var(--color-line)" strokeWidth={0.6} />)}
        <line x1={10} x2={270} y1={Y(c)} y2={Y(c)} stroke="var(--color-hi)" strokeDasharray="5 4" />
        {bot < 0 && top > 0 && <line x1={10} x2={270} y1={Y(0)} y2={Y(0)} stroke="var(--color-muted)" />}
        {x0 < 0 && x1 > 0 && <line x1={X(0)} x2={X(0)} y1={10} y2={220} stroke="var(--color-muted)" />}
        <polyline points={pts.join(' ')} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />
        <circle cx={X(xmax)} cy={Y(c + amp)} r={5} fill="var(--color-side-b)" />
        <text x={X(xmax)} y={Y(c + amp) - 8} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-side-b)">({nm(xmax)}°, {c + amp})</text>
        <circle cx={X(xmax + P / 2)} cy={Y(c - amp)} r={5} fill="var(--color-side-a)" />
        <text x={X(xmax + P / 2)} y={Y(c - amp) + 17} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-side-a)">({nm(xmax + P / 2)}°, {nm(c - amp)})</text>
        {ticks.filter((_, i) => i % 2 === 0).map((t) => <text key={t} x={X(t)} y={238} textAnchor="middle" fontSize={10} fill="var(--color-muted)">{nm(t)}°</text>)}
      </svg>
    )
  }
  return prob(
    <>The graph has a maximum at ({nm(xmax)}°, {c + amp}) and the next minimum at ({nm(xmax + P / 2)}°, {nm(c - amp)}). Write its equation four ways, each with the <strong>least phase shift</strong>.</>,
    steps,
    [
      { math: <>amplitude = <Frac n={`${c + amp} − (${nm(c - amp)})`} d="2" /> = {amp}, axis y = {c}</>, note: 'half the distance from max to min; the axis is halfway' },
      { math: <>period = 2 × ({nm(xmax + P / 2)}° − ({nm(xmax)}°)) = {P}°, k = <Frac n="360°" d={`${P}°`} /> = {kR(k) || 1}</>, note: 'max to min is half a period' },
      ...forms.map((fm) => ({ math: <SinEq a={fm.a} fn={fm.fn} k={k} d={fm.d} c={c} />, note: `${fm.why}; then shift by whole periods to get as close to 0 as possible` })),
    ],
    () => {
      for (const fm of forms) {
        const g = (x: number) => fm.a * (fm.fn === 'sin' ? Math.sin : Math.cos)(rad(k * (x - fm.d))) + c
        for (const x of [0, 17, 45, 100, 233]) if (!close(g(x), f(x))) return `${fm.fn} form doesn't match the graph`
        if (Math.abs(fm.d) >= P / 2) return 'not the least phase shift'
      }
      return null
    },
    visual,
  )
}

/* =================== 7. Ferris wheel =================== */
function ferris(rng: Rng): Problem {
  const D = rng.pick([20, 30, 40, 50, 60, 80]), p = rng.pick([1, 2, 3, 5]), T = rng.pick([40, 60, 80, 90, 120])
  const amp = D / 2, axis = D / 2 + p, k = 360 / T
  const t0 = rng.int(5, T - 5)
  const h = -amp * Math.cos(rad(k * t0)) + axis
  const kRr = Number.isInteger(k) ? nm(k) : <Frac n="360" d={T} />
  const eq = (a: string, kk: ReactNode, fn: string, cc: number) => <>ℎ(t) = {a}{fn}({kk}t) + {cc}</>
  const steps: PStep[] = [
    {
      ask: 'Step 1: amplitude and axis',
      choices: choose(rng, { key: 'ok', content: `amplitude ${amp} m, axis h = ${axis} m` }, [
        { key: 'a', content: `amplitude ${D} m, axis h = ${axis} m`, hint: 'The amplitude is the radius: half the diameter.' },
        { key: 'b', content: `amplitude ${amp} m, axis h = ${amp} m`, hint: `The wheel sits ${p} m above the ground: add it to the radius.` },
        { key: 'c', content: `amplitude ${amp} m, axis h = ${D + p} m`, hint: 'The axis is the height of the centre.' },
      ]),
      show: showLine(`amplitude ${amp}, axis ${axis}`),
    },
    {
      ask: 'Step 2: the equation (the rider boards at the bottom at t = 0)',
      choices: choose(rng, { key: 'ok', content: eq('−' + amp + ' ', kRr, 'cos', axis) }, [
        { key: 'cos', content: eq(amp + ' ', kRr, 'cos', axis), hint: 'cos starts at the top. Boarding at the bottom: −cos.' },
        { key: 'sin', content: eq(amp + ' ', kRr, 'sin', axis), hint: 'sin starts at the middle. The rider starts at the bottom.' },
        { key: 'k', content: eq('−' + amp + ' ', T, 'cos', axis), hint: `k = 360 ÷ period = 360 ÷ ${T}.` },
      ]),
      show: showLine(eq('−' + amp + ' ', kRr, 'cos', axis)),
    },
    {
      ask: <>Step 3: height after {t0} s (one decimal)</>,
      choices: numChoices(rng, h, [[amp * Math.cos(rad(k * t0)) + axis, 'Use the −cos equation.'], [-amp * Math.cos(k * t0) + axis, 'Your calculator must be in degrees.'], [-amp * Math.cos(rad(T * t0)) + axis, `k = ${nm(k, 2)}, not ${T}.`]], (v) => `${nm(v, 1)} m`),
    },
  ]
  return prob(
    <>A Ferris wheel {D} m across has its lowest point {p} m above the ground and turns once every {T} s. A rider boards at the bottom at t = 0. Model their height ℎ(t).</>,
    steps,
    [
      { math: <>amplitude = <Frac n={D} d="2" /> = {amp}, axis = {amp} + {p} = {axis}</>, note: 'radius, and the height of the centre' },
      { math: <>k = <Frac n="360°" d={T} /> = {nm(k, 2)}</>, note: 'one turn = one period' },
      { math: eq('−' + amp + ' ', kRr, 'cos', axis), note: 'starts at the bottom (a minimum): −cos with no phase shift' },
      { math: <>ℎ({t0}) = −{amp} cos({nm(k * t0, 2)}°) + {axis} ≈ {nm(h, 1)} m</>, note: 'calculator in degrees' },
    ],
    () => (close(-amp * Math.cos(0) + axis, p) ? null : 'boarding height wrong'),
  )
}

export const trigKinds11: Kind[] = [
  { id: 'special', label: 'Special angles & reciprocal ratios', group: 'Ratios', make: special },
  { id: 'terminal', test: 'all', label: 'Point on the terminal arm', group: 'Ratios', make: terminal },
  { id: 'laws', label: 'Sine law & cosine law', group: 'Triangles', make: laws },
  { id: 'ambig', test: [1], label: 'Ambiguous case', group: 'Triangles', make: ambiguous },
  { id: 'sinprops', test: 'all', label: 'Sinusoid properties', group: 'Sinusoidal functions', make: sinProps },
  { id: 'fourways', test: 'all', label: 'Four equations, least phase shift', group: 'Sinusoidal functions', make: fourWays },
  { id: 'ferris', test: [1], label: 'Ferris wheel model', group: 'Sinusoidal functions', make: ferris },
]
