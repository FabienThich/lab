/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, Sqrt } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, Quad, Terms, close, money, nm, numChoices, plus, shift } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'

const nz = (rng: Rng, a: number, b: number, avoid: number[] = []) => {
  for (;;) {
    const v = rng.int(a, b)
    if (v !== 0 && !avoid.includes(v)) return v
  }
}
const coef = (a: number) => (a === 1 ? '' : a === -1 ? '−' : nm(a))
const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: (d: boolean) => ReactNode): Problem => ({
  prompt,
  steps,
  solution,
  visual,
  check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>

/* =================== 1. Domain and range =================== */
type SetT = { op: 'all' | 'ge' | 'le' | 'ne'; v: number }
const setKey = (s: SetT) => `${s.op}:${s.v}`
const SetR = ({ s, x }: { s: SetT; x: string }) =>
  s.op === 'all' ? <>{`{${x} ∈ ℝ}`}</> : <>{`{${x} ∈ ℝ | ${x} ${s.op === 'ge' ? '≥' : s.op === 'le' ? '≤' : '≠'} ${nm(s.v)}}`}</>

function domainRange(rng: Rng): Problem {
  const type = rng.pick(['quad', 'sqrt', 'recip'] as const)
  const a = rng.pick([1, 2, 3, -1, -2, -3])
  const h = nz(rng, -6, 6)
  const k = nz(rng, -6, 6, [h, -h])
  const inside = shift('x', h)
  const eq =
    type === 'quad' ? <>𝑓(x) = {coef(a)}({inside})²{plus(k)}</> : type === 'sqrt' ? <>𝑓(x) = {coef(a)}<Sqrt>{inside}</Sqrt>{plus(k)}</> : <>𝑓(x) = <Frac n={nm(a)} d={inside} />{plus(k)}</>
  const D: SetT = type === 'quad' ? { op: 'all', v: 0 } : type === 'sqrt' ? { op: 'ge', v: h } : { op: 'ne', v: h }
  const R: SetT = type === 'recip' ? { op: 'ne', v: k } : { op: a > 0 ? 'ge' : 'le', v: k }
  const flip = (s: SetT): SetT => ({ ...s, op: s.op === 'ge' ? 'le' : 'ge' })
  const dWrong: [SetT, string][] =
    type === 'quad'
      ? [[{ op: 'ge', v: h }, 'Any number can be squared, so x has no limits.'], [{ op: 'ne', v: h }, 'There is no division here, so nothing is ruled out.'], [{ op: 'ge', v: k }, 'Domain is about x. Any x works in a quadratic.']]
      : type === 'sqrt'
        ? [[{ op: 'ge', v: -h }, `The inside, ${inside}, can’t be negative: ${inside} ≥ 0 gives x ≥ ${nm(h)}.`], [{ op: 'le', v: h }, `The inside must be 0 or more: ${inside} ≥ 0.`], [{ op: 'all', v: 0 }, 'You can’t take the square root of a negative number.']]
        : [[{ op: 'ne', v: -h }, `The bottom is 0 when x = ${nm(h)}.`], [{ op: 'ne', v: k }, 'Domain is about x: which x makes the bottom 0?'], [{ op: 'all', v: 0 }, 'You can’t divide by 0.']]
  const rWrong: [SetT, string][] =
    type === 'recip'
      ? [[{ op: 'ne', v: h }, 'The range is about y: the horizontal asymptote is y = k.'], [{ op: 'ne', v: -k }, `The graph moved ${k > 0 ? 'up' : 'down'} ${Math.abs(k)}.`], [{ op: 'all', v: 0 }, `A fraction with a non-zero top is never 0, so y never equals ${nm(k)}.`]]
      : [
          [flip(R), a > 0 ? 'a is positive, so the graph goes up from its lowest point.' : 'a is negative, so the graph goes down from its highest point.'],
          [{ ...R, v: -k }, `The graph moved ${k > 0 ? 'up' : 'down'} ${Math.abs(k)}, so the turning point has y = ${nm(k)}.`],
          [{ op: R.op, v: h }, 'The range is about y. Use the vertical shift, not the horizontal one.'],
          [{ op: 'all', v: 0 }, `${type === 'quad' ? 'A parabola' : 'A square root graph'} only goes one way from its ${type === 'quad' ? 'vertex' : 'starting point'}.`],
        ]
  const mk = (x: string, list: [SetT, string][]) => list.map(([s, hint]) => ({ key: setKey(s), content: <SetR s={s} x={x} />, hint }))
  const steps: PStep[] = [
    { ask: 'Step 1: the domain', choices: choose(rng, { key: setKey(D), content: <SetR s={D} x="x" /> }, mk('x', dWrong)), show: showLine(<>D: <SetR s={D} x="x" /></>) },
    { ask: 'Step 2: the range', choices: choose(rng, { key: setKey(R), content: <SetR s={R} x="y" /> }, mk('y', rWrong)) },
  ]
  const sol: Line[] =
    type === 'quad'
      ? [
          { math: eq, note: `vertex form: the vertex is (${nm(h)}, ${nm(k)})` },
          { math: <>D: <SetR s={D} x="x" /></>, note: 'every x can be squared' },
          { math: <>R: <SetR s={R} x="y" /></>, note: a > 0 ? 'a > 0: opens up, so y = k is the lowest value' : 'a < 0: opens down, so y = k is the highest value' },
        ]
      : type === 'sqrt'
        ? [
            { math: <>{inside} ≥ 0 → x ≥ {nm(h)}</>, note: 'the inside of a square root can’t be negative' },
            { math: <>D: <SetR s={D} x="x" /></>, note: '' },
            { math: <>R: <SetR s={R} x="y" /></>, note: `the graph starts at (${nm(h)}, ${nm(k)}) and goes ${a > 0 ? 'up' : 'down'}` },
          ]
        : [
            { math: <>{inside} ≠ 0 → x ≠ {nm(h)}</>, note: 'the bottom can’t be 0: vertical asymptote' },
            { math: <>D: <SetR s={D} x="x" /></>, note: '' },
            { math: <>R: <SetR s={R} x="y" /></>, note: `horizontal asymptote y = ${nm(k)}: the fraction is never 0` },
          ]
  return prob(<>Find the domain and range of <Big>{eq}</Big></>, steps, sol)
}

/* =================== 2. Function notation =================== */
function notation(rng: Rng): Problem {
  const a = rng.pick([1, 2, 3, -1, -2]), b = nz(rng, -6, 6), c = rng.int(-9, 9)
  const m = rng.pick([-3, -2, -1, 2, 3, -4])
  const p = rng.pick([1, 2, 3, -1, -2])
  const f = (x: number) => a * x * x + b * x + c
  const val = f(m)
  const shifted: [number, number, number] = [a, 2 * a * p + b, a * p * p + b * p + c]
  const tkey = (t: number[]) => `q:${t.join(',')}`
  const qc = (t: number[], hint?: string): Choice => ({ key: tkey(t), content: <Quad a={t[0]} b={t[1]} c={t[2]} />, hint })
  const steps: PStep[] = [
    {
      ask: <>Step 1: 𝑓({nm(m)}) = …</>,
      choices: numChoices(rng, val, [
        [-a * m * m + b * m + c, `(${nm(m)})² = ${m * m}: square the whole bracket, sign and all.`],
        [a * m * m - b * m + c, `Watch the sign: ${nm(b)} × (${nm(m)}) = ${nm(b * m)}.`],
        [a * 2 * m + b * m + c, 'x² means x × x, not 2x.'],
      ], (x) => nm(x), () => val + rng.pick([-5, -3, 3, 5])),
      show: showLine(<>𝑓({nm(m)}) = {nm(val)}</>),
    },
    {
      ask: <>Step 2: simplify 𝑓({shift('x', -p)})</>,
      choices: choose(rng, qc(shifted), [
        qc([a, b, a * p * p + b * p + c], `(x ${p > 0 ? '+' : '−'} ${Math.abs(p)})² is not x² + ${p * p}: there is a middle term.`),
        qc([a, b, c + p], `𝑓(x ${p > 0 ? '+' : '−'} ${Math.abs(p)}) means replace every x, not add ${Math.abs(p)} at the end.`),
        qc([a, 2 * a * p + b, a * p * p + p + c], `Multiply ${nm(b)} by the whole bracket.`),
      ]),
    },
  ]
  return prob(
    <>Given <Big>𝑓(x) = <Quad a={a} b={b} c={c} /></Big></>,
    steps,
    [
      { math: <>𝑓({nm(m)}) = {nm(a)}({nm(m)})²{plus(b)}({nm(m)}){plus(c)} = {nm(val)}</>, note: 'replace every x with the number, in brackets' },
      { math: <>𝑓({shift('x', -p)}) = {coef(a)}({shift('x', -p)})²{plus(b)}({shift('x', -p)}){plus(c)}</>, note: `replace every x with (${shift('x', -p)})` },
      { math: <>= {coef(a)}(<Quad a={1} b={2 * p} c={p * p} />)<Terms t={[[b, 'x'], [b * p + c, '']]} /></>, note: 'expand the square (it has a middle term)' },
      { math: <>= <Quad a={shifted[0]} b={shifted[1]} c={shifted[2]} /></>, note: 'collect like terms' },
    ],
    () => (close(shifted[0] * 4 + shifted[1] * 2 + shifted[2], f(2 + p)) ? null : 'f(x + p) wrong'),
  )
}

/* =================== 3. Inverses =================== */
function inverse(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const m = rng.pick([2, 3, 4, 5, -2, -3]), b = nz(rng, -9, 9)
    const x0 = rng.int(-4, 6)
    const k = m * x0 + b
    const inv = (x: number) => (x - b) / m
    const key = (g: (x: number) => number) => `f:${[1.7, 2.9].map((x) => g(x).toFixed(5)).join(',')}`
    const ch = (g: (x: number) => number, content: ReactNode, hint?: string): Choice => ({ key: key(g), content, hint })
    const steps: PStep[] = [
      {
        ask: <>Step 1: 𝑓⁻¹(x) = …</>,
        choices: choose(rng, ch(inv, <Frac n={shift('x', b)} d={nm(m)} />), [
          ch((x) => (x + b) / m, <Frac n={shift('x', -b)} d={nm(m)} />, `Undo the steps in reverse: first undo ${plus(b).trim()}, so ${b > 0 ? 'subtract' : 'add'} ${Math.abs(b)}.`),
          ch((x) => m * x - b, <>{coef(m)}x{plus(-b)}</>, `Undo multiplying by ${nm(m)} by dividing.`),
          ch((x) => 1 / (m * x + b), <Frac n="1" d={<>{coef(m)}x{plus(b)}</>} />, '𝑓⁻¹ means the inverse function, not 1 over 𝑓(x).'),
        ]),
        show: showLine(<>𝑓⁻¹(x) = <Frac n={shift('x', b)} d={nm(m)} /></>),
      },
      {
        ask: <>Step 2: 𝑓⁻¹({nm(k)}) = …</>,
        choices: numChoices(rng, x0, [
          [m * k + b, `That’s 𝑓(${nm(k)}). Use the inverse.`],
          [(k + b) / m, 'Check the sign in the inverse.'],
          [1 / k, '𝑓⁻¹ is not the reciprocal.'],
        ], (x) => nm(x)),
      },
    ]
    return prob(
      <>Use the function <Big>𝑓(x) = {coef(m)}x{plus(b)}</Big></>,
      steps,
      [
        { math: <>y = {coef(m)}x{plus(b)}</>, note: 'write y for 𝑓(x)' },
        { math: <>x = {coef(m)}y{plus(b)}</>, note: 'switch x and y' },
        { math: <>{shift('x', b)} = {coef(m)}y</>, note: `${b > 0 ? 'subtract' : 'add'} ${Math.abs(b)}` },
        { math: <>𝑓⁻¹(x) = <Frac n={shift('x', b)} d={nm(m)} /></>, note: `divide by ${nm(m)}` },
        { math: <>𝑓⁻¹({nm(k)}) = <Frac n={`${nm(k)}${plus(-b)}`} d={nm(m)} /> = {nm(x0)}</>, note: `check: 𝑓(${nm(x0)}) = ${nm(k)} ✓` },
      ],
      () => (close(inv(m * 3 + b), 3) && close(inv(k), x0) ? null : 'inverse wrong'),
    )
  }
  const a = rng.pick([1, 2, 3]), h = nz(rng, -5, 5), k = nz(rng, -6, 6, [h])
  const f = (x: number) => a * (x - h) ** 2 + k
  const inv = (x: number, sh = h, sk = k, sg = 1) => sh + sg * Math.sqrt((x - sk) / a)
  const root = (sk: number) => (a === 1 ? <Sqrt>{shift('x', sk)}</Sqrt> : <Sqrt><Frac n={shift('x', sk)} d={a} /></Sqrt>)
  const R = (sh: number, sk: number, sg: string) => <>{sh === 0 ? (sg === '−' ? '−' : '') : <>{nm(sh)} {sg} </>}{root(sk)}</>
  const key = (g: (x: number) => number) => `f:${[k + 1.3, k + 4.1].map((x) => g(x).toFixed(5)).join(',')}`
  const steps: PStep[] = [
    {
      ask: <>Step 1: 𝑓⁻¹(x) = …</>,
      choices: choose(rng, { key: key((x) => inv(x)), content: R(h, k, '+') }, [
        { key: key((x) => inv(x, h, k, -1)), content: R(h, k, '−'), hint: `The domain x ≥ ${nm(h)} is the right half of the parabola, so the inverse gives values ≥ ${nm(h)}: use +√.` },
        { key: key((x) => inv(x, h, -k)), content: R(h, -k, '+'), hint: `Undo ${plus(k).trim()} first: ${k > 0 ? 'subtract' : 'add'} ${Math.abs(k)}.` },
        { key: key((x) => inv(x, -h, k)), content: R(-h, k, '+'), hint: `Undo (x ${h > 0 ? '−' : '+'} ${Math.abs(h)}) last: ${h > 0 ? 'add' : 'subtract'} ${Math.abs(h)}.` },
      ]),
      show: showLine(<>𝑓⁻¹(x) = {R(h, k, '+')}</>),
    },
    {
      ask: 'Step 2: the domain of 𝑓⁻¹',
      choices: choose(rng, { key: 'ge:k', content: `{x ∈ ℝ | x ≥ ${nm(k)}}` }, [
        { key: 'ge:h', content: `{x ∈ ℝ | x ≥ ${nm(h)}}`, hint: 'The domain of 𝑓⁻¹ is the range of 𝑓.' },
        { key: 'le:k', content: `{x ∈ ℝ | x ≤ ${nm(k)}}`, hint: `The inside of the root must be 0 or more: x ${k > 0 ? '−' : '+'} ${Math.abs(k)} ≥ 0.` },
        { key: 'all', content: '{x ∈ ℝ}', hint: 'There is a square root, so some x are not allowed.' },
      ]),
    },
  ]
  return prob(
    <>Use the function <Big>𝑓(x) = {coef(a)}({shift('x', h)})²{plus(k)}, x ≥ {nm(h)}</Big></>,
    steps,
    [
      { math: <>x = {coef(a)}({shift('y', h)})²{plus(k)}</>, note: 'switch x and y' },
      { math: <>{a === 1 ? '' : <Frac n={shift('x', k)} d={a} />}{a === 1 ? shift('x', k) : ''} = ({shift('y', h)})²</>, note: `${k > 0 ? 'subtract' : 'add'} ${Math.abs(k)}${a > 1 ? `, divide by ${a}` : ''}` },
      { math: <>{shift('y', h)} = {root(k)}</>, note: 'square root: + only, because the original x ≥ h' },
      { math: <>𝑓⁻¹(x) = {R(h, k, '+')}</>, note: `domain x ≥ ${nm(k)} (the range of 𝑓)` },
    ],
    () => (close(f(inv(k + 2.5)), k + 2.5) && inv(k + 2.5) >= h ? null : 'inverse wrong'),
  )
}

/* =================== 4. Transformations =================== */
function transform(rng: Rng): Problem {
  const a = rng.pick([2, 3, -1, -2, -3, 4])
  const k = rng.pick([2, 3, -1, -2, 4])
  const d = nz(rng, -5, 5), c = nz(rng, -6, 6)
  const p = k * nz(rng, -3, 3), q = nz(rng, -4, 5)
  const img = (sx: (x: number) => number, sy: (y: number) => number) => [sx(p), sy(q)]
  const X = (x: number) => x / k + d, Y = (y: number) => a * y + c
  const xR = (kk: number, dd: number) => (
    <>
      {Math.abs(kk) === 1 ? (kk < 0 ? '−x' : 'x') : <>{kk < 0 ? '−' : ''}<Frac n="x" d={Math.abs(kk)} /></>}
      {plus(dd)}
    </>
  )
  const rule = (x: ReactNode, y: ReactNode) => <>(x, y) → ({x}, {y})</>
  const yR = (aa: number, cc: number) => <>{coef(aa)}y{plus(cc)}</>
  const pk = (pt: number[]) => `p:${pt.map((v) => v.toFixed(4)).join(',')}`
  const ptR = (pt: number[]) => `(${nm(pt[0])}, ${nm(pt[1])})`
  const right = img(X, Y)
  // descriptions
  const part = (aa: number, kk: number, dd: number, cc: number, swapH = false, swapRef = false): ReactNode[] => {
    const out: ReactNode[] = []
    if (Math.abs(aa) !== 1) out.push(<>vertical stretch by a factor of {Math.abs(aa)}</>)
    if (aa < 0) out.push(swapRef ? 'reflection in the y-axis' : 'reflection in the x-axis')
    if (Math.abs(kk) !== 1) out.push(swapH ? <>horizontal stretch by a factor of {Math.abs(kk)}</> : <>horizontal compression by a factor of <Frac n="1" d={Math.abs(kk)} /></>)
    if (kk < 0) out.push(swapRef ? 'reflection in the x-axis' : 'reflection in the y-axis')
    out.push(<>{Math.abs(dd)} {dd > 0 ? 'right' : 'left'}</>, <>{Math.abs(cc)} {cc > 0 ? 'up' : 'down'}</>)
    return out
  }
  const join = (ps: ReactNode[]) => ps.map((x, i) => <span key={i}>{i > 0 && ', '}{x}</span>)
  const desc: Choice[] = []
  if (Math.abs(k) !== 1) desc.push({ key: 'h', content: <span className="text-base">{join(part(a, k, d, c, true))}</span>, hint: `k = ${Math.abs(k)} squeezes the graph horizontally: compression by a factor of 1 over ${Math.abs(k)}.` })
  if (a < 0 || k < 0) desc.push({ key: 'r', content: <span className="text-base">{join(part(a, k, d, c, false, true))}</span>, hint: 'A negative a flips over the x-axis; a negative k flips over the y-axis.' })
  desc.push({ key: 'd', content: <span className="text-base">{join(part(a, k, -d, c))}</span>, hint: `x ${d > 0 ? '−' : '+'} ${Math.abs(d)} inside the brackets moves the graph ${d > 0 ? 'right' : 'left'}.` })
  desc.push({ key: 'c', content: <span className="text-base">{join(part(a, k, d, -c))}</span>, hint: `${plus(c).trim()} outside moves the graph ${c > 0 ? 'up' : 'down'}.` })
  const eq = <>y = {coef(a)}𝑓({k === -1 ? '−' : nm(k)}({shift('x', d)})){plus(c)}</>
  const steps: PStep[] = [
    {
      ask: 'Step 1: describe the transformations',
      choices: choose(rng, { key: 'ok', content: <span className="text-base">{join(part(a, k, d, c))}</span> }, desc),
      show: <div className="text-muted">{join(part(a, k, d, c))}</div>,
    },
    {
      ask: 'Step 2: the mapping rule',
      choices: choose(rng, { key: pk(right), content: rule(xR(k, d), yR(a, c)) }, [
        { key: pk(img((x) => k * x + d, Y)), content: rule(<>{nm(k)}x{plus(d)}</>, yR(a, c)), hint: `A horizontal factor of ${nm(k)} divides x by ${nm(k)}.` },
        { key: pk(img((x) => x / k - d, Y)), content: rule(xR(k, -d), yR(a, c)), hint: `x ${d > 0 ? '−' : '+'} ${Math.abs(d)} moves ${d > 0 ? 'right' : 'left'}: ${d > 0 ? 'add' : 'subtract'} ${Math.abs(d)}.` },
        { key: pk(img(X, (y) => a * (y + c))), content: rule(xR(k, d), <>{coef(a)}(y{plus(c)})</>), hint: 'Stretch or reflect first, then shift: ay + c.' },
      ]),
      show: showLine(rule(xR(k, d), yR(a, c))),
    },
    {
      ask: <>Step 3: the image of ({nm(p)}, {nm(q)})</>,
      choices: choose(rng, { key: pk(right), content: ptR(right) }, [
        { key: pk(img((x) => k * x + d, Y)), content: ptR(img((x) => k * x + d, Y)), hint: `Divide x by ${nm(k)}, don’t multiply.` },
        { key: pk(img((x) => x / k - d, Y)), content: ptR(img((x) => x / k - d, Y)), hint: 'Check the direction of the horizontal shift.' },
        { key: pk(img(X, (y) => a * (y + c))), content: ptR(img(X, (y) => a * (y + c))), hint: 'Multiply y by a first, then add c.' },
      ]),
    },
  ]
  return prob(
    <>The point ({nm(p)}, {nm(q)}) is on the graph of y = 𝑓(x). The graph is transformed to <Big>{eq}</Big></>,
    steps,
    [
      { math: eq, note: <>a = {nm(a)}, k = {nm(k)}, d = {nm(d)}, c = {nm(c)}</> },
      { math: join(part(a, k, d, c)), note: 'a and c act on y (vertical); k and d act on x (horizontal, and backwards)' },
      { math: rule(xR(k, d), yR(a, c)), note: 'x: divide by k, then add d. y: multiply by a, then add c.' },
      { math: <>({nm(p)}, {nm(q)}) → {ptR(right)}</>, note: `x: ${nm(p)} divided by ${nm(k)}${plus(d)} = ${nm(right[0])}; y: ${nm(a)} × ${nm(q)}${plus(c)} = ${nm(right[1])}` },
    ],
  )
}

/* =================== 5. Max / min word problems =================== */
function quadMax(rng: Rng): Problem {
  const ctx = rng.pick(['rev', 'ball', 'fence'] as const)
  if (ctx === 'rev') {
    const p0 = rng.pick([8, 10, 12, 15, 20]), m = rng.pick([2, 4, 5, 10]), xs = rng.int(2, 8)
    const n0 = m * (2 * xs + p0)
    const best = p0 + xs, maxR = m * best * best
    const rk = (t: string) => `r:${t}`
    const steps: PStep[] = [
      {
        ask: 'Step 1: revenue R(x) for x one-dollar increases',
        choices: choose(rng, { key: rk('ok'), content: <>R(x) = ({p0} + x)({n0} − {m}x)</> }, [
          { key: rk('a'), content: <>R(x) = ({p0} − x)({n0} + {m}x)</>, hint: 'The price goes up and the number sold goes down.' },
          { key: rk('b'), content: <>R(x) = ({p0} + x)({n0} − x)</>, hint: `Each increase loses ${m} people, so ${m}x people in total.` },
          { key: rk('c'), content: <>R(x) = {p0 * n0} − {m}x</>, hint: 'Revenue = price × number sold, and both change.' },
        ]),
        show: showLine(<>R(x) = ({p0} + x)({n0} − {m}x)</>),
      },
      {
        ask: 'Step 2: the price that gives the most revenue',
        choices: numChoices(rng, best, [
          [xs, `That’s the number of increases. The price is ${p0} + x.`],
          [n0 / m, 'That’s where the revenue drops to 0. The best x is halfway between the zeros.'],
          [p0 - xs, 'The price goes up.'],
        ], (x) => `$${nm(x)}`, () => best + rng.pick([-2, -1, 1, 2, 3])),
        show: showLine(<>best price ${best}</>),
      },
      {
        ask: 'Step 3: the maximum revenue',
        choices: numChoices(rng, maxR, [
          [p0 * n0, 'That’s today’s revenue, before any increase.'],
          [best * n0, `At the new price fewer people buy: ${n0} − ${m * xs}.`],
          [m * xs * xs, 'Substitute the best x into R(x).'],
        ], money),
      },
    ]
    return prob(
      <>A theatre sells {n0} tickets a night at ${p0} each. For every $1 increase in price, {m} fewer tickets are sold. What price gives the most revenue, and what is that revenue?</>,
      steps,
      [
        { math: <>R(x) = ({p0} + x)({n0} − {m}x)</>, note: 'revenue = price × tickets, x = number of $1 increases' },
        { math: <>zeros: x = −{p0} and x = {n0 / m}</>, note: 'set each bracket to 0' },
        { math: <>x = <Frac n={`−${p0} + ${n0 / m}`} d="2" /> = {xs}</>, note: 'the vertex is halfway between the zeros' },
        { math: <>price = {p0} + {xs} = ${best}</>, note: '' },
        { math: <>R({xs}) = ({best})({n0 - m * xs}) = {money(maxR)}</>, note: 'maximum revenue' },
      ],
      () => (close(best * (n0 - m * xs), maxR) ? null : 'revenue wrong'),
    )
  }
  if (ctx === 'ball') {
    const v = rng.pick([10, 20, 30, 40]), h0 = rng.pick([0, 5, 10, 15, 20, 25]), ts = v / 10
    const hmax = h0 + 5 * ts * ts
    const form = (tt: number, hh: number, sg: string) => <>ℎ(t) = −5(t {sg} {tt})²{plus(hh)}</>
    const steps: PStep[] = [
      {
        ask: 'Step 1: complete the square',
        choices: choose(rng, { key: `${ts}:${hmax}:−`, content: form(ts, hmax, '−') }, [
          { key: `${ts}:${hmax}:+`, content: form(ts, hmax, '+'), hint: 'Check the sign: −5(t − h)² has its vertex at t = h, a positive time.' },
          { key: `${ts}:${h0 - 5 * ts * ts}:−`, content: form(ts, h0 - 5 * ts * ts, '−'), hint: 'When you factor −5 out, the term you add inside is worth −5 times as much: add it back with the opposite sign.' },
          { key: `${2 * ts}:${hmax}:−`, content: form(2 * ts, hmax, '−'), hint: `Factor −5 out first: t² − ${2 * ts}t, then take half of ${2 * ts}.` },
        ]),
        show: showLine(form(ts, hmax, '−')),
      },
      {
        ask: 'Step 2: the maximum height',
        choices: numChoices(rng, hmax, [[h0 - 5 * ts * ts, 'Check the sign of the constant.'], [v * ts, 'Use the vertex form.'], [h0, 'That’s the starting height.']], (x) => `${nm(x)} m`, () => hmax + rng.pick([-10, -5, 5, 10])),
      },
      {
        ask: 'Step 3: when it reaches that height',
        choices: numChoices(rng, ts, [[2 * ts, `That’s when it’s back at ${h0} m.`], [v, 'Use the vertex: t is the number in the bracket.'], [ts + 1, 'Use the vertex form.']], (x) => `${nm(x)} s`, () => ts + rng.pick([-1, 1, 2])),
      },
    ]
    return prob(
      <>A ball is thrown upward. Its height in metres after t seconds is <Big>ℎ(t) = −5t²{plus(v)}t{plus(h0)}</Big>Find the maximum height and when it happens.</>,
      steps,
      [
        { math: <>ℎ(t) = −5(t² − {2 * ts}t){plus(h0)}</>, note: 'factor −5 from the t terms' },
        { math: <>ℎ(t) = −5(t² − {2 * ts}t + {ts * ts} − {ts * ts}){plus(h0)}</>, note: `half of ${2 * ts} is ${ts}; add and subtract ${ts}² = ${ts * ts}` },
        { math: <>ℎ(t) = −5(t − {ts})² + {5 * ts * ts}{plus(h0)}</>, note: `move −${ts * ts} out: −5 × (−${ts * ts}) = +${5 * ts * ts}` },
        { math: form(ts, hmax, '−'), note: `vertex (${ts}, ${nm(hmax)}): highest point ${nm(hmax)} m at ${ts} s` },
      ],
      () => (close(-5 * ts * ts + v * ts + h0, hmax) ? null : 'max height wrong'),
    )
  }
  const L = rng.pick([40, 60, 80, 100, 120, 160, 200])
  const w = L / 4, len = L / 2, A = (L * L) / 8
  const steps: PStep[] = [
    {
      ask: 'Step 1: the area A(x), where x is the width (the two sides touching the wall)',
      choices: choose(rng, { key: 'ok', content: <>A(x) = x({L} − 2x)</> }, [
        { key: 'a', content: <>A(x) = x({L} − x)</>, hint: 'There are two widths, so the length is what’s left: L − 2x.' },
        { key: 'b', content: <>A(x) = x({L / 2} − x)</>, hint: 'That would be fencing all four sides. The wall is the fourth side.' },
        { key: 'c', content: <>A(x) = 2x({L} − x)</>, hint: 'Area = width × length. The length is L − 2x.' },
      ]),
      show: showLine(<>A(x) = x({L} − 2x)</>),
    },
    {
      ask: 'Step 2: the best dimensions',
      choices: choose(rng, { key: 'ok', content: <>{w} m by {len} m</> }, [
        { key: 'sq', content: <>{w} m by {w} m</>, hint: 'The wall side is free, so the best shape isn’t a square.' },
        { key: 'th', content: <>{nm(L / 3, 1)} m by {nm(L / 3, 1)} m</>, hint: 'Find the vertex of A(x): halfway between the zeros 0 and L over 2.' },
        { key: 'half', content: <>{len} m by {len} m</>, hint: `That uses ${len * 3} m of fence.` },
      ]),
      show: showLine(<>{w} m by {len} m</>),
    },
    {
      ask: 'Step 3: the maximum area',
      choices: numChoices(rng, A, [[(L * L) / 16, 'That’s the square answer. Use x = L over 4 in A(x).'], [(L * L) / 4, `Check: ${w} × ${len}.`], [w * w, 'Area = width × length.']], (x) => `${nm(x)} m²`),
    },
  ]
  return prob(
    <>A farmer has {L} m of fence to make a rectangular pen against a long wall (the wall is one side). Find the dimensions that give the largest area.</>,
    steps,
    [
      { math: <>length = {L} − 2x</>, note: 'two widths and one length use all the fence' },
      { math: <>A(x) = x({L} − 2x)</>, note: 'zeros at x = 0 and x = ' + L / 2 },
      { math: <>x = <Frac n={`0 + ${L / 2}`} d="2" /> = {w}</>, note: 'the vertex is halfway between the zeros' },
      { math: <>{w} m by {L} − 2({w}) = {len} m</>, note: '' },
      { math: <>A = {w} × {len} = {A} m²</>, note: 'maximum area' },
    ],
    () => (close(w * (L - 2 * w), A) ? null : 'area wrong'),
  )
}

/* =================== 6. Line and parabola =================== */
function lineParabola(rng: Rng): Problem {
  const a = rng.pick([1, 1, 2, -1])
  const m = nz(rng, -4, 4), c0 = rng.int(-6, 8)
  if (rng.chance(0.55)) {
    const target = rng.pick([0, 1, 2])
    const B = a === 2 ? 4 * nz(rng, -2, 2) : 2 * nz(rng, -3, 3)
    const Ct = (B * B) / (4 * a) // the C that makes D = 0
    const C = target === 1 ? Ct : target === 2 ? Ct - a * rng.int(1, 6) : Ct + a * rng.int(1, 6)
    const b = B + m, k = c0 - C
    const D = B * B - 4 * a * C
    const tk = (t: number[]) => `q:${t.join(',')}`
    const steps: PStep[] = [
      {
        ask: 'Step 1: set them equal and move everything to one side',
        choices: choose(rng, { key: tk([a, B, C]), content: <><Quad a={a} b={B} c={C} /> = 0</> }, [
          { key: tk([a, b + m, c0 + k]), content: <><Quad a={a} b={b + m} c={c0 + k} /> = 0</>, hint: 'Subtract the line from both sides: the x term and the constant both get subtracted.' },
          { key: tk([a, B, c0 + k]), content: <><Quad a={a} b={B} c={c0 + k} /> = 0</>, hint: `Subtract the constant too: ${nm(c0)} − (${nm(k)}).` },
          { key: tk([a, b + m, C]), content: <><Quad a={a} b={b + m} c={C} /> = 0</>, hint: `Subtract ${nm(m)}x from both sides.` },
          { key: tk([a, B, -C]), content: <><Quad a={a} b={B} c={-C} /> = 0</>, hint: `Constant: ${nm(c0)} − (${nm(k)}) = ${nm(C)}.` },
          { key: tk([a, -B, C]), content: <><Quad a={a} b={-B} c={C} /> = 0</>, hint: `x term: ${nm(b)}x − (${nm(m)}x) = ${nm(B)}x.` },
        ]),
        show: showLine(<><Quad a={a} b={B} c={C} /> = 0</>),
      },
      {
        ask: 'Step 2: the discriminant b² − 4ac',
        choices: numChoices(rng, D, [[B * B + 4 * a * C, 'It’s b² minus 4ac.'], [B - 4 * a * C, 'Square b first.'], [-(B * B) - 4 * a * C, `(${nm(B)})² = ${B * B} is positive.`]], (x) => nm(x), () => D + rng.pick([-8, -4, 4, 8])),
        show: showLine(<>D = {nm(D)}</>),
      },
      {
        ask: 'Step 3: how many points of intersection?',
        choices: choose(rng, { key: `${target}`, content: ['no points', '1 point (the line is tangent)', '2 points'][target] }, [0, 1, 2].filter((t) => t !== target).map((t) => ({ key: `${t}`, content: ['no points', '1 point (the line is tangent)', '2 points'][t], hint: 'D > 0: two points; D = 0: one point; D < 0: none.' }))),
      },
    ]
    return prob(
      <>How many times does the line y = {coef(m)}x{plus(k)} meet the parabola <Big>y = <Quad a={a} b={b} c={c0} /></Big></>,
      steps,
      [
        { math: <><Quad a={a} b={b} c={c0} /> = {coef(m)}x{plus(k)}</>, note: 'where they meet, the y-values are equal' },
        { math: <><Quad a={a} b={B} c={C} /> = 0</>, note: 'move everything to one side' },
        { math: <>D = ({nm(B)})² − 4({nm(a)})({nm(C)}) = {nm(D)}</>, note: 'the discriminant says how many solutions, without solving' },
        { math: <>{['D < 0: no points', 'D = 0: 1 point (tangent)', 'D > 0: 2 points'][target]}</>, note: '' },
      ],
      () => (Math.sign(D) === target - 1 ? null : 'count wrong'),
    )
  }
  const B = 2 * nz(rng, -4, 4), b = B + m
  const k = c0 - (B * B) / 4
  const steps: PStep[] = [
    {
      ask: 'Step 1: set them equal',
      choices: choose(rng, { key: 'ok', content: <><Quad a={1} b={B} c={c0} /> − k = 0</> }, [
        { key: 'a', content: <><Quad a={1} b={b + m} c={c0} /> − k = 0</>, hint: `Subtract ${nm(m)}x from both sides.` },
        { key: 'b', content: <><Quad a={1} b={B} c={c0} /> + k = 0</>, hint: 'Moving k to the left makes it −k.' },
        { key: 'c', content: <><Quad a={1} b={b} c={c0} /> = 0</>, hint: 'Move the whole line to the left side.' },
      ]),
      show: showLine(<><Quad a={1} b={B} c={c0} /> − k = 0</>),
    },
    {
      ask: <>Step 2: k = … (exactly one point means D = 0)</>,
      choices: numChoices(rng, k, [[c0 + (B * B) / 4, 'Solve carefully: the constant term is c₀ − k.'], [c0 - B * B, 'b² − 4ac: here a = 1, so 4ac = 4(c − k).'], [c0 - B / 2, 'Square b.']], (x) => nm(x), () => k + rng.pick([-3, -2, 2, 3])),
    },
  ]
  return prob(
    <>Find k so that the line y = {coef(m)}x + k touches the parabola at exactly one point: <Big>y = <Quad a={1} b={b} c={c0} /></Big></>,
    steps,
    [
      { math: <><Quad a={1} b={B} c={c0} /> − k = 0</>, note: 'set equal, move everything left' },
      { math: <>({nm(B)})² − 4(1)({nm(c0)} − k) = 0</>, note: 'one point of contact: D = 0' },
      { math: <>{B * B} − {4 * c0 < 0 ? `(${nm(4 * c0)})` : 4 * c0} + 4k = 0</>, note: 'expand' },
      { math: <>k = {nm(k)}</>, note: 'solve' },
    ],
    () => (close(B * B - 4 * (c0 - k), 0) ? null : 'k wrong'),
  )
}

/* =================== 7. Rational expressions =================== */
const F2 = ({ r }: { r: number[] }) => <>{r.map((v, i) => <Lin2 key={i} k={v} />)}</>
/** (x − k): k is the value that makes the factor 0, so <Lin2 k={-a} /> is (x + a) */
const lin2Text = (k: number) => `(${shift('x', k)})`
const Lin2 = ({ k }: { k: number }) => <>{lin2Text(k)}</>
/** reads a drawn factor "(x − 4)" / "(x + 3)" back as a number, to prove the picture matches the restrictions */
const zeroOfDrawn = (k: number) => {
  const m = lin2Text(k).match(/^\(x(?: ([−+]) (\d+))?\)$/)
  if (!m) return NaN
  return m[1] ? (m[1] === '−' ? 1 : -1) * Number(m[2]) : 0
}
const drawnMatches = (drawnKs: number[], restrictions: number[]) =>
  restrictions.every((v) => drawnKs.some((k) => zeroOfDrawn(k) === v)) && drawnKs.every((k) => restrictions.includes(zeroOfDrawn(k)))
    ? null
    : 'drawn factors don’t match the restrictions'
const restr = (vals: number[]) => `x ≠ ${[...new Set(vals)].sort((p, q) => p - q).map((v) => nm(v)).join(', ')}`
const rkey = (vals: number[]) => `r:${[...new Set(vals)].sort((p, q) => p - q).join(',')}`

function rational(rng: Rng): Problem {
  const filler = (): Choice => {
    const u = nz(rng, -6, 6), w = nz(rng, -6, 6, [u])
    return { key: `fill:${u},${w}`, content: <Frac n={<Lin2 k={-u} />} d={<Lin2 k={-w} />} />, hint: 'Factor everything first, then work with whole factors.' }
  }
  const variant = rng.pick(['simp', 'div', 'add'] as const)
  const pickDistinct = (n: number) => {
    const out: number[] = []
    while (out.length < n) {
      const v = nz(rng, -6, 6)
      if (!out.includes(v) && !out.includes(-v)) out.push(v)
    }
    return out
  }
  if (variant === 'simp') {
    const [a, b, c] = pickDistinct(3) // (x + a)(x + b) over (x + a)(x + c)
    const ek = (g: (x: number) => number) => `e:${[1.3, 2.7].map((x) => g(x).toFixed(5)).join(',')}`
    const steps: PStep[] = [
      {
        ask: 'Step 1: simplify',
        choices: choose(rng, { key: ek((x) => (x + b) / (x + c)), content: <Frac n={<Lin2 k={-b} />} d={<Lin2 k={-c} />} /> }, [
          { key: ek((x) => (x - b) / (x - c)), content: <Frac n={<Lin2 k={b} />} d={<Lin2 k={c} />} />, hint: 'Check your factoring: expand the brackets to get back the original.' },
          { key: ek((x) => (x + c) / (x + b)), content: <Frac n={<Lin2 k={-c} />} d={<Lin2 k={-b} />} />, hint: 'Keep the top on top.' },
          { key: ek(() => (a + b) / (a + c)), content: <Frac n={nm(a + b)} d={nm(a + c)} />, hint: 'You can only cancel factors (things multiplied), not terms (things added). Factor first.' },
        ], filler),
        show: showLine(<Frac n={<Lin2 k={-b} />} d={<Lin2 k={-c} />} />),
      },
      {
        ask: 'Step 2: the restrictions',
        choices: choose(rng, { key: rkey([-a, -c]), content: restr([-a, -c]) }, [
          { key: rkey([-c]), content: restr([-c]), hint: `Restrictions come from the original bottom, before cancelling: x ≠ ${nm(-a)} too.` },
          { key: rkey([a, c]), content: restr([a, c]), hint: 'Set each factor of the bottom equal to 0.' },
          { key: rkey([-a, -b, -c]), content: restr([-a, -b, -c]), hint: 'Only the bottom can’t be 0. The top can.' },
        ]),
      },
    ]
    return prob(
      <>Simplify and state the restrictions: <Big><Frac n={<Quad a={1} b={a + b} c={a * b} />} d={<Quad a={1} b={a + c} c={a * c} />} /></Big></>,
      steps,
      [
        { math: <Frac n={<F2 r={[-a, -b]} />} d={<F2 r={[-a, -c]} />} />, note: 'factor the top and the bottom' },
        { math: restr([-a, -c]), note: 'restrictions: every factor of the bottom, before cancelling' },
        { math: <><Frac n={<Lin2 k={-b} />} d={<Lin2 k={-c} />} />, {restr([-a, -c])}</>, note: `cancel the common factor (${shift('x', -a)})` },
      ],
      () => drawnMatches([-a, -c], [-a, -c]) ?? (close((1.7 + a) * (1.7 + c), 1.7 * 1.7 + (a + c) * 1.7 + a * c) ? null : 'bottom factoring wrong'),
    )
  }
  if (variant === 'div') {
    const [a, b, c, d] = pickDistinct(4) // (x+a)/(x+b) ÷ (x+c)/(x+d)
    const ek = (g: (x: number) => number) => `e:${[1.3, 2.7].map((x) => g(x).toFixed(5)).join(',')}`
    const right = (x: number) => ((x + a) * (x + d)) / ((x + b) * (x + c))
    const steps: PStep[] = [
      {
        ask: 'Step 1: simplify',
        choices: choose(rng, { key: ek(right), content: <Frac n={<F2 r={[-a, -d]} />} d={<F2 r={[-b, -c]} />} /> }, [
          { key: ek((x) => ((x + a) * (x + c)) / ((x + b) * (x + d))), content: <Frac n={<F2 r={[-a, -c]} />} d={<F2 r={[-b, -d]} />} />, hint: 'Dividing means multiplying by the reciprocal: flip the second fraction.' },
          { key: ek((x) => ((x + b) * (x + c)) / ((x + a) * (x + d))), content: <Frac n={<F2 r={[-b, -c]} />} d={<F2 r={[-a, -d]} />} />, hint: 'Flip only the second fraction.' },
          { key: ek((x) => (x + a) / (x + d)), content: <Frac n={<Lin2 k={-a} />} d={<Lin2 k={-d} />} />, hint: 'Nothing cancels here: the factors are all different.' },
        ], filler),
        show: showLine(<Frac n={<F2 r={[-a, -d]} />} d={<F2 r={[-b, -c]} />} />),
      },
      {
        ask: 'Step 2: the restrictions',
        choices: choose(rng, { key: rkey([-b, -c, -d]), content: restr([-b, -c, -d]) }, [
          { key: rkey([-b, -c]), content: restr([-b, -c]), hint: `x ≠ ${nm(-d)} too: it was on the bottom of the original second fraction.` },
          { key: rkey([-b, -d]), content: restr([-b, -d]), hint: `x ≠ ${nm(-c)} too: after flipping, (${shift('x', -c)}) is on the bottom.` },
          { key: rkey([b, c, d]), content: restr([b, c, d]), hint: 'Set each factor equal to 0: the sign flips.' },
        ]),
      },
    ]
    return prob(
      <>Simplify and state the restrictions: <Big><Frac n={<Lin2 k={-a} />} d={<Lin2 k={-b} />} /> ÷ <Frac n={<Lin2 k={-c} />} d={<Lin2 k={-d} />} /></Big></>,
      steps,
      [
        { math: <><Frac n={<Lin2 k={-a} />} d={<Lin2 k={-b} />} /> × <Frac n={<Lin2 k={-d} />} d={<Lin2 k={-c} />} /></>, note: 'multiply by the reciprocal' },
        { math: <Frac n={<F2 r={[-a, -d]} />} d={<F2 r={[-b, -c]} />} />, note: 'multiply across' },
        { math: restr([-b, -c, -d]), note: 'every bottom that ever appeared, including the flipped one' },
      ],
      () => drawnMatches([-b, -c, -d], [-b, -c, -d]) ?? (close(right(2.2), ((2.2 + a) / (2.2 + b)) / ((2.2 + c) / (2.2 + d))) ? null : 'division wrong'),
    )
  }
  const [a, b] = pickDistinct(2)
  const p = nz(rng, -5, 6), q = nz(rng, -5, 6, [-p])
  const top = [p + q, p * b + q * a]
  const tkey = (t: number[]) => `t:${t.join(',')}`
  const steps: PStep[] = [
    {
      ask: 'Step 1: add',
      choices: choose(rng, { key: tkey(top), content: <Frac n={<Terms t={[[top[0], 'x'], [top[1], '']]} />} d={<F2 r={[-a, -b]} />} /> }, [
        { key: tkey([p + q, p * a + q * b]), content: <Frac n={<Terms t={[[p + q, 'x'], [p * a + q * b, '']]} />} d={<F2 r={[-a, -b]} />} />, hint: `Multiply each top by the other bottom: ${nm(p)}(${shift('x', -b)}).` },
        { key: 'den', content: <Frac n={nm(p + q)} d={<Terms t={[[2, 'x'], [a + b, '']]} />} />, hint: 'Never add the bottoms. Use a common denominator.' },
        { key: tkey([p + q, p + q]), content: <Frac n={<Terms t={[[p + q, 'x'], [p + q, '']]} />} d={<F2 r={[-a, -b]} />} />, hint: 'Multiply each top by the whole other bottom.' },
      ], filler),
      show: showLine(<Frac n={<Terms t={[[top[0], 'x'], [top[1], '']]} />} d={<F2 r={[-a, -b]} />} />),
    },
    {
      ask: 'Step 2: the restrictions',
      choices: choose(rng, { key: rkey([-a, -b]), content: restr([-a, -b]) }, [
        { key: rkey([a, b]), content: restr([a, b]), hint: 'Set each factor equal to 0.' },
        { key: rkey([-a]), content: restr([-a]), hint: 'Both bottoms give a restriction.' },
        { key: rkey([0]), content: restr([0]), hint: 'Which x makes a bottom 0?' },
      ]),
    },
  ]
  return prob(
    <>Simplify and state the restrictions: <Big><Frac n={nm(p)} d={<Terms t={[[1, 'x'], [a, '']]} />} /> {q < 0 ? '−' : '+'} <Frac n={Math.abs(q)} d={<Terms t={[[1, 'x'], [b, '']]} />} /></Big></>,
    steps,
    [
      { math: <Frac n={<>{nm(p)}({shift('x', -b)}) + {q < 0 ? `(${nm(q)})` : nm(q)}({shift('x', -a)})</>} d={<F2 r={[-a, -b]} />} />, note: 'common denominator: multiply each top by the other bottom' },
      { math: <Frac n={<Terms t={[[top[0], 'x'], [top[1], '']]} />} d={<F2 r={[-a, -b]} />} />, note: 'expand and collect' },
      { math: restr([-a, -b]), note: 'neither bottom can be 0' },
    ],
    () => drawnMatches([-a, -b], [-a, -b]) ?? (close((top[0] * 1.9 + top[1]) / ((1.9 + a) * (1.9 + b)), p / (1.9 + a) + q / (1.9 + b)) ? null : 'sum wrong'),
  )
}

/* =================== 8. Radicals =================== */
const Rad = ({ k, r }: { k: number; r: number }) => <>{r === 1 ? nm(k) : <>{Math.abs(k) === 1 ? (k < 0 ? '−' : '') : nm(k)}√{r}</>}</>
function radicals(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const b = rng.pick([2, 3, 5, 6, 7])
    let cs: number[], ss: number[], T: number
    do {
      cs = [nz(rng, -4, 5), nz(rng, -4, 5), nz(rng, -4, 5)]
      ss = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3)
      T = cs[0] * ss[0] + cs[1] * ss[1] + cs[2] * ss[2]
    } while (T === 0 || ss.every((s) => s === 1))
    const terms = cs.map((c, i) => [c, ss[i] * ss[i] * b] as const)
    const ExprR = ({ list }: { list: (readonly [number, number])[] }) => (
      <>
        {list.map(([c, r], i) => (
          <span key={i}>
            {i === 0 ? (c < 0 ? '−' : '') : c < 0 ? ' − ' : ' + '}
            {Math.abs(c) === 1 ? '' : Math.abs(c)}√{r}
          </span>
        ))}
      </>
    )
    const simp = cs.map((c, i) => [c * ss[i], b] as const)
    const sumC = cs.reduce((s, c) => s + c, 0)
    const steps: PStep[] = [
      {
        ask: 'Step 1: simplify each radical',
        choices: choose(rng, { key: 's:' + simp.map((x) => x[0]).join(','), content: <ExprR list={simp} /> }, [
          { key: 's:' + ss.join(','), content: <ExprR list={ss.map((s) => [s, b] as const)} />, hint: 'Multiply the number outside by the root you pulled out.' },
          { key: 's:' + cs.map((c, i) => c * ss[i] * ss[i]).join(','), content: <ExprR list={cs.map((c, i) => [c * ss[i] * ss[i], b] as const)} />, hint: <><Sqrt>{ss[0] * ss[0]} × {b}</Sqrt> = {ss[0]}√{b}: the square root of the perfect square comes out.</> },
          { key: 's:half', content: <ExprR list={cs.map((c, i) => [c * ss[i], ss[i] * b] as const)} />, hint: 'Pull out the largest perfect square factor completely.' },
        ]),
        show: showLine(<ExprR list={simp} />),
      },
      {
        ask: 'Step 2: combine',
        choices: choose(rng, { key: `t:${T}`, content: <Rad k={T} r={b} /> }, [
          { key: `t:${sumC}`, content: <Rad k={sumC} r={b} />, hint: 'Simplify each radical before adding.' },
          { key: `t:${-T}`, content: <Rad k={-T} r={b} />, hint: 'Check the signs as you combine.' },
          { key: `t:${T}:3`, content: <Rad k={T} r={3 * b} />, hint: 'Like radicals add like like terms: 2√3 + 4√3 = 6√3. The root doesn’t change.' },
        ]),
      },
    ]
    return prob(
      <>Simplify: <Big><ExprR list={terms} /></Big></>,
      steps,
      [
        ...terms.map(([c, r], i) => ({ math: <>{nm(c)}√{r} = {nm(c)}<Sqrt>{ss[i] * ss[i]} × {b}</Sqrt> = <Rad k={c * ss[i]} r={b} /></>, note: `${ss[i] * ss[i]} is a perfect square` })),
        { math: <><ExprR list={simp} /> = <Rad k={T} r={b} /></>, note: `like radicals: add the numbers in front of √${b}` },
      ],
      () => (close(terms.reduce((s, [c, r]) => s + c * Math.sqrt(r), 0), T * Math.sqrt(b)) ? null : 'radical sum wrong'),
    )
  }
  const r = rng.pick([2, 3, 5, 7]), a = nz(rng, -5, 5), b = nz(rng, -4, 4), c = nz(rng, -5, 5), d = nz(rng, -4, 4)
  const A = a * c + b * d * r, B = a * d + b * c
  const pair = (x: number, y: number) => <Terms t={[[x, ''], [y, `√${r}`]]} />
  const steps: PStep[] = [
    {
      ask: 'Expand and simplify',
      choices: choose(rng, { key: `${A},${B}`, content: pair(A, B) }, [
        { key: `${a * c + b * d},${B}`, content: pair(a * c + b * d, B), hint: `√${r} × √${r} = ${r}, not 1.` },
        { key: `${A},${a * d - b * c}`, content: pair(A, a * d - b * c), hint: 'Check the signs of the two middle products.' },
        { key: `${a * c},${b * d * r}`, content: pair(a * c, b * d * r), hint: 'There are four products, not two: first, outer, inner, last.' },
      ]),
    },
  ]
  const bin = (x: number, y: number) => <>(<Terms t={[[x, ''], [y, `√${r}`]]} />)</>
  return prob(
    <>Expand and simplify: <Big>{bin(a, b)}{bin(c, d)}</Big></>,
    steps,
    [
      { math: <>{nm(a * c)}{plus(a * d)}√{r}{plus(b * c)}√{r}{plus(b * d)}√{r * r}</>, note: 'four products (FOIL)' },
      { math: <>{nm(a * c)}{plus(a * d)}√{r}{plus(b * c)}√{r}{plus(b * d * r)}</>, note: `√${r} × √${r} = ${r}` },
      { math: pair(A, B), note: 'collect: numbers together, √ terms together' },
    ],
    () => (close((a + b * Math.sqrt(r)) * (c + d * Math.sqrt(r)), A + B * Math.sqrt(r)) ? null : 'expansion wrong'),
  )
}

export const functionKinds: Kind[] = [
  { id: 'domrange', test: 'all', label: 'Domain & range', group: 'Functions', make: domainRange },
  { id: 'notation', test: 'all', label: 'Function notation', group: 'Functions', make: notation },
  { id: 'inverse', test: 'all', label: 'Inverses', group: 'Functions', make: inverse },
  { id: 'transform', label: 'Transformations', group: 'Functions', make: transform },
  { id: 'quadmax', test: [1], label: 'Max / min word problems', group: 'Quadratics', make: quadMax },
  { id: 'linepar', label: 'Line meets parabola', group: 'Quadratics', make: lineParabola },
  { id: 'rational', test: 'all', label: 'Rational expressions', group: 'Algebra', make: rational },
  { id: 'radicals', label: 'Radicals', group: 'Algebra', make: radicals },
]
