/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices, sup } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'

/* MCV4U: limits and derivatives. Proved on limits (approaching a value), power-rule (first principles → nxⁿ⁻¹). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const nz = (rng: Rng, lo: number, hi: number) => {
  let v = 0
  while (v === 0) v = rng.int(lo, hi)
  return v
}
const par = (x: number) => (x < 0 ? `(${nm(x)})` : nm(x))
/** a + bx written nicely, e.g. lin(3, -2) = "3x − 2" */
const lin = (a: number, b: number) => `${a === 1 ? '' : a === -1 ? '−' : nm(a)}x${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}`

/* ---------- functions as (picture, values) pairs ---------- */
type F = { r: ReactNode; f: (x: number) => number }
const PTS = [0.7, 1.3, 2.2]
const sig = (f: (x: number) => number) => PTS.map((x) => f(x).toFixed(6)).join('|')
/** choices for "which function is right": keyed by their values, so two ways of writing the same function never both appear */
const fnChoices = (rng: Rng, right: F, wrong: [F, string][]): Choice[] =>
  choose(rng, { key: sig(right.f), content: right.r }, wrong.map(([w, hint]) => ({ key: sig(w.f), content: w.r, hint })))
/** checks that d really is the derivative of f */
const isDeriv = (f: (x: number) => number, d: (x: number) => number) =>
  PTS.every((x) => {
    const h = 1e-5, num = (f(x + h) - f(x - h)) / (2 * h)
    return Math.abs(num - d(x)) < 1e-4 * (1 + Math.abs(num))
  }) ? null : 'derivative wrong'

/* ---------- sums of power, reciprocal and root terms ---------- */
type T = { t: 'pow'; c: number; n: number } | { t: 'inv'; c: number; n: number } | { t: 'root'; c: number } | { t: 'rinv'; c: number }
const tval = (u: T, x: number) => (u.t === 'pow' ? u.c * x ** u.n : u.t === 'inv' ? u.c / x ** u.n : u.t === 'root' ? u.c * Math.sqrt(x) : u.c / Math.sqrt(x))
/** the size of a term (its sign is written between terms) */
function tmag(u: T): ReactNode {
  const a = Math.abs(u.c)
  if (u.t === 'pow') return u.n === 0 ? nm(a) : <>{a === 1 ? '' : nm(a)}x{u.n > 1 ? sup(u.n) : ''}</>
  if (u.t === 'inv') return <Frac n={nm(a)} d={`x${u.n > 1 ? sup(u.n) : ''}`} />
  if (u.t === 'root') return <>{a === 1 ? '' : nm(a)}√x</>
  return Number.isInteger(a) ? <Frac n={nm(a)} d="√x" /> : <Frac n={nm(2 * a)} d="2√x" />
}
const Sum = ({ ts }: { ts: T[] }) => {
  const list = ts.filter((u) => u.c !== 0)
  if (!list.length) return <>0</>
  return <>{list.map((u, i) => <span key={i}>{i === 0 ? (u.c < 0 ? '−' : '') : u.c < 0 ? ' − ' : ' + '}{tmag(u)}</span>)}</>
}
const toF = (ts: T[]): F => ({ r: <Sum ts={ts} />, f: (x) => ts.reduce((s, u) => s + tval(u, x), 0) })
const dT = (u: T): T => (u.t === 'pow' ? { t: 'pow', c: u.c * u.n, n: Math.max(0, u.n - 1) } : u.t === 'inv' ? { t: 'inv', c: -u.c * u.n, n: u.n + 1 } : u.t === 'root' ? { t: 'rinv', c: u.c / 2 } : u)

