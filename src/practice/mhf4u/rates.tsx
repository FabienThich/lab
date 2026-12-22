/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, Par, Sqrt } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices, Terms } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* MHF4U: rates of change (proved on rates-of-change: secant → tangent), combining functions (combining-functions) and composites (composite-functions). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
/** a polynomial given as coefficients, highest power first: [a, b, c] → ax² + bx + c */
const poly = (cs: number[]) => (x: number) => cs.reduce((s, c) => s * x + c, 0)
const PolyT = ({ cs, v = 'x' }: { cs: number[]; v?: string }) => {
  const n = cs.length - 1
  return <Terms t={cs.map((c, i): [number, ReactNode] => [c, n - i === 0 ? '' : n - i === 1 ? v : <>{v}<sup>{n - i}</sup></>])} />
}
const par = (x: number) => (x < 0 ? `(${nm(x)})` : nm(x))

/* =================== Average rate of change =================== */
function aroc(rng: Rng): Problem {
  const cubic = rng.chance(0.4)
  const cs = cubic ? [rng.pick([1, -1, 2]), rng.int(-3, 3), rng.int(-5, 5), rng.int(-6, 6)] : [rng.pick([1, 2, 3, -1, -2, 0.5]), rng.int(-6, 6), rng.int(-9, 9)]
  const f = poly(cs)
  const a = rng.int(-3, 2)
  const b = a + rng.int(1, 4)
  const fa = f(a), fb = f(b)
  const m = (fb - fa) / (b - a)
  const steps: PStep[] = [
    {
      ask: 'Step 1: f(a) and f(b)',
      choices: choose(rng, { key: 'ok', content: `f(${nm(a)}) = ${nm(fa)}, f(${nm(b)}) = ${nm(fb)}` }, [
        { key: 'sw', content: `f(${nm(a)}) = ${nm(fb)}, f(${nm(b)}) = ${nm(fa)}`, hint: 'Substitute each x-value into f carefully.' },
        { key: 'sq', content: `f(${nm(a)}) = ${nm(fa + 2)}, f(${nm(b)}) = ${nm(fb - 2)}`, hint: 'Check the arithmetic: watch the signs when you square or cube a negative.' },
        { key: 'ng', content: `f(${nm(a)}) = ${nm(-fa)}, f(${nm(b)}) = ${nm(fb)}`, hint: 'A negative number squared is positive.' },
        { key: 'one', content: `f(${nm(a)}) = ${nm(fa)}, f(${nm(b)}) = ${nm(fb + 1)}`, hint: 'Redo f(b) term by term: power first, then multiply, then add.' },
      ]),
      show: showLine(`f(${nm(a)}) = ${nm(fa)},  f(${nm(b)}) = ${nm(fb)}`),
    },
    { ask: 'Step 2: the average rate of change', choices: numChoices(rng, m, [[(b - a) / (fb - fa || 1), 'Rise over run: Δy on top, Δx on the bottom.'], [fb - fa, 'Divide by the change in x.'], [(fb + fa) / (b - a), 'Subtract the y-values, don’t add them.']], (x) => nm(x, 2), () => m + rng.pick([-3, -1, 1, 2])) },
  ]
  return prob(<>Find the average rate of change of<Big>f(x) = <PolyT cs={cs} /></Big>from x = {nm(a)} to x = {nm(b)}.</>, steps, [
    { math: <>f({nm(a)}) = {nm(fa)}, f({nm(b)}) = {nm(fb)}</>, note: 'substitute' },
    { math: <>AROC = <Frac n={<>f({nm(b)}) − f({nm(a)})</>} d={<>{nm(b)} − {par(a)}</>} /> = <Frac n={`${nm(fb)} − ${par(fa)}`} d={b - a} /> = {nm(m, 2)}</>, note: 'the slope of the secant through the two points' },
  ])
}

