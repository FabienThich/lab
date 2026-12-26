/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices, Quad } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 10 (MPM2D): quadratics. Proved on algebra-tiles (expanding / factoring), completing-square, and the quadratic
   formula derivation there. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
type Tri = [number, number, number]
const key = (t: Tri) => t.join(',')
const triChoices = (rng: Rng, right: Tri, wrong: [Tri, string][]): Choice[] =>
  choose(rng, { key: key(right), content: <Quad a={right[0]} b={right[1]} c={right[2]} /> }, wrong.map(([t, hint]) => ({ key: key(t), content: <Quad a={t[0]} b={t[1]} c={t[2]} />, hint })))
/** (px + q) written nicely: (x + 3), (2x − 5), x */
const bin = (p: number, q: number) => {
  const px = p === 1 ? 'x' : p === -1 ? '−x' : `${nm(p)}x`
  return q === 0 ? px : `(${px} ${q > 0 ? '+' : '−'} ${Math.abs(q)})`
}
const nz = (rng: Rng, lo: number, hi: number) => {
  let v = 0
  while (v === 0) v = rng.int(lo, hi)
  return v
}

/* =================== Expanding =================== */
function expand2(rng: Rng): Problem {
  const mode = rng.pick(['bin', 'bin', 'sq', 'dos'] as const)
  const p = mode === 'bin' ? rng.pick([1, 1, 2, 3]) : rng.pick([1, 2, 3])
  const q = nz(rng, -7, 7)
  const r = mode === 'bin' ? rng.pick([1, 1, 2, -1]) : p
  const s = mode === 'bin' ? nz(rng, -7, 7) : mode === 'sq' ? q : -q
  const right: Tri = [p * r, p * s + q * r, q * s]
  const shown = mode === 'sq' ? `${bin(p, q)}²` : `${bin(p, q)}${bin(r, s)}`
  const steps: PStep[] = [{
    ask: 'Expanded:',
    choices: triChoices(rng, right, [
      [[p * r, 0, q * s], 'You need all four products: the two middle ones make the x-term.'],
      [[p * r, p * s - q * r || p * s + q * r + 1, q * s], 'Check the signs of the two middle products.'],
      [[p * r, p * s + q * r, -q * s], 'Check the sign of the last term: (first constant) × (second constant).'],
      ...(mode === 'sq' ? [[[p * p, 0, q * q], 'A square of a binomial has a middle term: (a + b)² = a² + 2ab + b².'] as [Tri, string]] : []),
    ]),
  }]
  return prob(<>Expand and simplify:<Big>{shown}</Big></>, steps, [
    { math: <>{shown} = {p * r === 1 ? '' : p * r === -1 ? '−' : nm(p * r)}x² {p * s < 0 ? '−' : '+'} {Math.abs(p * s) === 1 ? '' : Math.abs(p * s)}x {q * r < 0 ? '−' : '+'} {Math.abs(q * r) === 1 ? '' : Math.abs(q * r)}x {q * s < 0 ? '−' : '+'} {Math.abs(q * s)}</>, note: 'multiply each term in the first bracket by each term in the second (FOIL)' },
    { math: <><Quad a={right[0]} b={right[1]} c={right[2]} /></>, note: 'collect the two x-terms' },
  ])
}

