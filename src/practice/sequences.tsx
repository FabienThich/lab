/* oxlint-disable react/only-export-components -- question data files: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum } from '../components/ui'
import type { Rng } from '../lib/rng'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from './types'

/* ---------- numbers and notation ---------- */
type Rat = { n: number; d: number }
const rv = (r: Rat) => r.n / r.d
const SUBS = '₀₁₂₃₄₅₆₇₈₉'
const subN = (n: number) => String(n).split('').map((c) => SUBS[+c]).join('')
const supN = (n: number) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')
const t = (n: number | string) => <>t{typeof n === 'number' ? subN(n) : n}</>
const num = (x: number) => (x < 0 ? `−${-x}` : `${x}`)
const RatR = ({ r }: { r: Rat }) => (r.d === 1 ? <>{num(r.n)}</> : <FracNum n={r.n} d={r.d} />)
const termsR = (vals: number[]) => vals.map(num).join(', ') + ', …'
const vkey = (vals: number[]) => vals.map((x) => x.toFixed(4)).join(',')
const M = ({ children }: { children: ReactNode }) => <span className="math text-xl">{children}</span>

/* ---------- the sequence itself ---------- */
type Seq = { fam: 'a'; a: number; d: number } | { fam: 'g'; a: number; r: Rat }
const termOf = (s: Seq, n: number) => (s.fam === 'a' ? s.a + (n - 1) * s.d : s.a * rv(s.r) ** (n - 1))
const first = (s: Seq, k = 5) => Array.from({ length: k }, (_, i) => termOf(s, i + 1))

/* ---------- recursive rules (also used for the pattern rule in words) ---------- */
type Rec = { t1: number; op: 'add' | 'mul'; k: Rat }
const recVals = (r: Rec, k = 6) => {
  const out = [r.t1]
  while (out.length < k) out.push(r.op === 'add' ? out[out.length - 1] + rv(r.k) : out[out.length - 1] * rv(r.k))
  return out
}
const recOf = (s: Seq): Rec => (s.fam === 'a' ? { t1: s.a, op: 'add', k: { n: s.d, d: 1 } } : { t1: s.a, op: 'mul', k: s.r })
function RecR({ r }: { r: Rec }) {
  const step =
    r.op === 'add' ? (
      <>{t('ₙ₋₁')} {rv(r.k) < 0 ? '−' : '+'} {Math.abs(rv(r.k))}</>
    ) : (
      <>{r.k.d === 1 && r.k.n > 0 ? r.k.n : <>(<RatR r={r.k} />)</>}{t('ₙ₋₁')}</>
    )
  return (
    <>
      {t(1)} = {num(r.t1)}, &nbsp;{t('ₙ')} = {step}
    </>
  )
}
function words(r: Rec): string {
  const k = rv(r.k)
  const how =
    r.op === 'add'
      ? k < 0 ? `subtract ${-k}` : `add ${k}`
      : r.k.n === 1 ? `divide by ${r.k.d}` : `multiply by ${num(r.k.n)}`
  return `Start at ${num(r.t1)} and ${how} each time.`
}

/* ---------- explicit formulas ---------- */
type Exp = { t: 'lin'; m: number; c: number } | { t: 'exp'; a: number; r: Rat; sh: 0 | 1 | 2 }
const expVal = (e: Exp, n: number) => (e.t === 'lin' ? e.m * n + e.c : e.a * rv(e.r) ** (n - e.sh))
const expVals = (e: Exp, k = 6) => Array.from({ length: k }, (_, i) => expVal(e, i + 1))
const expOf = (s: Seq): Exp => (s.fam === 'a' ? { t: 'lin', m: s.d, c: s.a - s.d } : { t: 'exp', a: s.a, r: s.r, sh: 1 })
const SUP = ['ⁿ', 'ⁿ⁻¹', 'ⁿ⁻²']
function ExpR({ e }: { e: Exp }) {
  if (e.t === 'lin') {
    const m = e.m === 1 ? 'n' : e.m === -1 ? '−n' : `${num(e.m)}n`
    const c = e.c === 0 ? '' : e.c < 0 ? ` − ${-e.c}` : ` + ${e.c}`
    return <>{t('ₙ')} = {m}{c}</>
  }
  const simple = e.r.d === 1 && e.r.n > 0
  const base = simple && e.a === 1 ? <>{e.r.n}</> : <>(<RatR r={e.r} />)</>
  return (
    <>
      {t('ₙ')} = {e.a === 1 ? '' : e.a === -1 ? '−' : num(e.a)}
      {base}
      {SUP[e.sh]}
    </>
  )
}