/* =================== Instantaneous rate of change =================== */
function iroc(rng: Rng): Problem {
  const A = rng.pick([1, 2, 3, -1, -2, 0.5]), B = rng.int(-6, 6), C = rng.int(-9, 9)
  const f = poly([A, B, C])
  const p = rng.int(-3, 4)
  const exact = 2 * A * p + B
  const h = 0.001
  const est = (f(p + h) - f(p)) / h
  const mode = rng.chance(0.5) ? 'est' : 'h'
  if (mode === 'h') {
    // the secant slope from p to p + h simplifies to (2Ap + B) + Ah
    const hh = rng.pick([1, 0.5, 0.1, 0.01])
    const val = (f(p + hh) - f(p)) / hh
    const steps: PStep[] = [{ ask: 'Secant slope:', choices: numChoices(rng, val, [[exact, `That’s the limit as h → 0; here h = ${nm(hh)}.`], [f(p + hh) - f(p), `Divide by h = ${nm(hh)}.`], [(f(p + hh) - f(p - hh)) / hh, 'The interval runs from x = a to x = a + h; divide by its width.']], (x) => nm(x, 4), () => val + rng.pick([-2, -1, 1, 2])) }]
    return prob(<>For f(x) = <PolyT cs={[A, B, C]} />, find the slope of the secant from x = {nm(p)} to x = {nm(p + hh, 2)}.</>, steps, [
      { math: <><Frac n={<>f({nm(p + hh, 2)}) − f({nm(p)})</>} d={nm(hh)} /> = <Frac n={`${nm(f(p + hh), 4)} − ${par(f(p))}`} d={nm(hh)} /> = {nm(val, 4)}</>, note: 'the smaller h is, the closer this gets to the tangent slope' },
    ])
  }
  const steps: PStep[] = [{ ask: 'IROC at x = ' + nm(p) + ':', choices: numChoices(rng, exact, [[f(p), 'That’s the y-value f(a), not the slope.'], [A * p + B, 'Work out the secant slope with a tiny h; the x² term contributes 2a·x, not a·x.'], [exact + 2 * A, 'Use a tiny interval, like h = 0.001: h = 1 is too rough.']], (x) => nm(x, 2), () => exact + rng.pick([-3, -1, 1, 3])) }]
  return prob(<>Estimate the instantaneous rate of change of f(x) = <PolyT cs={[A, B, C]} /> at x = {nm(p)}. Use a secant with h = 0.001 and round to the nearest whole number.</>, steps, [
    { math: <><Frac n={<>f({nm(p)} + 0.001) − f({nm(p)})</>} d="0.001" /> = {nm(est, 3)}</>, note: 'a very short secant is almost the tangent' },
    { math: <>IROC ≈ {nm(exact)}</>, note: 'as h → 0 the secant slope settles on this value' },
  ], () => (Math.abs(est - exact) < 0.01 ? null : 'estimate wrong'))
}