/* =================== Factoring =================== */
function factor2(rng: Rng): Problem {
  const mode = rng.pick(['simple', 'simple', 'complex', 'dos', 'common'] as const)
  let shown: ReactNode, right: string, wrong: [string, string][], note: string
  if (mode === 'simple') {
    const m = nz(rng, -8, 8)
    let n = nz(rng, -8, 8)
    while (n === -m) n = nz(rng, -8, 8)
    const b = m + n, c = m * n
    shown = <Quad a={1} b={b} c={c} />
    right = `${bin(1, m)}${bin(1, n)}`
    wrong = [[`${bin(1, -m)}${bin(1, -n)}`, `Check the signs: you need two numbers that ADD to ${nm(b)} and multiply to ${nm(c)}.`], [`${bin(1, m)}${bin(1, -n)}`, 'Expand to check: the middle term must match.'], [`${bin(1, b)}${bin(1, 1)}`, `Look for two numbers whose product is ${nm(c)}, not just their sum.`]]
    note = `two numbers that multiply to ${nm(c)} and add to ${nm(b)}: ${nm(m)} and ${nm(n)}`
  } else if (mode === 'complex') {
    const p = rng.pick([2, 3, 5]), r = 1
    // no common factor inside (px + q), or the answer would not be fully factored
    let q = nz(rng, -6, 6)
    while (gcd(p, q) > 1) q = nz(rng, -6, 6)
    let s = nz(rng, -6, 6)
    while (p * s + q * r === 0) s = nz(rng, -6, 6)
    shown = <Quad a={p * r} b={p * s + q * r} c={q * s} />
    right = `${bin(p, q)}${bin(r, s)}`
    wrong = [[`${bin(p, s)}${bin(r, q)}`, 'Expand to check: the middle term comes out wrong.'], [`${bin(p, -q)}${bin(r, -s)}`, 'Check the signs.'], [`${bin(1, q)}${bin(p, -s)}`, 'Expand your answer: it must give back the whole trinomial.']]
    note = `ac = ${nm(p * r * q * s)}: split the middle term with two numbers that multiply to ac and add to b, then group`
  } else if (mode === 'dos') {
    const p = rng.pick([1, 1, 2, 3, 4, 5])
    let q = rng.int(1, 9)
    while (gcd(p, q) > 1) q = rng.int(1, 9) // 4x² − 16 has a common factor first
    shown = <>{p * p === 1 ? '' : p * p}x² − {q * q}</>
    right = `${bin(p, q)}${bin(p, -q)}`
    wrong = [[`${bin(p, -q)}²`, `That expands to a trinomial with a middle term.`], [`${bin(p, q)}²`, 'A difference of squares factors into a sum times a difference.'], [`${bin(p * p, q)}${bin(1, -q)}`, `Take the square root of each term: √(${p * p}x²) = ${p === 1 ? '' : p}x.`]]
    note = 'difference of squares: a² − b² = (a + b)(a − b)'
  } else {
    const g = rng.pick([2, 3, 4, 5]), m = nz(rng, -6, 6)
    let nn = nz(rng, -6, 6)
    while (nn === -m) nn = nz(rng, -6, 6)
    shown = <Quad a={g} b={g * (m + nn)} c={g * m * nn} />
    right = `${g}${bin(1, m)}${bin(1, nn)}`
    wrong = [[`${bin(1, m)}${bin(1, nn)}`, `First take out the common factor ${g}.`], [`${g}${bin(1, -m)}${bin(1, -nn)}`, 'Check the signs.'], [`${bin(g, m)}${bin(1, nn)}`, `The common factor ${g} multiplies the whole expression.`]]
    note = `common factor ${g} first, then factor the simple trinomial`
  }
  const steps: PStep[] = [{ ask: 'Fully factored:', choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, h]) => ({ key: w, content: w, hint: h }))) }]
  return prob(<>Factor fully:<Big>{shown}</Big></>, steps, [{ math: <>{right}</>, note }, { math: <>check: expand {right}</>, note: 'it should give back the original expression' }],
    () => ([...right.matchAll(/\((−?\d*)x [+−] (\d+)\)/g)].every((m) => gcd(Number(m[1].replace('−', '') || 1), Number(m[2])) === 1) ? null : 'not fully factored'))
}