function pow12(rng: Rng): Problem {
  const lead: T = { t: 'pow', c: nz(rng, -5, 6), n: rng.int(2, 5) }
  const mid: T = rng.pick([
    { t: 'inv', c: nz(rng, -6, 8), n: rng.pick([1, 2, 3]) } as T,
    { t: 'root', c: rng.pick([2, 4, 6, 8, -4]) } as T,
    { t: 'pow', c: nz(rng, -9, 9), n: 1 } as T,
  ])
  const k: T = { t: 'pow', c: nz(rng, -9, 9), n: 0 }
  const ts = [lead, mid, k]
  const right = toF(ts.filter((u) => !(u.t === 'pow' && u.n === 0)).map(dT))
  const fx = toF(ts)
  const noDrop = (u: T): T => (u.t === 'pow' ? { t: 'pow', c: u.c * u.n, n: u.n } : u.t === 'inv' ? { t: 'inv', c: -u.c * u.n, n: u.n } : u.t === 'root' ? { t: 'rinv', c: u.c } : u)
  const wrongExp = (u: T): T => (u.t === 'inv' ? { t: 'inv', c: -u.c * u.n, n: Math.max(1, u.n - 1) } : u.t === 'root' ? { t: 'rinv', c: u.c } : dT(u))
  const wrongSign = (u: T): T => (u.t === 'inv' ? { t: 'inv', c: u.c * u.n, n: u.n + 1 } : dT(u))
  const parts = ts.filter((u) => !(u.t === 'pow' && u.n === 0))
  const steps: PStep[] = [{
    ask: <>f′(x) =</>,
    choices: fnChoices(rng, right, [
      [toF(parts.map(noDrop)), 'Multiply by the exponent AND lower it by 1.'],
      [toF([...parts.map(dT), k]), 'The derivative of a constant is 0.'],
      [toF(parts.map(mid.t === 'inv' ? wrongSign : wrongExp)), mid.t === 'inv' ? `Write ${'c ÷ xⁿ'} as cx⁻ⁿ: the exponent becomes −n − 1 and the term changes sign.` : mid.t === 'root' ? '√x = x to the power one half; its derivative is one over 2√x.' : 'Lower each exponent by 1.'],
      [toF(parts.map((u) => (u === lead ? { t: 'pow', c: lead.c * lead.n, n: lead.n + 1 } as T : dT(u)))), 'Subtract 1 from the exponent; don’t add.'],
    ]),
  }]
  const rewrite = mid.t === 'inv' ? <>{mid.c === 1 ? '' : mid.c === -1 ? '−' : nm(mid.c)}x<sup>−{mid.n}</sup></> : mid.t === 'root' ? <>{nm(mid.c)}x<sup><Frac n="1" d="2" /></sup></> : null
  return prob(<>Differentiate:<Big>f(x) = {fx.r}</Big></>, steps, [
    ...(rewrite ? [{ math: <>{tmag(mid)} = {rewrite}</>, note: 'write every term as a power of x first' }] : []),
    { math: <>f′(x) = {right.r}</>, note: 'power rule: (xⁿ)′ = nxⁿ⁻¹ (bring the exponent down, lower it by 1); a constant’s derivative is 0' },
  ], () => isDeriv(fx.f, right.f))
}