/* =================== Combining functions =================== */
type Lin = [number, number] // ax + b
function compval(rng: Rng): Problem {
  const f: Lin = [rng.pick([2, 3, -2, 4, -1, 5]), rng.int(-7, 7)]
  const gq = [1, 0, rng.int(-6, 6)] // x² + c
  const F = (x: number) => f[0] * x + f[1]
  const G = poly(gq)
  const x = rng.int(-3, 3)
  const which = rng.pick(['fg', 'gf', 'sum', 'prod'] as const)
  const fx = <>{f[0] === 1 ? '' : f[0] === -1 ? '−' : nm(f[0])}x{f[1] ? (f[1] > 0 ? ` + ${f[1]}` : ` − ${-f[1]}`) : ''}</>
  const defs = <>f(x) = {fx} and g(x) = <PolyT cs={gq} /></>
  let ans: number, label: ReactNode, wrong: [number, string][], work: Line[]
  if (which === 'fg') {
    ans = F(G(x)); label = <>(f ∘ g)({nm(x)})</>
    wrong = [[G(F(x)), 'f ∘ g means f(g(x)): work out g first, then put that into f.'], [F(x) * G(x), '∘ means composition, not multiplication.'], [F(x) + G(x), '∘ means f of g, not f plus g.']]
    work = [{ math: <>g({nm(x)}) = {nm(G(x))}</>, note: 'inside first' }, { math: <>f({nm(G(x))}) = {nm(ans)}</>, note: 'then the outer function' }]
  } else if (which === 'gf') {
    ans = G(F(x)); label = <>g(f({nm(x)}))</>
    wrong = [[F(G(x)), 'Work from the inside out: f first, then g.'], [F(x) * G(x), 'g(f(x)) is a composition, not a product.'], [G(x) + F(x), 'Put the output of f into g.']]
    work = [{ math: <>f({nm(x)}) = {nm(F(x))}</>, note: 'inside first' }, { math: <>g({nm(F(x))}) = {nm(ans)}</>, note: 'then the outer function' }]
  } else if (which === 'sum') {
    ans = F(x) + G(x); label = <>(f + g)({nm(x)})</>
    wrong = [[F(x) - G(x), 'Add the two outputs.'], [F(G(x)), 'f + g adds outputs; it isn’t a composition.'], [F(x) * G(x), 'Add, don’t multiply.']]
    work = [{ math: <>f({nm(x)}) + g({nm(x)}) = {nm(F(x))} + {par(G(x))} = {nm(ans)}</>, note: 'add the outputs at the same x' }]
  } else {
    ans = F(x) * G(x); label = <>(fg)({nm(x)})</>
    wrong = [[F(G(x)), 'fg means f(x) × g(x), not f(g(x)).'], [F(x) + G(x), 'Multiply, don’t add.'], [-ans, 'Check the signs.']]
    work = [{ math: <>f({nm(x)}) × g({nm(x)}) = {nm(F(x))} × {par(G(x))} = {nm(ans)}</>, note: 'multiply the outputs at the same x' }]
  }
  const steps: PStep[] = [{ ask: 'The value:', choices: numChoices(rng, ans, wrong, (v) => nm(v), () => ans + rng.pick([-4, -2, 2, 5])) }]
  return prob(<>Given {defs}, find {label}.</>, steps, work)
}

function compexpr(rng: Rng): Problem {
  const a = rng.pick([2, 3, -2, -1, 4]), b = rng.int(-5, 5) || 1, c = rng.int(-6, 6)
  const gf = rng.chance(0.5) // g(f(x)) = (ax + b)² + c  vs  f(g(x)) = a(x² + c) + b
  const lin = <>{a === -1 ? '−' : nm(a)}x {b > 0 ? '+' : '−'} {Math.abs(b)}</>
  const right = gf ? [a * a, 2 * a * b, b * b + c] : [a, 0, a * c + b]
  const other = gf ? [a, 0, a * c + b] : [a * a, 2 * a * b, b * b + c]
  const key = (cs: number[]) => cs.join(',')
  const opt = (cs: number[], hint?: string) => ({ key: key(cs), content: <PolyT cs={cs} />, hint })
  const steps: PStep[] = [{
    ask: gf ? 'g(f(x)) =' : 'f(g(x)) =',
    choices: choose(rng, opt(right), [
      opt(other, 'That’s the other order: the inside function goes into the outside one.'),
      opt(gf ? [a * a, 0, b * b + c] : [a, 0, c + b], gf ? '(ax + b)² has a middle term: 2abx.' : 'Multiply a into every term of g, including the constant.'),
      opt(gf ? [a, b, c] : [a, b, c], 'Substitute the whole inner function for x.'),
    ]),
  }]
  return prob(<>Given f(x) = {lin} and g(x) = x²{c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''}, find {gf ? 'g(f(x))' : 'f(g(x))'} in simplest form.</>, steps,
    gf
      ? [{ math: <>g(f(x)) = ({lin})²{c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''}</>, note: 'replace x in g with all of f(x)' }, { math: <><PolyT cs={right} /></>, note: 'expand the square (it has a middle term), then collect' }]
      : [{ math: <>f(g(x)) = {nm(a)}(x²{c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''}) {b > 0 ? '+' : '−'} {Math.abs(b)}</>, note: 'replace x in f with all of g(x)' }, { math: <><PolyT cs={right} /></>, note: 'distribute and collect' }],
    () => {
      for (const t of [-2, 0.5, 3]) {
        const want = gf ? (a * t + b) ** 2 + c : a * (t * t + c) + b
        if (Math.abs(poly(right)(t) - want) > 1e-9) return 'composition wrong'
      }
      return null
    },
  )
}