/* =================== Vertex form =================== */
function vform2(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const a = rng.pick([1, 2, -1, -2, 3, -3, 0.5]), h = nz(rng, -6, 6), k = rng.int(-9, 9)
    const v = `(${nm(h)}, ${nm(k)})`
    const hx = h === 0 ? 'x²' : `(x ${h > 0 ? '−' : '+'} ${Math.abs(h)})²`
    const steps: PStep[] = [
      { ask: 'Step 1: the vertex', choices: choose(rng, { key: 'ok', content: v }, [{ key: 'sign', content: `(${nm(-h)}, ${nm(k)})`, hint: 'In y = a(x − h)² + k, the vertex is (h, k): the sign inside the bracket flips.' }, { key: 'swap', content: `(${nm(k)}, ${nm(h)})`, hint: 'The x-coordinate comes from inside the bracket.' }, { key: 'both', content: `(${nm(-h)}, ${nm(-k)})`, hint: 'Only the h inside the bracket flips sign; k stays.' }]), show: showLine(`vertex: ${v}`) },
      { ask: 'Step 2: it has a', choices: choose(rng, { key: 'ok', content: `${a > 0 ? 'minimum' : 'maximum'} value of ${nm(k)}` }, [{ key: 'flip', content: `${a > 0 ? 'maximum' : 'minimum'} value of ${nm(k)}`, hint: a > 0 ? 'a > 0 opens up, so the vertex is the lowest point.' : 'a < 0 opens down, so the vertex is the highest point.' }, { key: 'h', content: `${a > 0 ? 'minimum' : 'maximum'} value of ${nm(h)}`, hint: 'The max/min value is the y-coordinate of the vertex.' }, { key: 'a', content: `${a > 0 ? 'minimum' : 'maximum'} value of ${nm(a)}`, hint: 'a tells the direction and stretch, not the value.' }, { key: 'nk', content: `${a > 0 ? 'maximum' : 'minimum'} value of ${nm(-k)}`, hint: 'The value is k itself, and a > 0 gives a minimum.' }]) },
    ]
    return prob(<>For the parabola<Big>y = {a === 1 ? '' : a === -1 ? '−' : nm(a)}{hx}{k ? ` ${k > 0 ? '+' : '−'} ${Math.abs(k)}` : ''}</Big>find the vertex and its maximum or minimum value.</>, steps, [
      { math: <>vertex ({nm(h)}, {nm(k)}), axis of symmetry x = {nm(h)}</>, note: 'y = a(x − h)² + k' },
      { math: <>a = {nm(a)} {a > 0 ? '> 0: opens up, minimum' : '< 0: opens down, maximum'} value {nm(k)}</>, note: '' },
    ])
  }
  // completing the square: x² + bx + c with even b
  const h = nz(rng, -6, 6), k = rng.int(-12, 12)
  const b = -2 * h, c = h * h + k
  const steps: PStep[] = [
    { ask: 'Step 1: complete the square', choices: choose(rng, { key: 'ok', content: `y = (x ${h > 0 ? '−' : '+'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}` }, [
      { key: 'k', content: `y = (x ${h > 0 ? '−' : '+'} ${Math.abs(h)})² ${c + h * h < 0 ? '−' : '+'} ${Math.abs(c + h * h)}`, hint: `Adding (${nm(b)} ÷ 2)² = ${h * h} means you must also SUBTRACT ${h * h} to keep it balanced.` },
      { key: 'b', content: `y = (x ${b < 0 ? '−' : '+'} ${Math.abs(b)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}`, hint: 'Half the x-coefficient goes in the bracket.' },
      { key: 's', content: `y = (x ${h > 0 ? '+' : '−'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}`, hint: 'Check the sign in the bracket: expand it to see the x-term.' },
    ]), show: showLine(`y = (x ${h > 0 ? '−' : '+'} ${Math.abs(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}`) },
    { ask: 'Step 2: the vertex', choices: choose(rng, { key: 'ok', content: `(${nm(h)}, ${nm(k)})` }, [{ key: 'sign', content: `(${nm(-h)}, ${nm(k)})`, hint: 'The sign inside the bracket flips.' }, { key: 'c', content: `(${nm(h)}, ${nm(c)})`, hint: `${nm(c)} is the y-intercept, not the vertex.` }, { key: 'b', content: `(${nm(b)}, ${nm(k)})`, hint: 'The vertex x is half of −b.' }]) },
  ]
  return prob(<>Write in vertex form by completing the square, then give the vertex:<Big>y = <Quad a={1} b={b} c={c} /></Big></>, steps, [
    { math: <>y = (x² {b < 0 ? '−' : '+'} {Math.abs(b)}x + {h * h}) − {h * h} {c < 0 ? '−' : '+'} {Math.abs(c)}</>, note: `half of ${nm(b)} is ${nm(-h)}, squared is ${h * h}: add it and subtract it` },
    { math: <>y = (x {h > 0 ? '−' : '+'} {Math.abs(h)})² {k < 0 ? '−' : '+'} {Math.abs(k)}</>, note: `vertex (${nm(h)}, ${nm(k)})` },
  ], () => ((1 - h) ** 2 + k === 1 + b + c ? null : 'vertex form wrong'))
}