/* ---------- the animated bar picture ---------- */
function Bars({ vals, op, done }: { vals: number[]; op: string | string[]; done: boolean }) {
  const max = Math.max(...vals.map(Math.abs), 1)
  const anyNeg = vals.some((v) => v < 0)
  const base = anyNeg ? 105 : 175
  const H = anyNeg ? 70 : 140
  const W = 300 / vals.length
  return (
    <svg viewBox="0 0 300 230">
      <line x1={0} y1={base} x2={300} y2={base} stroke="var(--color-line)" />
      {vals.map((v, i) => {
        const h = Math.max(2, (Math.abs(v) / max) * H)
        const x = i * W + W * 0.2
        const y = v >= 0 ? base - h : base
        const label = Number.isInteger(v) ? num(v) : v.toFixed(2)
        return (
          <g key={i}>
            <rect
              x={x} y={y} width={W * 0.6} height={h} rx={4}
              fill={v >= 0 ? 'var(--color-side-a)' : 'var(--color-hi)'}
              className={v >= 0 ? 'anim-grow' : 'anim-grow-down'}
              style={{ animationDelay: `${i * 0.18}s` }}
            />
            <text x={x + W * 0.3} y={v >= 0 ? y - 6 : y + h + 15} textAnchor="middle" fontSize={label.length > 5 ? 11 : 14} fontWeight={700} fill="var(--color-ink)" className="anim-rise" style={{ animationDelay: `${i * 0.18 + 0.3}s` }}>
              {label}
            </text>
            <text x={x + W * 0.3} y={225} textAnchor="middle" fontSize={13} fill="var(--color-muted)">
              t{subN(i + 1)}
            </text>
            {done && i > 0 && (
              <text x={i * W} y={anyNeg ? 16 : 22} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-b)" className="anim-pop" style={{ animationDelay: `${i * 0.25}s` }}>
                {Array.isArray(op) ? op[i - 1] : op}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
const opLabel = (s: Seq) =>
  s.fam === 'a' ? (s.d < 0 ? `−${-s.d}` : `+${s.d}`) : s.r.n === 1 ? `÷${s.r.d}` : s.r.n < 0 ? `×(−${-s.r.n})` : `×${s.r.n}`
const barsFor = (s: Seq, k = 5) => (done: boolean) => <Bars vals={first(s, k)} op={opLabel(s)} done={done} />

/* ---------- random sequences ---------- */
function randArith(rng: Rng): Seq {
  for (;;) {
    const a = rng.int(-12, 25), d = rng.pick([-9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12])
    if (a !== 0 && a !== d && a !== -d) return { fam: 'a', a, d }
  }
}
function randGeo(rng: Rng, allowHalf = true): Seq {
  const r = rng.pick<Rat>([{ n: 2, d: 1 }, { n: 3, d: 1 }, { n: -2, d: 1 }, { n: 4, d: 1 }, { n: -3, d: 1 }, { n: 5, d: 1 }, ...(allowHalf ? [{ n: 1, d: 2 }] : [])])
  const a = r.d === 2 ? rng.pick([32, 48, 64, 80, 96, 112]) : Math.abs(r.n) >= 4 ? rng.int(2, 4) : rng.int(2, 7)
  return { fam: 'g', a, r }
}

/* ---------- wrong answers, each checked against the real sequence ---------- */
function wrongRecs(s: Seq): [Rec, string][] {
  if (s.fam === 'a')
    return [
      [{ t1: s.d, op: 'add', k: { n: s.a, d: 1 } }, 'The first term and the common difference are switched.'],
      [{ t1: s.a, op: 'mul', k: { n: s.d, d: 1 } }, 'This sequence adds the same amount each time; it doesn’t multiply.'],
      [{ t1: s.a, op: 'add', k: { n: -s.d, d: 1 } }, 'Check the sign of the common difference: is the sequence going up or down?'],
      [{ t1: s.a + s.d, op: 'add', k: { n: s.d, d: 1 } }, 'That starts at the second term.'],
    ]
  const inv: Rat = s.r.n === 1 ? { n: s.r.d, d: 1 } : { n: 1, d: Math.abs(s.r.n) }
  return [
    [{ t1: rv(s.r), op: 'mul', k: { n: s.a, d: 1 } }, 'The first term and the common ratio are switched.'],
    [{ t1: s.a, op: 'add', k: s.r.d === 1 ? s.r : { n: -s.a / 2, d: 1 } }, 'Each term is a multiple of the one before; this sequence multiplies, it doesn’t add.'],
    [{ t1: s.a, op: 'mul', k: inv }, 'Divide a term by the one before it: t₂ divided by t₁.'],
    [{ t1: s.a * rv(s.r), op: 'mul', k: s.r }, 'That starts at the second term.'],
    [{ t1: s.a, op: 'mul', k: { n: -s.r.n, d: s.r.d } }, 'Check the sign of the ratio: do the terms switch between + and −?'],
  ]
}
function wrongExps(s: Seq): [Exp, string][] {
  if (s.fam === 'a')
    return [
      [{ t: 'lin', m: s.d, c: s.a }, 'Put n = 1: you should get the first term. Use tₙ = a + (n − 1)d and expand carefully.'],
      [{ t: 'lin', m: s.a, c: s.d }, 'The number in front of n is the common difference d.'],
      [{ t: 'lin', m: s.d, c: s.a + s.d }, 'a + (n − 1)d = dn + a − d, so subtract d.'],
      [{ t: 'exp', a: s.a, r: { n: s.d, d: 1 }, sh: 1 }, 'That’s geometric. This sequence adds the same amount each time.'],
    ]
  return [
    [{ t: 'exp', a: s.a, r: s.r, sh: 0 }, 'Put n = 1: you should get the first term. The exponent is n − 1.'],
    [{ t: 'exp', a: rv(s.r), r: { n: s.a, d: 1 }, sh: 1 }, 'tₙ = a × rⁿ⁻¹: the first term goes in front, the ratio in the bracket.'],
    [{ t: 'lin', m: rv(s.r), c: s.a - rv(s.r) }, 'That’s arithmetic (it adds). This sequence multiplies each time.'],
    [{ t: 'exp', a: s.a, r: s.r, sh: 2 }, 'Put n = 1: you should get the first term. The exponent is n − 1.'],
  ]
}
const butGives = (vals: number[], real: number[]) => (
  <>
    {' '}It gives {termsR(vals.slice(0, 4))} but the sequence is {termsR(real.slice(0, 4))}
  </>
)

function patternStep(rng: Rng, s: Seq): PStep {
  const real = first(s, 6)
  const right = recOf(s)
  const wrong = wrongRecs(s).filter(([r]) => vkey(recVals(r)) !== vkey(real))
  return {
    ask: 'Step 1: the pattern rule in words:',
    choices: choose(rng, { key: vkey(real), content: words(right) }, wrong.map(([r, h]) => ({ key: vkey(recVals(r)), content: words(r), hint: <>{h}{butGives(recVals(r), real)}</> }))),
    show: <div className="text-lg text-muted">{words(right)}</div>,
  }
}
function recStep(rng: Rng, s: Seq, ask: ReactNode): PStep {
  const real = first(s, 6)
  const right = recOf(s)
  const wrong = wrongRecs(s).filter(([r]) => vkey(recVals(r)) !== vkey(real))
  return {
    ask,
    choices: choose(rng, { key: vkey(real), content: <RecR r={right} /> }, wrong.map(([r, h]) => ({ key: vkey(recVals(r)), content: <RecR r={r} />, hint: <>{h}{butGives(recVals(r), real)}</> }))),
    show: <div className="math text-lg text-muted"><RecR r={right} /></div>,
  }
}
function expStep(rng: Rng, s: Seq, ask: ReactNode): PStep {
  const real = first(s, 6)
  const right = expOf(s)
  const wrong = wrongExps(s).filter(([e]) => vkey(expVals(e)) !== vkey(real))
  return {
    ask,
    choices: choose(rng, { key: vkey(real), content: <ExpR e={right} /> }, wrong.map(([e, h]) => ({ key: vkey(expVals(e)), content: <ExpR e={e} />, hint: <>{h}{butGives(expVals(e), real)}</> }))),
    show: <div className="math text-lg text-muted"><ExpR e={right} /></div>,
  }
}

/** The worked derivation of the explicit formula. */
function explicitLines(s: Seq): Line[] {
  const v = first(s, 4)
  if (s.fam === 'a') {
    const c = s.a - s.d
    return [
      { math: <>{termsR(v)}</>, note: <>each term is {s.d < 0 ? `${-s.d} less` : `${s.d} more`} than the last: arithmetic, a = {num(s.a)}, d = {num(s.d)}</> },
      { math: <>{t('ₙ')} = a + (n − 1)d</>, note: <>start at a, then add d, n − 1 times (to reach {t(5)} you add d four times)</> },
      { math: <>{t('ₙ')} = {num(s.a)} + (n − 1)({num(s.d)})</>, note: 'substitute' },
      { math: <>{t('ₙ')} = {num(s.a)} {s.d < 0 ? '−' : '+'} {Math.abs(s.d)}n {s.d < 0 ? '+' : '−'} {Math.abs(s.d)}</>, note: 'expand' },
      { math: <ExpR e={{ t: 'lin', m: s.d, c }} />, note: 'collect the numbers' },
      { math: <>check: {t(1)} = {num(s.d)}(1) {c < 0 ? '−' : '+'} {Math.abs(c)} = {num(s.a)} ✓</>, note: 'always test n = 1' },
    ]
  }
  return [
    { math: <>{termsR(v)}</>, note: <>each term is the last one {s.r.n === 1 ? <>divided by {s.r.d}</> : <>times {num(s.r.n)}</>}: geometric, a = {num(s.a)}, r = <RatR r={s.r} /></> },
    { math: <>{t('ₙ')} = a × rⁿ⁻¹</>, note: <>start at a, then multiply by r, n − 1 times (to reach {t(5)} you multiply four times)</> },
    { math: <ExpR e={expOf(s)} />, note: 'substitute' },
    { math: <>check: {t(1)} = {num(s.a)} × (<RatR r={s.r} />)⁰ = {num(s.a)} ✓</>, note: 'always test n = 1 (anything to the power 0 is 1)' },
  ]
}
const recLines = (s: Seq): Line[] => [
  { math: <><RecR r={recOf(s)} /></>, note: s.fam === 'a' ? 'recursive: say where to start, and how to get each term from the one before (add d)' : 'recursive: say where to start, and how to get each term from the one before (multiply by r)' },
]
const sameAll = (s: Seq) => () => {
  const real = first(s, 6)
  if (vkey(recVals(recOf(s))) !== vkey(real)) return 'recursive formula does not match'
  if (vkey(expVals(expOf(s))) !== vkey(real)) return 'explicit formula does not match'
  return null
}
const showSeq = (s: Seq) => <span className="math my-3 block text-2xl tracking-wide">{termsR(first(s, 4))}</span>

/* ---------- 1. all three rules ---------- */
function rules(rng: Rng, s: Seq): Problem {
  const steps = [patternStep(rng, s), recStep(rng, s, 'Step 2: the recursive formula:'), expStep(rng, s, <>Step 3: the explicit formula (the general term {t('ₙ')}):</>)]
  return {
    prompt: <>Here is a sequence: {showSeq(s)} Find its pattern rule, its recursive formula and its explicit formula.</>,
    steps,
    solution: [{ math: <>{words(recOf(s))}</>, note: 'pattern rule' }, ...recLines(s), ...explicitLines(s)],
    visual: barsFor(s),
    check: () => checkChoices(steps) ?? sameAll(s)(),
  }
}

/* ---------- 2. term lists (for conversions) ---------- */
function termsStep(rng: Rng, s: Seq, from: 'rec' | 'exp'): PStep {
  const real = first(s, 4)
  const wrongLists: [number[], string][] = [
    ...(from === 'exp'
      ? [[[0, 1, 2, 3].map((n) => expVal(expOf(s), n)), 'Sequences start at n = 1, not n = 0.'] as [number[], string]]
      : []),
    ...(from === 'rec' ? wrongRecs(s).map(([r, h]) => [recVals(r, 4), h] as [number[], string]) : wrongExps(s).map(([e, h]) => [expVals(e, 4), h] as [number[], string])),
  ]
  return {
    ask: <>Step 1: the first four terms:</>,
    choices: choose(rng, { key: vkey(real), content: termsR(real) }, wrongLists.filter(([l]) => l.every(Number.isFinite)).map(([l, h]) => ({ key: vkey(l), content: termsR(l), hint: <>Substitute n = 1, 2, 3, 4. {from === 'exp' && h.startsWith('Seq') ? h : ''}</> }))),
    show: <div className="math text-lg text-muted">{termsR(real)}</div>,
  }
}
function recToExp(rng: Rng, s: Seq): Problem {
  const steps = [termsStep(rng, s, 'rec'), expStep(rng, s, 'Step 2: the explicit formula:')]
  return {
    prompt: <>A sequence has the recursive formula<span className="math my-3 block text-2xl"><RecR r={recOf(s)} /></span>Find its explicit formula.</>,
    steps,
    solution: [{ math: <RecR r={recOf(s)} />, note: 'start at t₁, then apply the rule again and again' }, ...explicitLines(s)],
    visual: barsFor(s),
    check: () => checkChoices(steps) ?? sameAll(s)(),
  }
}
function expToRec(rng: Rng, s: Seq): Problem {
  const steps = [termsStep(rng, s, 'exp'), recStep(rng, s, 'Step 2: the recursive formula:')]
  const v = first(s, 4)
  return {
    prompt: <>A sequence has the explicit formula<span className="math my-3 block text-2xl"><ExpR e={expOf(s)} /></span>Find its recursive formula.</>,
    steps,
    solution: [
      { math: <>{t(1)} = {num(v[0])}, {t(2)} = {num(v[1])}, {t(3)} = {num(v[2])}, {t(4)} = {num(v[3])}</>, note: 'substitute n = 1, 2, 3, 4' },
      { math: s.fam === 'a' ? <>{num(v[1])} − {num(v[0])} = {num(s.d)}</> : <>{num(v[1])} ÷ {num(v[0])} = <RatR r={s.r} /></>, note: s.fam === 'a' ? 'the same difference every time (it’s the number in front of n)' : 'the same ratio every time (it’s the number being raised to the power)' },
      ...recLines(s),
    ],
    visual: barsFor(s),
    check: () => checkChoices(steps) ?? sameAll(s)(),
  }
}

/* ---------- 3. find a far-away term ---------- */
function farTerm(rng: Rng, s: Seq): Problem {
  const N = s.fam === 'a' ? rng.int(12, 60) : rng.int(6, 9)
  const val = termOf(s, N)
  const wrongVals: [number, string][] =
    s.fam === 'a'
      ? [[s.a + N * s.d, `There are only ${N - 1} jumps from t₁ to t${subN(N)}: use n − 1.`], [N * s.d, 'Use the whole formula, including the constant.'], [val + s.d, 'Check n − 1: count the jumps.'], [s.a * N, 'This sequence adds d each time; it doesn’t multiply a by n.']]
      : [[s.a * rv(s.r) ** N, 'The exponent is n − 1, not n.'], [s.a * rv(s.r) ** (N - 2), 'The exponent is n − 1.'], [s.a * rv(s.r) * (N - 1), 'rⁿ⁻¹ is a power, not r × (n − 1).'], [-val, 'Check the sign: a negative ratio to an even power is positive.']]
  const steps = [
    expStep(rng, s, <>Step 1: find the explicit formula.</>),
    {
      ask: <>Step 2: {t(N)} = …</>,
      choices: choose(
        rng,
        { key: `v${val}`, content: num(val) },
        wrongVals.filter(([w]) => w !== val).map(([w, h]) => ({ key: `v${w}`, content: num(w), hint: h })),
      ),
    },
  ]
  const e = expOf(s)
  return {
    prompt: <>For the sequence {showSeq(s)} find <M>{t(N)}</M>.</>,
    steps,
    solution: [
      ...explicitLines(s),
      {
        math: e.t === 'lin' ? <>{t(N)} = {num(e.m)}({N}) {e.c < 0 ? '−' : '+'} {Math.abs(e.c)} = {num(val)}</> : <>{t(N)} = {num(e.a)}(<RatR r={e.r} />){supN(N - 1)} = {num(val)}</>,
        note: `substitute n = ${N}`,
      },
    ],
    visual: barsFor(s),
    check: () => checkChoices(steps) ?? sameAll(s)() ?? (Math.abs(expVal(e, N) - val) < 1e-9 ? null : 'far term wrong'),
  }
}

/* ---------- 4. which term is it? ---------- */
function whichTerm(rng: Rng): Problem {
  const s = randArith(rng) as Extract<Seq, { fam: 'a' }>
  const N = rng.int(15, 90)
  const x = termOf(s, N)
  const c = s.a - s.d
  const wrongN: [number, string][] = [
    [N - 1, 'Close! Solve dn + c = value exactly: don’t forget to move the constant before dividing.'],
    [N + 1, 'Check your arithmetic: substitute your n back into the formula.'],
    [Math.round(x / s.d), 'Move the constant to the other side before you divide by d.'],
    [N + 2, 'Substitute your answer back into the formula to check.'],
    [N - 2, 'Substitute your answer back into the formula to check.'],
  ]
  const steps: PStep[] = [
    expStep(rng, s, 'Step 1: the explicit formula:'),
    { ask: <>Step 2: {num(x)} is term number…</>, choices: choose(rng, { key: `n${N}`, content: <>n = {N}</> }, wrongN.filter(([w]) => w !== N && w > 0).map(([w, h]) => ({ key: `n${w}`, content: <>n = {w}</>, hint: h }))) },
  ]
  return {
    prompt: <>In the sequence {showSeq(s)} which term is <M>{num(x)}</M>?</>,
    steps,
    solution: [
      ...explicitLines(s),
      { math: <>{num(s.d)}n {c < 0 ? '−' : '+'} {Math.abs(c)} = {num(x)}</>, note: 'set the formula equal to the value' },
      { math: <>{num(s.d)}n = {num(x - c)}</>, note: c === 0 ? 'nothing to move' : `${c < 0 ? 'add' : 'subtract'} ${Math.abs(c)} on both sides` },
      { math: <>n = <Frac n={num(x - c)} d={num(s.d)} /> = {N}</>, note: `divide by ${num(s.d)}` },
      { math: <>{num(x)} is {t(N)}</>, note: 'a whole number, so it really is in the sequence' },
    ],
    visual: barsFor(s),
    check: () => checkChoices(steps) ?? (s.d * N + c === x ? null : 'wrong n'),
  }
}

/* ---------- 5. arithmetic, geometric or neither? ---------- */
function classify(rng: Rng): Problem {
  const type = rng.pick(['a', 'g', 'n'] as const)
  let vals: number[]
  let seq: Seq | null = null
  if (type === 'a') { do seq = randArith(rng); while (first(seq).includes(0)); vals = first(seq) }
  else if (type === 'g') { seq = randGeo(rng); vals = first(seq) }
  else {
    const c = rng.int(1, 9)
    vals = rng.pick([
      () => [1, 2, 3, 4, 5].map((n) => n * n + c),
      () => [1, 2, 3, 4, 5].map((n) => (n * (n + 1)) / 2 + c),
      () => [1, 2, 3, 4, 5].map((n) => 2 ** n + c),
      () => [1, 2, 3, 4, 5].map((n) => c * n * n),
    ])()
  }
  const diffs = vals.slice(1).map((v, i) => v - vals[i])
  const d = diffs[0]
  const rat = { n: vals[1], d: vals[0] }
  const ratios = vals.slice(1).map((v, i) => <span key={i}>{i > 0 && ', '}<FracNum n={v} d={vals[i]} /></span>)
  const diffR = diffs.map(num).join(', ')
  const steps: PStep[] = [
    {
      ask: 'This sequence is…',
      choices: choose(rng, { key: type, content: type === 'a' ? <>arithmetic, d = {num(d)}</> : type === 'g' ? <>geometric, r = <FracNum n={rat.n} d={rat.d} /></> : <>neither</> }, [
        { key: 'a', content: <>arithmetic, d = {num(d)}</>, hint: <>Arithmetic needs the same difference every time. The differences are {diffR}.</> },
        { key: 'g', content: <>geometric, r = <FracNum n={rat.n} d={rat.d} /></>, hint: <>Geometric needs the same ratio every time. The ratios are {ratios}.</> },
        { key: 'n', content: <>neither</>, hint: type === 'a' ? <>Look at the differences: {diffR}.</> : <>Look at the ratios: {ratios}.</> },
      ]),
    },
  ]
  return {
    prompt: <>Is this sequence arithmetic, geometric, or neither?<span className="math my-3 block text-2xl tracking-wide">{termsR(vals)}</span></>,
    steps,
    solution: [
      { math: <>differences: {diffR}</>, note: type === 'a' ? 'all the same: arithmetic' : 'not all the same' },
      { math: <>ratios: {ratios}</>, note: type === 'g' ? 'all the same: geometric' : 'not all the same' },
      ...(type === 'n' ? [{ math: <>neither</>, note: 'no common difference and no common ratio' }] : []),
    ],
    visual: seq ? barsFor(seq) : (done: boolean) => <Bars vals={vals} op="?" done={done} />,
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      const sameD = diffs.every((x) => x === d)
      const sameR = vals.slice(1).every((v, i) => Math.abs(v / vals[i] - vals[1] / vals[0]) < 1e-12)
      if ((type === 'a') !== sameD || (type === 'g') !== sameR || (type === 'n' && (sameD || sameR))) return 'misclassified'
      return null
    },
  }
}


/* ---------- 4. quadratic and other sequences ---------- */
/** k·sym as a term: lead = first term (no leading +) */
const term = (k: number, sym: string, lead: boolean) => {
  if (k === 0) return ''
  const abs = Math.abs(k)
  const body = sym ? (abs === 1 ? sym : `${abs}${sym}`) : `${abs}`
  return lead ? `${k < 0 ? '−' : ''}${body}` : `${k < 0 ? ' − ' : ' + '}${body}`
}
/** an² + bn + c in textbook form, like "2n² − 3n + 1" */
const polyT = (a: number, b: number, c: number) => {
  const parts = ([[a, 'n²'], [b, 'n'], [c, '']] as [number, string][]).filter(([k]) => k !== 0)
  return parts.length ? parts.map(([k, sym], i) => term(k, sym, i === 0)).join('') : '0'
}
const quadV = (a: number, b: number, c: number, n: number) => a * n * n + b * n + c
const diffsOf = (v: number[]) => v.slice(1).map((x, i) => x - v[i])
const signed = (x: number) => (x < 0 ? `− ${-x}` : `+ ${x}`)
const listKey = (v: number[]) => `l:${v.join(',')}`
const listChoice = (v: number[], hint: ReactNode) => ({ key: listKey(v), content: termsR(v), hint })
const numChoice = (v: number, hint: ReactNode) => ({ key: `n:${v}`, content: num(v), hint })
/** a nearby wrong list: every term right except the last, so a student has to work each one out */
const nearList = (rng: Rng, v: number[]) => () =>
  listChoice([...v.slice(0, -1), v[v.length - 1] + rng.pick([-3, -2, -1, 1, 2, 3])], 'Work out each term one at a time, and check the last one again.')
const nearNum = (rng: Rng, v: number) => () => numChoice(v + rng.pick([-4, -2, -1, 1, 2, 4]), 'Substitute carefully: square n first, then multiply.')
const quadBars = (vals: number[]) => (done: boolean) => <Bars vals={vals} op={diffsOf(vals).map((d) => (d < 0 ? `−${-d}` : `+${d}`))} done={done} />

/** terms from a quadratic explicit formula */
function quadTerms(rng: Rng): Problem {
  const a = rng.pick([1, 1, 2, 3, -1, -2])
  const b = rng.int(-5, 5)
  const c = rng.int(-6, 6)
  const k = rng.int(8, 15)
  const f = (n: number) => quadV(a, b, c, n)
  const real = [1, 2, 3, 4].map(f)
  const formula = `tₙ = ${polyT(a, b, c)}`
  const steps: PStep[] = [
    {
      ask: 'Step 1: the first four terms',
      choices: choose(rng, listChoice(real, ''), [
        listChoice([1, 2, 3, 4].map((n) => (a * n) ** 2 + b * n + c), <>Only n is squared: {term(a, 'n²', true)} means {a === 1 ? '' : `${a} × `}n × n, not ({term(a, 'n', true)})².</>),
        listChoice([1, 2, 3, 4].map((n) => a * 2 * n + b * n + c), 'n² means n × n, not 2 × n.'),
        listChoice([0, 1, 2, 3].map(f), 'A sequence starts at n = 1, not n = 0.'),
        listChoice([1, 2, 3, 4].map((n) => quadV(a, -b, c, n)), 'Watch the sign of the n term.'),
      ], nearList(rng, real)),
      show: <div className="math text-lg text-muted">{termsR(real)}</div>,
    },
    {
      ask: <>Step 2: {t(k)}</>,
      choices: choose(rng, numChoice(f(k), ''), [
        numChoice((a * k) ** 2 + b * k + c, `Square n before you multiply: ${a === 1 ? '' : `${num(a)} × `}${k}² = ${num(a * k * k)}.`),
        numChoice(2 * a * k + b * k + c, `${k}² means ${k} × ${k}, not 2 × ${k}.`),
        numChoice(quadV(a, b, c, k - 1), `For t${subN(k)} put n = ${k}, not ${k - 1}.`),
        numChoice(a * k * k + b * k, 'Don’t forget the constant term.'),
      ], nearNum(rng, f(k))),
    },
  ]
  return {
    prompt: <>A sequence has the explicit formula<span className="math my-3 block text-2xl">{formula}</span>Find its first four terms, and {t(k)}.</>,
    steps,
    solution: [
      ...[1, 2, 3, 4].map((n) => ({ math: <>{t(n)} = {polyT(a, b, c).replace(/n/g, `(${n})`)} = {num(f(n))}</>, note: n === 1 ? 'substitute n = 1: square first, then multiply' : undefined })),
      { math: <>{t(k)} = {polyT(a, b, c).replace(/n/g, `(${k})`)} = {num(f(k))}</>, note: `substitute n = ${k}` },
    ],
    visual: quadBars(real),
    check: () => checkChoices(steps) ?? (real.every(Number.isFinite) ? null : 'NaN'),
  }
}

const fact = (m: number): number => (m <= 1 ? 1 : m * fact(m - 1))
/** a recursive formula that is neither arithmetic nor geometric */
type Rec2 =
  | { k: 'addn'; t1: number; p: number; q: number } // tₙ = tₙ₋₁ + (pn + q)
  | { k: 'lin'; t1: number; m: number; c: number } // tₙ = m·tₙ₋₁ + c
  | { k: 'fib'; t1: number; t2: number } // tₙ = tₙ₋₁ + tₙ₋₂
  | { k: 'nmul'; t1: number } // tₙ = n·tₙ₋₁
const rec2Vals = (r: Rec2, count = 5): number[] => {
  const v = r.k === 'fib' ? [r.t1, r.t2] : [r.t1]
  for (let n = v.length + 1; n <= count; n++) {
    const prev = v[n - 2]
    v.push(r.k === 'addn' ? prev + r.p * n + r.q : r.k === 'lin' ? r.m * prev + r.c : r.k === 'fib' ? prev + v[n - 3] : n * prev)
  }
  return v
}
const rec2T = (r: Rec2) => {
  if (r.k === 'addn') return `t₁ = ${num(r.t1)},  tₙ = tₙ₋₁ + (${polyT(0, r.p, r.q)})`
  if (r.k === 'lin') return `t₁ = ${num(r.t1)},  tₙ = ${r.m === -1 ? '−' : num(r.m)}tₙ₋₁ ${signed(r.c)}`
  if (r.k === 'fib') return `t₁ = ${num(r.t1)},  t₂ = ${num(r.t2)},  tₙ = tₙ₋₁ + tₙ₋₂`
  return `t₁ = ${num(r.t1)},  tₙ = n × tₙ₋₁`
}
/** one line of working, like "t₃ = 4 + (2 × 3 − 1) = 9" */
const rec2Line = (r: Rec2, v: number[], n: number) => {
  const prev = num(v[n - 2])
  const p = v[n - 2] < 0 ? `(${prev})` : prev
  const work =
    r.k === 'addn' ? `${prev} + (${num(r.p)} × ${n} ${signed(r.q)})`
    : r.k === 'lin' ? `${num(r.m)} × ${p} ${signed(r.c)}`
    : r.k === 'fib' ? `${prev} + ${v[n - 3] < 0 ? `(${num(v[n - 3])})` : num(v[n - 3])}`
    : `${n} × ${p}`
  return `t${subN(n)} = ${work} = ${num(v[n - 1])}`
}

function recTerms(rng: Rng): Problem {
  const kind = rng.pick(['addn', 'addn', 'lin', 'lin', 'fib', 'nmul'] as const)
  let r: Rec2
  if (kind === 'addn') r = { k: 'addn', t1: rng.int(-3, 6), p: rng.pick([1, 2, 2, 3, -1]), q: rng.pick([-3, -2, -1, 0, 1, 2]) }
  else if (kind === 'lin') {
    // avoid the fixed point (m − 1)t₁ + c = 0, where every term would be the same
    let lin: Rec2 & { k: 'lin' }
    do lin = { k: 'lin', t1: rng.int(1, 4), m: rng.pick([2, 2, 3, -2]), c: rng.pick([-3, -1, 1, 2, 3]) }
    while ((lin.m - 1) * lin.t1 + lin.c === 0)
    r = lin
  }
  else if (kind === 'fib') r = { k: 'fib', t1: rng.int(1, 4), t2: rng.int(1, 5) }
  else r = { k: 'nmul', t1: rng.pick([1, 2, 3]) }
  const real = rec2Vals(r)
  const wrong: Choice[] = []
  if (r.k === 'addn') {
    wrong.push(listChoice(rec2Vals({ ...r, q: r.q - r.p }), `For t₂ put n = 2 into the bracket: the amount added uses the new term’s number, n.`))
    wrong.push(listChoice(rec2Vals({ ...r, p: 0, q: r.p * 2 + r.q }), 'The amount added changes every time, because it depends on n.'))
    if (r.q !== 0) wrong.push(listChoice(rec2Vals({ ...r, q: -r.q }), 'Watch the sign inside the bracket.'))
  } else if (r.k === 'lin') {
    wrong.push(listChoice([r.t1, ...[2, 3, 4, 5].map((n) => rec2Vals({ ...r, c: r.c * r.m }, n)[n - 1])], 'Multiply first, then add: m × tₙ₋₁ + c, not m × (tₙ₋₁ + c).'))
    wrong.push(listChoice(rec2Vals({ k: 'addn', t1: r.t1, p: 0, q: r.m + r.c }), `The rule multiplies the term before by ${num(r.m)}; it doesn’t add ${num(r.m)}.`))
    wrong.push(listChoice(rec2Vals({ ...r, c: -r.c }), 'Watch the sign of the number added.'))
    wrong.push(listChoice(rec2Vals({ ...r, t1: r.m * r.t1 + r.c }), 't₁ is given: it is the first term, so start the list with it.'))
  } else if (r.k === 'fib') {
    wrong.push(listChoice([r.t1, r.t2, ...[3, 4, 5].map((n) => r.t2 * 2 ** (n - 2))], 'Add the two terms before, not the term before twice.'))
    wrong.push(listChoice([r.t1, r.t2, ...[3, 4, 5].map((n) => r.t2 + (n - 2) * r.t1)], 'Add the two terms just before, not t₁ every time.'))
    wrong.push(listChoice([r.t1, r.t1 + r.t2, ...rec2Vals({ k: 'fib', t1: r.t2, t2: r.t1 + r.t2 }, 5).slice(2, 5)].slice(0, 5), 't₂ is given: it is the second term.'))
  } else {
    wrong.push(listChoice(rec2Vals({ k: 'addn', t1: r.t1, p: 1, q: 0 }), 'n × tₙ₋₁ means multiply by n, not add n.'))
    wrong.push(listChoice([1, 2, 3, 4, 5].map((n) => r.t1 * fact(n - 1)), 'For t₂ use n = 2: the multiplier is the new term’s number.'))
    wrong.push(listChoice([1, 2, 3, 4, 5].map((n) => r.t1 * 2 ** (n - 1)), 'n changes every time: multiply by 2, then 3, then 4…'))
  }
  const steps: PStep[] = [{ ask: 'The first five terms', choices: choose(rng, listChoice(real, ''), wrong, nearList(rng, real)) }]
  return {
    prompt: <>A sequence is defined by<span className="math my-3 block text-2xl">{rec2T(r)}</span>Find its first five terms.</>,
    steps,
    solution: [
      { math: <>{r.k === 'fib' ? `t₁ = ${num(r.t1)}, t₂ = ${num(r.t2)}` : `t₁ = ${num(r.t1)}`}</>, note: 'given: the start of the list' },
      ...[r.k === 'fib' ? 3 : 2, 3, 4, 5].filter((n, i, arr) => arr.indexOf(n) === i).map((n) => ({ math: <>{rec2Line(r, real, n)}</>, note: n === (r.k === 'fib' ? 3 : 2) ? 'each term comes from the one(s) before it' : undefined })),
      { math: <>{termsR(real)}</>, note: 'neither arithmetic nor geometric: the differences and the ratios both change' },
    ],
    visual: quadBars(real),
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      if (!real.every(Number.isFinite)) return 'NaN'
      const dif = diffsOf(real)
      if (dif.every((d) => d === dif[0])) return 'arithmetic by accident'
      return null
    },
  }
}

/** a quadratic sequence → its explicit and recursive formulas */
function quadForm(rng: Rng): Problem {
  const a = rng.pick([1, 1, 2, 3, -1])
  const b = rng.int(-4, 4)
  const c = rng.int(-5, 5)
  const f = (n: number) => quadV(a, b, c, n)
  const vals = [1, 2, 3, 4, 5].map(f)
  const d1 = diffsOf(vals)
  const d2 = diffsOf(d1)
  // tₙ − tₙ₋₁ = a(2n − 1) + b = 2a·n + (b − a)
  const p = 2 * a, q = b - a
  const expC = (A: number, B: number, C: number, hint: ReactNode) => ({ key: `e:${A},${B},${C}`, content: `tₙ = ${polyT(A, B, C)}`, hint })
  const recC = (P: number, Q: number, hint: ReactNode) => ({ key: `r:${P},${Q}`, content: `t₁ = ${num(vals[0])},  tₙ = tₙ₋₁ + (${polyT(0, P, Q)})`, hint })
  const steps: PStep[] = [
    {
      ask: 'Step 1: the first differences',
      choices: choose(rng, { key: `d:${d1}`, content: d1.map(num).join(', ') }, [
        { key: `d:${d1.map((x) => -x)}`, content: d1.map((x) => num(-x)).join(', '), hint: 'Subtract each term from the one after it: t₂ − t₁, t₃ − t₂, …' },
        { key: `d:${d2.concat(d2[0])}`, content: d2.concat(d2[0]).map(num).join(', '), hint: 'Those are the second differences. Start with the terms themselves.' },
        { key: `d:${d1.map((x, i) => x + (i % 2 ? 1 : 0))}`, content: d1.map((x, i) => num(x + (i % 2 ? 1 : 0))).join(', '), hint: 'Check each subtraction again.' },
      ]),
      show: <div className="math text-lg text-muted">first differences: {d1.map(num).join(', ')}</div>,
    },
    {
      ask: 'Step 2: the second differences are all…',
      choices: choose(rng, numChoice(2 * a, ''), [
        numChoice(-2 * a, 'Subtract each first difference from the one after it.'),
        numChoice(d1[0], 'That’s a first difference. Take the differences of the differences.'),
        numChoice(a, 'Find the differences of the first differences; you halve this later to get the n² coefficient.'),
      ], nearNum(rng, 2 * a)),
      show: <div className="math text-lg text-muted">second differences: {d2.map(num).join(', ')} (constant, so tₙ is quadratic)</div>,
    },
    {
      ask: 'Step 3: the explicit formula',
      choices: choose(rng, expC(a, b, c, ''), [
        expC(2 * a, b, c, 'The coefficient of n² is half the second difference.'),
        expC(a, -b, c, 'Check by substituting n = 1: you should get t₁.'),
        expC(a, b, c + a, 'Check by substituting n = 1: you should get t₁.'),
        expC(0, d1[0], vals[0] - d1[0], 'The first differences change, so the formula isn’t linear: it needs an n² term.'),
      ], () => expC(a, b + rng.pick([-2, -1, 1, 2]), c, 'Check by substituting n = 2: you should get t₂.')),
      show: <div className="math text-lg text-muted">tₙ = {polyT(a, b, c)}</div>,
    },
    {
      ask: 'Step 4: the recursive formula',
      choices: choose(rng, recC(p, q, ''), [
        recC(p, b + a, `Check with n = 2: you should add t₂ − t₁ = ${num(d1[0])}.`),
        recC(0, d1[0], 'The difference grows each time, so the amount added has to depend on n.'),
        recC(p, 0, `Check with n = 2: you should add ${num(d1[0])}.`),
        recC(a, b, 'Expand a·n² − a(n − 1)²: it gives a(2n − 1), so the n coefficient doubles.'),
      ], () => recC(p, q + rng.pick([-2, -1, 1, 2]), `Check with n = 2: you should add ${num(d1[0])}.`)),
    },
  ]
  const sub = (n: number) => polyT(a, b, c).replace(/n/g, `(${n})`)
  return {
    prompt: <>Here is a sequence: <span className="math my-3 block text-2xl tracking-wide">{termsR(vals)}</span>Find its explicit formula and its recursive formula.</>,
    steps,
    solution: [
      { math: <>first differences: {d1.map(num).join(', ')}</>, note: 'not constant, so not arithmetic' },
      { math: <>second differences: {d2.map(num).join(', ')}</>, note: 'constant, so tₙ = an² + bn + c (a quadratic)' },
      { math: <>a = <Frac n={num(2 * a)} d="2" /> = {num(a)}</>, note: (
        <>
          the second difference is always 2a (
          <button type="button" onClick={() => document.getElementById('toolbox')?.scrollIntoView({ behavior: 'smooth' })} className="cursor-pointer text-accent underline">
            see why
          </button>
          )
        </>
      ) },
      { math: <>t₁ = a + b + c = {num(vals[0])}, &nbsp; t₂ = 4a + 2b + c = {num(vals[1])}</>, note: 'substitute n = 1 and n = 2' },
      { math: <>t₂ − t₁ = 3a + b = {num(d1[0])}, so b = {num(d1[0])} − {3 * a < 0 ? `(${num(3 * a)})` : 3 * a} = {num(b)}</>, note: 'subtract to get rid of c' },
      { math: <>c = t₁ − a − b = {num(c)}</>, note: 'back into t₁' },
      { math: <>tₙ = {polyT(a, b, c)}</>, note: <>check: t₃ = {sub(3)} = {num(vals[2])} ✓</> },
      { math: <>tₙ − tₙ₋₁ = a·n² − a(n − 1)² + b·n − b(n − 1) = a(2n − 1) + b</>, note: 'how much each term adds' },
      { math: <>t₁ = {num(vals[0])}, &nbsp; tₙ = tₙ₋₁ + ({polyT(0, p, q)})</>, note: <>check: t₂ = {num(vals[0])} + ({num(p)} × 2 {signed(q)}) = {num(vals[1])} ✓</> },
    ],
    visual: quadBars(vals),
    check: () => {
      const e = checkChoices(steps)
      if (e) return e
      if (!d2.every((x) => x === 2 * a)) return 'second differences not constant'
      const rv2 = rec2Vals({ k: 'addn', t1: vals[0], p, q })
      if (rv2.join() !== vals.join()) return 'recursive formula does not match'
      return null
    },
  }
}

const either = (rng: Rng) => (rng.chance(0.5) ? randArith(rng) : randGeo(rng))
export const sequenceKinds: Kind[] = [
  { id: 'arules', test: 'all', label: 'All three rules', group: 'Arithmetic', make: (rng) => rules(rng, randArith(rng)) },
  { id: 'aterm', label: 'Find a far-away term', group: 'Arithmetic', make: (rng) => farTerm(rng, randArith(rng)) },
  { id: 'which', label: 'Which term is it?', group: 'Arithmetic', make: whichTerm },
  { id: 'grules', test: 'all', label: 'All three rules', group: 'Geometric', make: (rng) => rules(rng, randGeo(rng)) },
  { id: 'gterm', label: 'Find a far-away term', group: 'Geometric', make: (rng) => farTerm(rng, randGeo(rng, false)) },
  { id: 'r2e', label: 'Recursive → explicit', group: 'Recursive ↔ explicit', make: (rng) => recToExp(rng, either(rng)) },
  { id: 'e2r', label: 'Explicit → recursive', group: 'Recursive ↔ explicit', make: (rng) => expToRec(rng, either(rng)) },
  { id: 'classify', label: 'Arithmetic, geometric or neither?', group: 'Recursive ↔ explicit', make: classify },
  { id: 'qterms', test: [0], label: 'Terms from a quadratic formula', group: 'Quadratic & other sequences', make: quadTerms },
  { id: 'rterms', label: 'Terms from a recursive formula', group: 'Quadratic & other sequences', make: recTerms },
  { id: 'qform', test: [2], label: 'Quadratic sequence → both formulas', group: 'Quadratic & other sequences', make: quadForm },
]