/* =================== Limits =================== */
function lim12(rng: Rng): Problem {
  const a = nz(rng, -5, 5), b = nz(rng, -6, 6)
  if (b === -a) return lim12(rng)
  const mode = rng.pick(['factor', 'factor', 'sub', 'inf'] as const)
  if (mode === 'sub') {
    const c = rng.int(-4, 4), p = [1, nz(rng, -5, 5), rng.int(-6, 6)]
    const v = c * c + p[1] * c + p[2]
    const steps: PStep[] = [{ ask: 'The limit:', choices: numChoices(rng, v, [[0, 'Substitute: nothing is undefined here.'], [v + 2 * c, `Square carefully: ${par(c)}² = ${c * c}.`], [-v || 3, 'Check the signs.']], (x) => nm(x)) }]
    return prob(<>Evaluate<Big>lim<sub>x→{nm(c)}</sub> (x² {p[1] < 0 ? '−' : '+'} {Math.abs(p[1]) === 1 ? '' : Math.abs(p[1])}x{p[2] ? ` ${p[2] < 0 ? '−' : '+'} ${Math.abs(p[2])}` : ''})</Big></>, steps, [
      { math: <>= {par(c)}² + {par(p[1])}({nm(c)}) + {par(p[2])} = {nm(v)}</>, note: 'a polynomial is continuous: substitute directly' },
    ])
  }
  if (mode === 'inf') {
    const p = nz(rng, -5, 6), q = rng.pick([1, 2, 3, 4]), r = rng.int(-7, 7), s = rng.int(-7, 7)
    const v = p / q
    const steps: PStep[] = [{ ask: 'The limit:', choices: numChoices(rng, v, [[r / (s || 1), 'For huge x the constants hardly matter: compare the x² terms.'], [0, 'Same degree top and bottom: the limit is the ratio of the leading coefficients.'], [q / p, 'Top coefficient over bottom coefficient.']], (x) => nm(x, 2)) }]
    return prob(<>Evaluate<Big>lim<sub>x→∞</sub> <Frac n={<>{lin(p, 0)}²{r ? ` ${r < 0 ? '−' : '+'} ${Math.abs(r)}` : ''}</>} d={<>{q === 1 ? '' : q}x²{s ? ` ${s < 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}x` : ''}</>} /></Big></>, steps, [
      { math: <>= lim <Frac n={<>{nm(p)}{r ? <> {r < 0 ? '−' : '+'} <Frac n={Math.abs(r)} d="x²" /></> : ''}</>} d={<>{q}{s ? <> {s < 0 ? '−' : '+'} <Frac n={Math.abs(s)} d="x" /></> : ''}</>} /> = <Frac n={nm(p)} d={q} /> = {nm(v, 2)}</>, note: 'divide every term by x²; the small terms go to 0' },
    ])
  }
  // (x − a)(x + b) / (x − a) → a + b
  const v = a + b
  const num = <>x²{b - a ? ` ${b - a < 0 ? '−' : '+'} ${Math.abs(b - a) === 1 ? '' : Math.abs(b - a)}x` : ''} {-a * b < 0 ? '−' : '+'} {Math.abs(a * b)}</>
  const steps: PStep[] = [
    { ask: 'Step 1: factor', choices: choose(rng, { key: 'ok', content: <>(x {a > 0 ? '−' : '+'} {Math.abs(a)})(x {b < 0 ? '−' : '+'} {Math.abs(b)})</> }, [
      { key: 'sg', content: <>(x {a > 0 ? '+' : '−'} {Math.abs(a)})(x {b < 0 ? '+' : '−'} {Math.abs(b)})</>, hint: 'Expand to check the middle term.' },
      { key: 'sw', content: <>(x {a > 0 ? '−' : '+'} {Math.abs(b)})(x {b < 0 ? '−' : '+'} {Math.abs(a)})</>, hint: 'The numerator must be 0 at x = ' + nm(a) + ', so (x − ' + nm(a) + ') is a factor.' },
      { key: 'nf', content: <>it can’t be factored, so the limit doesn’t exist</>, hint: `0 over 0 means (x − ${nm(a)}) is a factor of both.` },
    ]), show: showLine(<>(x {a > 0 ? '−' : '+'} {Math.abs(a)})(x {b < 0 ? '−' : '+'} {Math.abs(b)})</>) },
    { ask: 'Step 2: the limit', choices: numChoices(rng, v, [[0, '0 over 0 isn’t the answer: cancel the common factor first.'], [b - a, `After cancelling, substitute x = ${nm(a)} into (x ${b < 0 ? '−' : '+'} ${Math.abs(b)}).`], [a * b, 'Cancel, then substitute.']], (x) => nm(x)) },
  ]
  return prob(<>Evaluate<Big>lim<sub>x→{nm(a)}</sub> <Frac n={num} d={<>x {a > 0 ? '−' : '+'} {Math.abs(a)}</>} /></Big></>, steps, [
    { math: <>substituting gives <Frac n="0" d="0" /></>, note: 'undefined, so simplify first' },
    { math: <><Frac n={<>(x {a > 0 ? '−' : '+'} {Math.abs(a)})(x {b < 0 ? '−' : '+'} {Math.abs(b)})</>} d={<>x {a > 0 ? '−' : '+'} {Math.abs(a)}</>} /> = x {b < 0 ? '−' : '+'} {Math.abs(b)} (x ≠ {nm(a)})</>, note: 'cancel the common factor' },
    { math: <>lim = {nm(a)} {b < 0 ? '−' : '+'} {Math.abs(b)} = {nm(v)}</>, note: 'the graph has a hole there, but the limit is the height of the hole' },
  ], () => (a * a + (b - a) * a - a * b === 0 ? null : 'not 0 over 0'))
}