/** ax + b with friendly signs */
const linT = (a: number, b: number) => `${a === 1 ? '' : a === -1 ? '−' : nm(a)}x${b ? (b > 0 ? ` + ${b}` : ` − ${-b}`) : ''}`

/* =================== The domain of a composite =================== */
function compdom(rng: Rng): Problem {
  const type = rng.pick(['root', 'recip', 'recipsq', 'hidden'] as const)
  const r = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6])
  const a = rng.pick([1, 2, 3, -1, -2])
  const c = rng.pick([-4, -3, -1, 2, 5])
  const inner = linT(a, -a * r)
  const all = { key: 'all', content: 'all real numbers' }
  const opt = (content: string, hint: string) => ({ key: content, content, hint })
  let defs: ReactNode, right: string, wrong: { key: string; content: string; hint?: string }[], work: Line[]
  let works: (x: number) => boolean, fog: (x: number) => number
  if (type === 'root') {
    right = `x ${a > 0 ? '≥' : '≤'} ${nm(r)}`
    defs = <>f(x) = <Sqrt>x</Sqrt> and g(x) = {inner}</>
    wrong = [opt(`x ${a > 0 ? '≤' : '≥'} ${nm(r)}`, 'Dividing an inequality by a negative flips the sign; dividing by a positive doesn’t.'), opt('x ≥ 0', 'That is the domain of f alone. Here g(x) goes into the root, not x.'), opt(`x ≥ ${nm(-r)}`, 'Check the sign when you solve for x.'), { ...all, hint: 'A square root can’t take a negative input.' }]
    work = [{ math: <>f(g(x)) = <Sqrt>{inner}</Sqrt></>, note: 'put all of g(x) into f' }, { math: <>{inner} ≥ 0</>, note: 'g takes any x, but its output has to be allowed in the square root' }, { math: <>{right}</>, note: a < 0 ? 'dividing by a negative flips the inequality' : 'solve for x' }]
    works = (x) => (a > 0 ? x >= r : x <= r); fog = (x) => Math.sqrt(a * x - a * r)
  } else if (type === 'recip') {
    right = `x ≠ ${nm(r)}`
    defs = <>f(x) = <Frac n="1" d="x" /> and g(x) = {inner}</>
    wrong = [opt('x ≠ 0', 'That is the domain of f alone. Here g(x) is on the bottom, not x.'), opt(`x ≠ ${nm(-r)}`, 'Check the sign when you solve g(x) = 0.'), opt(`x ≥ ${nm(r)}`, 'Only dividing by 0 is a problem; negatives are fine.'), { ...all, hint: 'You can’t divide by 0: when is g(x) = 0?' }]
    work = [{ math: <>f(g(x)) = <Frac n="1" d={inner} /></>, note: 'put all of g(x) into f' }, { math: <>{inner} ≠ 0, so {right}</>, note: 'the bottom can’t be 0' }]
    works = (x) => x !== r; fog = (x) => 1 / (a * x - a * r)
  } else if (type === 'recipsq') {
    const k = Math.abs(r)
    right = `x ≠ ${k} and x ≠ −${k}`
    defs = <>f(x) = <Frac n="1" d="x" /> and g(x) = x² − {k * k}</>
    wrong = [opt(`x ≠ ${k}`, 'x² = k has two solutions, one positive and one negative.'), opt('x ≠ 0', 'That is the domain of f alone. Here g(x) is on the bottom, not x.'), opt(`x ≥ ${k}`, 'Only dividing by 0 is a problem; negatives are fine.'), { ...all, hint: 'You can’t divide by 0: when is g(x) = 0?' }]
    work = [{ math: <>f(g(x)) = <Frac n="1" d={`x² − ${k * k}`} /></>, note: 'put all of g(x) into f' }, { math: <>x² − {k * k} ≠ 0, so {right}</>, note: `both ${k} and −${k} square to ${k * k}` }]
    works = (x) => Math.abs(x) !== k; fog = (x) => 1 / (x * x - k * k)
  } else {
    // f undoes the root, so the simplified rule hides the restriction
    const under = linT(1, -r)
    right = `x ≥ ${nm(r)}`
    defs = <>f(x) = x² {c > 0 ? '+' : '−'} {Math.abs(c)} and g(x) = <Sqrt>{under}</Sqrt></>
    wrong = [{ ...all, hint: 'The simplified rule accepts everything, but x has to get through the square root first.' }, opt('x ≥ 0', 'What is under the root is not x by itself.'), opt(`x ≥ ${nm(-r)}`, 'Check the sign when you solve for x.'), opt(`x ≠ ${nm(r)}`, 'A square root can take 0, but not a negative.')]
    work = [{ math: <>{under} ≥ 0, so {right}</>, note: 'x goes into g first, and the square root needs 0 or more' }, { math: <>f(g(x)) = <Par><Sqrt>{under}</Sqrt></Par>² {c > 0 ? '+' : '−'} {Math.abs(c)} = {linT(1, c - r)}</>, note: 'the simplified rule looks fine for every x, but the restriction stays' }]
    works = (x) => x >= r; fog = (x) => Math.sqrt(x - r) ** 2 + c
  }
  const steps: PStep[] = [{ ask: 'Domain:', choices: choose(rng, { key: right, content: right }, wrong) }]
  return prob(<>Given {defs}, what is the domain of f(g(x))?</>, steps, work, () => {
    for (let x = -8; x <= 8; x += 0.5) if (Number.isFinite(fog(x)) !== works(x)) return `domain wrong at x = ${x}`
    return null
  })
}