/* =================== Quadratic formula and discriminant =================== */
function qroots2(rng: Rng): Problem {
  let a = 0, b = 0, c = 0, D = -1
  while (D <= 0 || Number.isInteger(Math.sqrt(D))) {
    a = rng.pick([1, 2, 3, -1, -2]); b = rng.int(-9, 9); c = rng.int(-9, 9); D = b * b - 4 * a * c
  }
  const r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a)
  const [lo, hi] = [Math.min(r1, r2), Math.max(r1, r2)]
  const pair = (x: number, y: number) => `x ≈ ${nm(Math.min(x, y))} or x ≈ ${nm(Math.max(x, y))}`
  const D2 = b * b + 4 * a * c
  const steps: PStep[] = [
    { ask: 'Step 1: the discriminant b² − 4ac', choices: numChoices(rng, D, [[D2, 'Watch the sign: −4ac with a negative product becomes positive.'], [-b * b - 4 * a * c, 'b² is positive even when b is negative.'], [b * b - 2 * a * c, 'It’s 4ac, not 2ac.']], (x) => nm(x), () => D + rng.pick([-8, -4, 4, 8])), show: showLine(`b² − 4ac = ${nm(D)}`) },
    { ask: 'Step 2: the roots', choices: choose(rng, { key: 'ok', content: pair(r1, r2) }, [
      { key: 'a', content: pair((-b + Math.sqrt(D)) / a, (-b - Math.sqrt(D)) / a), hint: 'Divide by 2a, not a.' },
      { key: 'b', content: pair((b + Math.sqrt(D)) / (2 * a), (b - Math.sqrt(D)) / (2 * a)), hint: 'The formula starts with −b.' },
      { key: 'd', content: pair(-b / (2 * a) + Math.sqrt(D), -b / (2 * a) - Math.sqrt(D)), hint: 'Divide the WHOLE top, −b ± √(b² − 4ac), by 2a.' },
      { key: 'r', content: pair((-b + D) / (2 * a), (-b - D) / (2 * a)), hint: 'Take the square root of b² − 4ac.' },
    ]) },
  ]
  return prob(<>Solve using the quadratic formula. Round to two decimal places.<Big><Quad a={a} b={b} c={c} /> = 0</Big></>, steps, [
    { math: <>x = <Frac n={<>−b ± √(b² − 4ac)</>} d="2a" /></>, note: 'the quadratic formula comes from completing the square on ax² + bx + c = 0' },
    { math: <>x = <Frac n={<>{nm(-b)} ± √{nm(D)}</>} d={nm(2 * a)} /></>, note: `a = ${nm(a)}, b = ${nm(b)}, c = ${nm(c)}` },
    { math: <>x ≈ {nm(lo)} or x ≈ {nm(hi)}</>, note: '' },
  ], () => (Math.abs(a * r1 * r1 + b * r1 + c) < 1e-9 && Math.abs(a * r2 * r2 + b * r2 + c) < 1e-9 ? null : 'roots wrong'))
}

function disc2(rng: Rng): Problem {
  const want = rng.pick([2, 1, 0] as const)
  let a = 0, b = 0, c = 0, D = 0
  for (;;) {
    a = rng.pick([1, 2, 3, -1, -2, 4]); b = rng.int(-8, 8); c = rng.int(-9, 9); D = b * b - 4 * a * c
    if ((want === 2 && D > 0) || (want === 0 && D < 0) || (want === 1 && D === 0)) break
    if (want === 1) { const m = nz(rng, -5, 5); const p = rng.pick([1, 2, 3]); a = p * p; b = 2 * p * m; c = m * m; D = 0; break }
  }
  const label = ['no real roots', 'one real root (two equal roots)', 'two real roots']
  const steps: PStep[] = [{ ask: 'Number of real roots:', choices: choose(rng, { key: `${want}`, content: label[want] }, [0, 1, 2].filter((n) => n !== want).map((n) => ({ key: `${n}`, content: label[n], hint: `b² − 4ac = ${nm(D)}: ${D > 0 ? 'positive means two roots' : D === 0 ? 'zero means one root' : 'negative means no real roots (you can’t take √ of a negative)'}.` })).concat([{ key: 'inf', content: 'infinitely many roots', hint: 'A parabola crosses the x-axis at most twice.' }])) }]
  return prob(<>Use the discriminant to find how many real roots this equation has:<Big><Quad a={a} b={b} c={c} /> = 0</Big></>, steps, [
    { math: <>b² − 4ac = ({nm(b)})² − 4({nm(a)})({nm(c)}) = {nm(D)}</>, note: 'the part under the square root in the quadratic formula' },
    { math: <>{label[want]}</>, note: D > 0 ? '± gives two different answers' : D === 0 ? '± 0 gives the same answer twice: the vertex touches the x-axis' : 'no real square root of a negative number' },
  ], () => (Math.sign(b * b - 4 * a * c) === [-1, 0, 1][want] ? null : 'discriminant wrong'))
}