/* =================== First principles =================== */
function fp12(rng: Rng): Problem {
  const a = nz(rng, -4, 5), b = rng.int(-7, 7), c = rng.int(-9, 9)
  const k = rng.int(-3, 4)
  const quad = <>{a === 1 ? '' : a === -1 ? '−' : nm(a)}x²{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : ''}{c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}</>
  const dq = <>{nm(2 * a)}x {a < 0 ? '−' : '+'} {Math.abs(a) === 1 ? '' : Math.abs(a)}h{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}</>
  const ans = 2 * a * k + b
  const steps: PStep[] = [
    { ask: <>Step 1: <Frac n="f(x + h) − f(x)" d="h" /> simplifies to</>, choices: choose(rng, { key: 'ok', content: dq }, [
      { key: 'nh', content: <>{nm(2 * a)}x{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}</>, hint: 'Don’t let h = 0 yet: simplify first, there is still an h term.' },
      { key: 'one', content: <>{a === 1 ? '' : a === -1 ? '−' : nm(a)}x {a < 0 ? '−' : '+'} {Math.abs(a) === 1 ? '' : Math.abs(a)}h{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}</>, hint: '(x + h)² = x² + 2xh + h²: the middle term gives 2ax.' },
      { key: 'c', content: <>{nm(2 * a)}x {a < 0 ? '−' : '+'} {Math.abs(a) === 1 ? '' : Math.abs(a)}h{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''} {c < 0 ? '−' : '+'} {Math.abs(c || 1)}</>, hint: 'The constants cancel in f(x + h) − f(x).' },
    ]), show: showLine(dq) },
    { ask: <>Step 2: f′({nm(k)})</>, choices: numChoices(rng, ans, [[a * k * k + b * k + c, 'That’s f(' + nm(k) + '), the height, not the slope.'], [a * k + b, 'The x-coefficient of the derivative is 2a.'], [2 * a * k + b + a, 'Let h → 0 before substituting.']], (x) => nm(x)) },
  ]
  return prob(<>Use first principles for f(x) = {quad}, then find the slope of the tangent at x = {nm(k)}.</>, steps, [
    { math: <>f(x + h) − f(x) = {a === 1 ? '' : a === -1 ? '−' : nm(a)}(2xh + h²){b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}h` : ''}</>, note: 'expand f(x + h); everything without h cancels' },
    { math: <><Frac n="f(x + h) − f(x)" d="h" /> = {dq}</>, note: 'divide every term by h' },
    { math: <>f′(x) = lim<sub>h→0</sub> ({dq}) = {nm(2 * a)}x{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}</>, note: 'the secant becomes the tangent' },
    { math: <>f′({nm(k)}) = {nm(ans)}</>, note: '' },
  ])
}

/* =================== Product and quotient rules =================== */
function prodquot12(rng: Rng): Problem {
  const k = rng.int(-2, 3)
  if (rng.chance(0.5)) {
    const a = nz(rng, -4, 5), b = rng.int(-6, 6), c = nz(rng, -3, 4), d = rng.int(-6, 6)
    // f = (ax + b)(cx² + d)
    const u = a * k + b, v = c * k * k + d, du = a, dv = 2 * c * k
    const ans = du * v + u * dv
    const steps: PStep[] = [{ ask: `f′(${nm(k)}) =`, choices: numChoices(rng, ans, [[du * dv, 'The derivative of a product isn’t the product of the derivatives: f′ = u′v + uv′.'], [du * v, 'Add the second term uv′.'], [u * dv - du * v || ans + 5, 'Product rule ADDS: u′v + uv′.']], (x) => nm(x)) }]
    return prob(<>Use the product rule to find f′({nm(k)}) for<Big>f(x) = ({lin(a, b)})({c === 1 ? '' : c === -1 ? '−' : nm(c)}x²{d ? ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : ''})</Big></>, steps, [
      { math: <>f′(x) = ({nm(a)})({c === 1 ? '' : c === -1 ? '−' : nm(c)}x²{d ? ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : ''}) + ({lin(a, b)})({nm(2 * c)}x)</>, note: 'u′v + uv′' },
      { math: <>f′({nm(k)}) = ({nm(du)})({nm(v)}) + ({nm(u)})({nm(dv)}) = {nm(ans)}</>, note: '' },
    ], () => isDeriv((x) => (a * x + b) * (c * x * x + d), (x) => a * (c * x * x + d) + (a * x + b) * 2 * c * x))
  }
  let a = 0, b = 0, c = 0, d = 0
  while (a * d - b * c === 0 || c * k + d === 0) { a = nz(rng, -4, 5); b = rng.int(-6, 6); c = nz(rng, -3, 3); d = nz(rng, -6, 6) }
  const den = c * k + d
  const ans = (a * d - b * c) / (den * den)
  const steps: PStep[] = [{ ask: `f′(${nm(k)}) =`, choices: numChoices(rng, ans, [[-(a * d - b * c) / (den * den), 'Order matters: (u′v − uv′) over v².'], [a / c, 'Don’t divide the derivatives: use the quotient rule.'], [(a * d - b * c) / den, 'Divide by v SQUARED.']], (x) => nm(x, 3)) }]
  return prob(<>Use the quotient rule to find f′({nm(k)}) for<Big>f(x) = <Frac n={lin(a, b)} d={lin(c, d)} /></Big></>, steps, [
    { math: <>f′(x) = <Frac n={<>({nm(a)})({lin(c, d)}) − ({lin(a, b)})({nm(c)})</>} d={<>({lin(c, d)})²</>} /> = <Frac n={nm(a * d - b * c)} d={<>({lin(c, d)})²</>} /></>, note: 'u′v − uv′ over v²' },
    { math: <>f′({nm(k)}) = <Frac n={nm(a * d - b * c)} d={`${par(den)}²`} /> ≈ {nm(ans, 3)}</>, note: '' },
  ], () => isDeriv((x) => (a * x + b) / (c * x + d), (x) => (a * d - b * c) / (c * x + d) ** 2))
}

/* =================== Chain rule, exponentials, logs and trig =================== */
type Tmpl = { f: F; d: F; wrong: [F, string][]; note: ReactNode }
function chainTmpl(rng: Rng, family: 'chain' | 'transc'): Tmpl {
  const k = rng.pick([2, 3, 4, 5, -2, -3]), a = rng.pick([2, 3, 4, 5]), b = rng.int(1, 7), n = rng.int(3, 6)
  const kx = `${nm(k)}x`
  if (family === 'chain') {
    const which = rng.pick(['pow', 'root', 'expsq', 'polypow'] as const)
    if (which === 'pow') return {
      f: { r: <>({lin(a, b)}){sup(n)}</>, f: (x) => (a * x + b) ** n },
      d: { r: <>{n * a}({lin(a, b)}){sup(n - 1)}</>, f: (x) => n * a * (a * x + b) ** (n - 1) },
      wrong: [[{ r: <>{n}({lin(a, b)}){sup(n - 1)}</>, f: (x) => n * (a * x + b) ** (n - 1) }, `Chain rule: multiply by the derivative of the inside, ${a}.`], [{ r: <>{n * a}({lin(a, b)}){sup(n)}</>, f: (x) => n * a * (a * x + b) ** n }, 'Lower the exponent by 1.'], [{ r: <>{a}({lin(a, b)}){sup(n - 1)}</>, f: (x) => a * (a * x + b) ** (n - 1) }, `Bring the exponent ${n} down too.`]],
      note: 'outside: power rule, keeping the inside; then times the inside’s derivative',
    }
    if (which === 'root') return {
      f: { r: <>√({lin(a, b)})</>, f: (x) => Math.sqrt(a * x + b) },
      d: { r: a % 2 ? <Frac n={a} d={<>2√({lin(a, b)})</>} /> : <Frac n={a / 2} d={<>√({lin(a, b)})</>} />, f: (x) => a / (2 * Math.sqrt(a * x + b)) },
      wrong: [[{ r: <Frac n="1" d={<>2√({lin(a, b)})</>} />, f: (x) => 1 / (2 * Math.sqrt(a * x + b)) }, `Multiply by the inside’s derivative, ${a}.`], [{ r: <Frac n={a} d={<>√({lin(a, b)})</>} />, f: (x) => a / Math.sqrt(a * x + b) }, 'd/du √u = 1 over 2√u: keep the 2.'], [{ r: <>{a}√({lin(a, b)})</>, f: (x) => a * Math.sqrt(a * x + b) }, 'Write √u as u to the power one half, then use the power rule.']],
      note: '√u = u to the power one half, so its derivative is one over 2√u, times u′',
    }
    if (which === 'expsq') return {
      f: { r: <>e<sup>{a === 1 ? '' : a}x²</sup></>, f: (x) => Math.exp(a * x * x) },
      d: { r: <>{2 * a}xe<sup>{a === 1 ? '' : a}x²</sup></>, f: (x) => 2 * a * x * Math.exp(a * x * x) },
      wrong: [[{ r: <>e<sup>{a}x²</sup></>, f: (x) => Math.exp(a * x * x) }, `eᵘ’s derivative is eᵘ times u′ = ${2 * a}x.`], [{ r: <>{a}x²e<sup>{a}x² − 1</sup></>, f: (x) => a * x * x * Math.exp(a * x * x - 1) }, 'The power rule is for xⁿ, not for eᵘ.'], [{ r: <>{2 * a}e<sup>{a}x²</sup></>, f: (x) => 2 * a * Math.exp(a * x * x) }, `The inside’s derivative is ${2 * a}x, not ${2 * a}.`]],
      note: '(eᵘ)′ = eᵘ × u′',
    }
    const c = rng.int(1, 5)
    return {
      f: { r: <>(x² + {c}){sup(n)}</>, f: (x) => (x * x + c) ** n },
      d: { r: <>{2 * n}x(x² + {c}){sup(n - 1)}</>, f: (x) => 2 * n * x * (x * x + c) ** (n - 1) },
      wrong: [[{ r: <>{n}(x² + {c}){sup(n - 1)}</>, f: (x) => n * (x * x + c) ** (n - 1) }, 'Multiply by the inside’s derivative, 2x.'], [{ r: <>{n}(2x){sup(n - 1)}</>, f: (x) => n * (2 * x) ** (n - 1) }, 'Keep the inside the same in the outer derivative.'], [{ r: <>{2 * n}x(x² + {c}){sup(n)}</>, f: (x) => 2 * n * x * (x * x + c) ** n }, 'Lower the exponent by 1.']],
      note: 'outer derivative (inside unchanged) × inner derivative',
    }
  }
  const which = rng.pick(['ekx', 'ax', 'ln', 'sin', 'cos'] as const)
  if (which === 'ekx') return {
    f: { r: <>e<sup>{kx}</sup></>, f: (x) => Math.exp(k * x) },
    d: { r: <>{nm(k)}e<sup>{kx}</sup></>, f: (x) => k * Math.exp(k * x) },
    wrong: [[{ r: <>e<sup>{kx}</sup></>, f: (x) => Math.exp(k * x) }, `Chain rule: multiply by ${nm(k)}.`], [{ r: <>{kx}e<sup>{kx} − 1</sup></>, f: (x) => k * x * Math.exp(k * x - 1) }, 'The power rule doesn’t apply: the variable is in the exponent.'], [{ r: <>{nm(k)}e<sup>x</sup></>, f: (x) => k * Math.exp(x) }, 'Keep the exponent the same.']],
    note: '(eᵏˣ)′ = keᵏˣ: e to a power is its own derivative, times the inside’s derivative',
  }
  if (which === 'ax') return {
    f: { r: <>{a}<sup>x</sup></>, f: (x) => a ** x },
    d: { r: <>{a}<sup>x</sup> ln {a}</>, f: (x) => a ** x * Math.log(a) },
    wrong: [[{ r: <>x({a})<sup>x − 1</sup></>, f: (x) => x * a ** (x - 1) }, 'The power rule needs a variable base: here the variable is the exponent.'], [{ r: <>{a}<sup>x</sup></>, f: (x) => a ** x }, `Only eˣ is its own derivative; ${a}ˣ gets an extra ln ${a}.`], [{ r: <Frac n={<>{a}<sup>x</sup></>} d={`ln ${a}`} />, f: (x) => a ** x / Math.log(a) }, 'Multiply by ln a, don’t divide.']],
    note: <>{a}ˣ = e<sup>x ln {a}</sup>, so its derivative is {a}ˣ ln {a}</>,
  }
  if (which === 'ln') return {
    f: { r: <>ln({a}x)</>, f: (x) => Math.log(a * x) },
    d: { r: <Frac n="1" d="x" />, f: (x) => 1 / x },
    wrong: [[{ r: <Frac n={a} d="x" />, f: (x) => a / x }, `d/dx ln u = u′ over u = ${a} over ${a}x: the ${a}s cancel.`], [{ r: <Frac n="1" d={`${a}x`} />, f: (x) => 1 / (a * x) }, `Multiply by the inside’s derivative, ${a}.`], [{ r: <>ln {a}</>, f: () => Math.log(a) }, 'd/dx ln u = u′ ÷ u.']],
    note: `(ln u)′ = u′ over u; also ln(${a}x) = ln ${a} + ln x, and ln ${a} is a constant`,
  }
  if (which === 'sin') return {
    f: { r: <>sin({kx})</>, f: (x) => Math.sin(k * x) },
    d: { r: <>{nm(k)} cos({kx})</>, f: (x) => k * Math.cos(k * x) },
    wrong: [[{ r: <>cos({kx})</>, f: (x) => Math.cos(k * x) }, `Multiply by the inside’s derivative, ${nm(k)}.`], [{ r: <>{nm(-k)} cos({kx})</>, f: (x) => -k * Math.cos(k * x) }, 'sin differentiates to +cos.'], [{ r: <>{nm(k)} sin({kx})</>, f: (x) => k * Math.sin(k * x) }, 'The derivative of sin is cos.']],
    note: '(sin u)′ = cos u × u′',
  }
  return {
    f: { r: <>cos({kx})</>, f: (x) => Math.cos(k * x) },
    d: { r: <>{nm(-k)} sin({kx})</>, f: (x) => -k * Math.sin(k * x) },
    wrong: [[{ r: <>{nm(k)} sin({kx})</>, f: (x) => k * Math.sin(k * x) }, 'cos differentiates to −sin.'], [{ r: <>−sin({kx})</>, f: (x) => -Math.sin(k * x) }, `Multiply by the inside’s derivative, ${nm(k)}.`], [{ r: <>{nm(-k)} cos({kx})</>, f: (x) => -k * Math.cos(k * x) }, 'The derivative of cos is −sin.']],
    note: '(cos u)′ = −sin u × u′',
  }
}
const tmplKind = (family: 'chain' | 'transc') => (rng: Rng): Problem => {
  const t = chainTmpl(rng, family)
  const steps: PStep[] = [{ ask: <><Frac n="dy" d="dx" /> =</>, choices: fnChoices(rng, t.d, t.wrong) }]
  return prob(<>Differentiate:<Big>y = {t.f.r}</Big></>, steps, [{ math: <><Frac n="dy" d="dx" /> = {t.d.r}</>, note: t.note }], () => isDeriv(t.f.f, t.d.f))
}

/* =================== Tangent lines =================== */
function tangent12(rng: Rng): Problem {
  const a = nz(rng, -3, 3), b = rng.int(-5, 5), c = rng.int(-6, 6), d = rng.int(-6, 6)
  const cubic = rng.chance(0.5)
  const f = (x: number) => (cubic ? a * x ** 3 + b * x * x + c * x + d : a * x * x + c * x + d)
  const df = (x: number) => (cubic ? 3 * a * x * x + 2 * b * x + c : 2 * a * x + c)
  const k = rng.int(-2, 2)
  const m = df(k), y0 = f(k), B = y0 - m * k
  const L = (mm: number, bb: number) => <>y = {mm === 0 ? '' : mm === 1 ? 'x' : mm === -1 ? '−x' : `${nm(mm)}x`}{bb ? (mm === 0 ? nm(bb) : ` ${bb < 0 ? '−' : '+'} ${Math.abs(bb)}`) : mm === 0 ? '0' : ''}</>
  const key = (mm: number, bb: number) => `${mm}|${bb}`
  const fx = cubic ? <>{a === 1 ? '' : a === -1 ? '−' : nm(a)}x³{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x²` : ''}{c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x` : ''}{d ? ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : ''}</> : <>{a === 1 ? '' : a === -1 ? '−' : nm(a)}x²{c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x` : ''}{d ? ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : ''}</>
  const steps: PStep[] = [
    { ask: `Step 1: slope at x = ${nm(k)}`, choices: numChoices(rng, m, [[y0, 'That’s the y-value f(' + nm(k) + '); the slope is f′(' + nm(k) + ').'], [df(k) + (cubic ? a : 2 * a), 'Differentiate each term: lower each exponent by 1.'], [-m || 4, 'Check the signs.']], (x) => nm(x)), show: showLine(`m = f′(${nm(k)}) = ${nm(m)}`) },
    { ask: 'Step 2: the tangent line', choices: choose(rng, { key: key(m, B), content: L(m, B) }, [
      { key: key(m, y0), content: L(m, y0), hint: `b isn’t f(${nm(k)}): substitute the point into y = mx + b and solve.` },
      { key: key(m, y0 + m * k), content: L(m, y0 + m * k), hint: 'b = y − mx: subtract.' },
      { key: key(-1 / (m || 1), B), content: L(Math.round((-1 / (m || 1)) * 100) / 100, B), hint: 'That slope would be the normal line; the tangent uses f′.' },
      { key: key(y0, m), content: L(y0, m), hint: 'The slope is f′(a); the point is (a, f(a)).' },
      { key: key(-m, B), content: L(-m, B), hint: 'Check the sign of the slope.' },
      { key: key(m, B + 2), content: L(m, B + 2), hint: 'Substitute the point carefully: b = f(a) − ma.' },
    ]) },
  ]
  return prob(<>Find the equation of the tangent to f(x) = {fx} at x = {nm(k)}.</>, steps, [
    { math: <>f({nm(k)}) = {nm(y0)}, so the point is ({nm(k)}, {nm(y0)})</>, note: '' },
    { math: <>m = f′({nm(k)}) = {nm(m)}</>, note: 'the derivative gives the slope of the tangent' },
    { math: <>{nm(y0)} = {nm(m)}({nm(k)}) + b → b = {nm(B)}</>, note: '' },
    { math: L(m, B), note: '' },
  ], () => isDeriv(f, df))
}

export const derivativeKinds: Kind[] = [
  { id: 'lim12', label: 'Limits', group: 'Limits', make: lim12 },
  { id: 'fp12', label: 'First principles', group: 'Limits', make: fp12 },
  { id: 'pow12', label: 'Power rule', group: 'Derivative rules', make: pow12 },
  { id: 'prodquot12', label: 'Product & quotient rules', group: 'Derivative rules', make: prodquot12 },
  { id: 'chain12', label: 'Chain rule', group: 'Derivative rules', make: tmplKind('chain') },
  { id: 'transc12', label: 'Exponential, log & trig derivatives', group: 'Derivative rules', make: tmplKind('transc') },
  { id: 'tangent12', label: 'Tangent lines', group: 'Derivative rules', make: tangent12 },
]