/* =================== Taking a composite apart =================== */
type Part = { key: string; show: (u: ReactNode) => ReactNode; f: (u: number) => number }
function decomp(rng: Rng): Problem {
  const n = rng.pick([3, 4, 5, 6])
  const power = (k: number): Part => ({ key: `p${k}`, show: (u) => <>{u}<sup>{k}</sup></>, f: (u) => u ** k })
  const outers: Part[] = [
    power(n),
    { key: 'root', show: (u) => <Sqrt>{u}</Sqrt>, f: (u) => Math.sqrt(u) },
    { key: 'recip', show: (u) => <Frac n="1" d={u} />, f: (u) => 1 / u },
  ]
  const oi = rng.int(0, 2)
  const outer = outers[oi]
  const a = rng.pick([2, 3, 4, 5]), b = rng.int(1, 9)
  const sq = rng.chance(0.4)
  const text = sq ? `x² + ${b}` : `${a}x + ${b}`
  const inner: Part = { key: 'in', show: () => text, f: (x) => (sq ? x * x + b : a * x + b) }
  const bare: Part = { key: 'bare', show: () => (sq ? 'x²' : `${a}x`), f: (x) => (sq ? x * x : a * x) }
  const add: Part = { key: 'add', show: (u) => <>{u} + {b}</>, f: (u) => u + b }
  const other = outers[(oi + 1) % 3]
  const h = (x: number) => outer.f(inner.f(x))
  const pair = (f: Part, g: Part, hint?: string) => ({ key: `${f.key}|${g.key}`, content: <>f(x) = {f.show('x')}, g(x) = {g.show('x')}</>, hint, at: (x: number) => f.f(g.f(x)) })
  const right = pair(outer, inner)
  const wrong = [
    pair(inner, outer, 'That is the other order. g is the inside function: the step you do first.'),
    pair(outer, bare, `The + ${b} is part of the inside too.`),
    pair(add, { key: 'ob', show: () => outer.show(oi === 0 ? <Par>{bare.show('x')}</Par> : bare.show('x')), f: (x) => outer.f(bare.f(x)) }, `That adds ${b} at the end, but in h it is added on the inside.`),
    pair(other, inner, 'The inside is right. Look again at what is done to it last.'),
  ]
  const steps: PStep[] = [{ ask: 'One pair that works:', choices: choose(rng, right, wrong) }]
  const hx = oi === 0 ? <>({text})<sup>{n}</sup></> : outer.show(text)
  return prob(<>Write h(x) = {hx} as f(g(x)). Which pair works?</>, steps, [
    { math: <>g(x) = {text}</>, note: 'the inside: what you would work out first for a given x' },
    { math: <>f(x) = {outer.show('x')}</>, note: 'the outside: what you do to that result last' },
    { math: <>f(g(x)) = {hx}</>, note: 'check: put g back into f' },
  ], () => {
    const same = (k: (x: number) => number) => [0.5, 1.3, 2].every((x) => Math.abs(k(x) - h(x)) < 1e-9)
    if (!same(right.at)) return 'decomposition wrong'
    return wrong.some((w) => same(w.at)) ? 'a wrong pair also works' : null
  })
}