/* =================== Projectile word problems =================== */
function proj2(rng: Rng): Problem {
  const v = rng.pick([10, 15, 20, 25, 30]), h0 = rng.pick([0, 1, 2, 5, 10, 20])
  const thing = rng.pick(['A ball is thrown', 'A rocket is launched', 'A stone is tossed'])
  const tMax = v / 10, hMax = h0 + (v * v) / 20
  const askMax = rng.chance(0.5)
  if (askMax) {
    const steps: PStep[] = [
      { ask: 'Step 1: when it’s highest', choices: numChoices(rng, tMax, [[v / 5, 'That’s when it lands (if launched from the ground). The top is halfway: t = −b ÷ 2a.'], [v / 20, '−b ÷ 2a with a = −5: 2a = −10.'], [v, 'Use t = −b ÷ (2a).']], (x) => `${nm(x, 2)} s`), show: showLine(`t = ${nm(tMax)} s`) },
      { ask: 'Step 2: maximum height', choices: numChoices(rng, hMax, [[h0 + v * tMax, 'Don’t forget the −5t² term.'], [h0 + (v * v) / 10, `Substitute t = ${nm(tMax)} into every term.`], [hMax - h0, 'Include the starting height.']], (x) => `${nm(x, 2)} m`) },
    ]
    return prob(<>{thing} upward. Its height in metres after t seconds is h = −5t² + {v}t{h0 ? ` + ${h0}` : ''}. What is its maximum height?</>, steps, [
      { math: <>t = <Frac n={<>−b</>} d="2a" /> = <Frac n={nm(-v)} d="−10" /> = {nm(tMax)} s</>, note: 'the vertex is on the axis of symmetry, halfway between the zeros' },
      { math: <>h = −5({nm(tMax)})² + {v}({nm(tMax)}){h0 ? ` + ${h0}` : ''} = {nm(hMax)} m</>, note: 'substitute back in' },
    ])
  }
  const D = v * v + 20 * h0
  const tLand = (v + Math.sqrt(D)) / 10
  const other = (v - Math.sqrt(D)) / 10
  const steps: PStep[] = [{ ask: 'It lands after', choices: numChoices(rng, tLand, [[tMax, 'That’s when it’s at the top, not when h = 0.'], [Math.abs(other) > 0.005 ? other : tLand / 3, 'Time can’t be negative here: pick the positive root.'], [(v + Math.sqrt(D)) / 5, 'Divide by 2a = −10.']], (x) => `${nm(x, 2)} s`) }]
  return prob(<>{thing} upward. Its height in metres after t seconds is h = −5t² + {v}t{h0 ? ` + ${h0}` : ''}. When does it hit the ground? Round to two decimal places.</>, steps, [
    { math: <>0 = −5t² + {v}t{h0 ? ` + ${h0}` : ''}</>, note: 'on the ground means h = 0' },
    { math: <>t = <Frac n={<>−{v} ± √({v}² − 4(−5)({h0}))</>} d="−10" /></>, note: 'quadratic formula' },
    { math: <>t ≈ {nm(tLand)} s</>, note: h0 ? `reject t ≈ ${nm(other)}: time can’t be negative` : 't = 0 is when it was launched' },
  ], () => (Math.abs(-5 * tLand * tLand + v * tLand + h0) < 1e-6 ? null : 'landing time wrong'))
}

export const quadKinds10: Kind[] = [
  { id: 'expand2', label: 'Expand & simplify', group: 'Quadratics', make: expand2 },
  { id: 'factor2', label: 'Factor', group: 'Quadratics', make: factor2 },
  { id: 'vform2', label: 'Vertex form & completing the square', group: 'Quadratics', make: vform2 },
  { id: 'qroots2', label: 'Quadratic formula', group: 'Quadratics', make: qroots2 },
  { id: 'disc2', label: 'Discriminant: how many roots?', group: 'Quadratics', make: disc2 },
  { id: 'proj2', label: 'Projectile word problems', group: 'Quadratics', make: proj2 },
]