function evenodd(rng: Rng): Problem {
  const type = rng.pick(['even', 'odd', 'neither'] as const)
  const pows = type === 'even' ? rng.pick([[4, 2, 0], [2, 0], [6, 2], [4, 0]]) : type === 'odd' ? rng.pick([[3, 1], [5, 3], [5, 1], [3]]) : rng.pick([[3, 2], [2, 1], [4, 1], [3, 0], [2, 1, 0]])
  const deg = Math.max(...pows)
  const cs = Array.from({ length: deg + 1 }, (_, i) => (pows.includes(deg - i) ? rng.pick([1, 2, 3, -1, -2, -4, 5]) : 0))
  const f = poly(cs)
  const why: Record<string, string> = { even: 'f(−x) = f(x): symmetric about the y-axis', odd: 'f(−x) = −f(x): rotational symmetry about the origin', neither: 'f(−x) is neither f(x) nor −f(x)' }
  const others = (['even', 'odd', 'neither'] as const).filter((t) => t !== type)
  const wrongs: { key: string; content: string; hint: string }[] = others.map((t) => ({ key: t, content: t, hint: t === 'neither' ? 'Find f(−x): does it match f(x) or −f(x)?' : `${t === 'even' ? 'Even' : 'Odd'} needs ${why[t]}. Check every term, including the constant.` }))
  wrongs.push({ key: 'both', content: 'both even and odd', hint: 'Only f(x) = 0 is both.' })
  const steps: PStep[] = [{ ask: 'The function is', choices: choose(rng, { key: type, content: type }, wrongs) }]
  const negCs = cs.map((c, i) => ((deg - i) % 2 ? -c : c))
  return prob(<>Is this function even, odd, or neither?<Big>f(x) = <PolyT cs={cs} /></Big></>, steps, [
    { math: <>f(−x) = <PolyT cs={negCs} /></>, note: 'odd powers change sign, even powers don’t' },
    { math: <>{type}</>, note: why[type] },
  ], () => {
    const e = [1, 2.5].every((t) => Math.abs(f(-t) - f(t)) < 1e-9), o = [1, 2.5].every((t) => Math.abs(f(-t) + f(t)) < 1e-9)
    return (type === 'even') === e && (type === 'odd') === o ? null : 'parity wrong'
  })
}

export const rateKinds: Kind[] = [
  { id: 'aroc', label: 'Average rate of change', group: 'Rates of change', make: aroc },
  { id: 'iroc', label: 'Instantaneous rate of change', group: 'Rates of change', make: iroc },
  { id: 'compval', label: 'Combine & compose: values', group: 'Combining functions', make: compval },
  { id: 'compexpr', label: 'Composition: expressions', group: 'Combining functions', make: compexpr },
  { id: 'compdom', label: 'Domain of a composite', group: 'Combining functions', make: compdom },
  { id: 'decomp', label: 'Take a composite apart', group: 'Combining functions', make: decomp },
  { id: 'evenodd', label: 'Even, odd or neither', group: 'Combining functions', make: evenodd },
]
