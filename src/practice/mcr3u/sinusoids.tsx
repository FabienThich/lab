/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, close, nm, numChoices, plus } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'
import { SinEq, Wave, kR } from './trig'

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: (d: boolean) => ReactNode): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const rad = (d: number) => (d * Math.PI) / 180
const trigFn = (fn: string) => (fn === 'sin' ? Math.sin : Math.cos)
/** the same phase shift moved by whole periods into (−P/2, P/2] */
const red = (d: number, P: number) => {
  let r = ((d % P) + P) % P
  if (r > P / 2) r -= P
  return Math.abs(r) < 1e-9 ? 0 : r
}
const dg = (x: number) => `${nm(x)}°`
const kStr = (k: number) => kR(k) || '1'

/* =================== Models: wheels, tides, temperature, daylight, populations =================== */
type Start = 'top' | 'bottom' | 'up' | 'down'
const STARTS: Record<Start, { a: number; fn: 'sin' | 'cos'; pos: string; why: string }> = {
  bottom: { a: -1, fn: 'cos', pos: 'at the bottom', why: 'starts at a minimum: −cos with no phase shift' },
  top: { a: 1, fn: 'cos', pos: 'at the top', why: 'starts at a maximum: cos with no phase shift' },
  up: { a: 1, fn: 'sin', pos: 'level with the centre, on the way up', why: 'starts on the axis going up: sin with no phase shift' },
  down: { a: -1, fn: 'sin', pos: 'level with the centre, on the way down', why: 'starts on the axis going down: −sin with no phase shift' },
}
const START_HINT: Record<Start, string> = {
  bottom: '−cos starts at the bottom (a minimum).',
  top: 'cos starts at the top (a maximum).',
  up: 'sin starts on the axis going up.',
  down: '−sin starts on the axis going down.',
}

type Model = {
  intro: ReactNode
  v: string // the function's letter: h, d, T, D, R
  u: (x: number) => string // value with its unit
  tu: string // time unit
  amp: number; c: number; P: number
  a: number; fn: 'sin' | 'cos'; d: number
  start?: Start // a wheel: where it starts
  half?: [number, number] // max/min contexts: times of a max and the next (or previous) min
  t0: number; t0Text: string; dp: number
  ampNote: ReactNode; axisNote: ReactNode
}

const kNode = (P: number) => (Number.isInteger(360 / P) ? nm(360 / P) : <Frac n="360" d={P} />)
const ModelEq = ({ m, a = m.a * m.amp, fn = m.fn, d = m.d, P = m.P, c = m.c }: { m: Model; a?: number; fn?: string; d?: number; P?: number; c?: number }) => (
  <>{m.v}(t) = {a < 0 ? '−' : ''}{nm(Math.abs(a), 4)} {fn}{d === 0 ? <>({kNode(P)}t)</> : <>[{kNode(P)}(t {d > 0 ? '−' : '+'} {nm(Math.abs(d))})]</>}{plus(c)}</>
)

function modelProblem(rng: Rng, m: Model): Problem {
  const { amp, c, P } = m
  const y = (t: number, fn = m.fn, a = m.a * amp, d = m.d, toRad = rad) => a * trigFn(fn)(toRad((360 / P) * (t - d))) + c
  const v = y(m.t0)
  const axisWrong: Choice[] = [
    { key: 'ax-max', content: `amplitude: ${m.u(amp)}, axis ${m.v} = ${m.u(c + amp)}`, hint: 'That’s the maximum. The axis is halfway between the max and the min.' },
    { key: 'ax-a', content: `amplitude: ${m.u(2 * amp)}, axis ${m.v} = ${m.u(c)}`, hint: 'The amplitude is half of (max − min)' + (m.start ? ': the radius, not the diameter.' : '.') },
  ]
  if (!close(amp, c)) axisWrong.push({ key: 'ax-r', content: `amplitude: ${m.u(amp)}, axis ${m.v} = ${m.u(amp)}`, hint: m.start ? 'The axis is the height of the centre.' : 'The axis is halfway between the max and the min: (max + min) ÷ 2.' })
  const kTxt = (P2: number) => <>k = {kNode(P2)}</>
  const steps: PStep[] = [
    {
      ask: 'Step 1: amplitude and axis',
      choices: choose(rng, { key: 'ok', content: `amplitude: ${m.u(amp)}, axis ${m.v} = ${m.u(c)}` }, axisWrong),
      show: showLine(`amplitude: ${m.u(amp)}, axis ${m.v} = ${m.u(c)}`),
    },
    {
      ask: 'Step 2: period and k',
      choices: choose(rng, { key: 'ok', content: <>period: {nm(P)} {m.tu}, {kTxt(P)}</> }, [
        { key: 'kP', content: <>period: {nm(P)} {m.tu}, k = {nm(P)}</>, hint: 'k = 360 ÷ period.' },
        { key: 'kinv', content: <>period: {nm(P)} {m.tu}, k = <Frac n={nm(P)} d="360" /></>, hint: 'k = 360 ÷ period, not period ÷ 360.' },
        m.half
          ? { key: 'half', content: <>period: {nm(P / 2)} {m.tu}, {kTxt(P / 2)}</>, hint: 'From a max to the next min is only half a period.' }
          : { key: 'dbl', content: <>period: {nm(2 * P)} {m.tu}, {kTxt(2 * P)}</>, hint: 'One full turn is one period.' },
      ]),
      show: showLine(<>period: {nm(P)} {m.tu}, {kTxt(P)}</>),
    },
    {
      ask: m.start ? 'Step 3: the equation' : 'Step 3: the equation (a cosine starting at the maximum)',
      choices: m.start
        ? choose(rng, { key: m.start, content: <ModelEq m={m} /> }, [
          ...(Object.keys(STARTS) as Start[]).filter((s) => s !== m.start).map((s) => ({ key: s, content: <ModelEq m={m} a={STARTS[s].a * amp} fn={STARTS[s].fn} />, hint: `${START_HINT[s]} Where does it start here?` })),
          { key: 'kP', content: <ModelEq m={m} P={360 / P} />, hint: `k = 360 ÷ ${nm(P)}.` },
        ])
        : choose(rng, { key: 'ok', content: <ModelEq m={m} /> }, [
          { key: 'neg', content: <ModelEq m={m} d={-m.d} />, hint: `The maximum is at t = ${nm(m.d)}: that’s (t − ${nm(m.d)}).` },
          { key: 'sin', content: <ModelEq m={m} fn="sin" />, hint: 'sin starts on the axis, not at the maximum. Use cos.' },
          { key: 'ncos', content: <ModelEq m={m} a={-amp} />, hint: '−cos starts at a minimum. Here the shift is to a maximum.' },
          { key: 'amp', content: <ModelEq m={m} a={2 * amp} />, hint: 'The amplitude is half of (max − min).' },
        ]),
      show: showLine(<ModelEq m={m} />),
    },
    {
      ask: <>Step 4: {m.t0Text}</>,
      choices: numChoices(rng, v, [
        [y(m.t0, m.fn, m.a * amp, m.d, (x) => x), 'Your calculator must be in degrees.'],
        [y(m.t0, m.fn === 'sin' ? 'cos' : 'sin'), 'Check the equation: sin or cos?'],
        [y(m.t0, m.fn, -m.a * amp), 'Check the sign of a.'],
        [y(m.t0, m.fn, m.a * amp, -m.d), 'Check the sign of the phase shift.'],
      ], (x) => m.u(x)),
    },
  ]
  const kk = 360 / P
  return prob(
    m.intro,
    steps,
    [
      { math: <>amplitude = {m.ampNote}</>, note: m.start ? 'the radius' : 'half of max − min' },
      { math: <>axis = {m.axisNote}</>, note: m.start ? 'the height of the centre' : 'halfway between max and min' },
      ...(m.half ? [{ math: <>period = 2 × {nm(Math.abs(m.half[1] - m.half[0]))} = {nm(P)} {m.tu}</>, note: 'max to min is half a period' }] : []),
      { math: <>k = <Frac n="360" d={nm(P)} />{Number.isInteger(kk) ? ` = ${nm(kk)}` : ` ≈ ${nm(kk, 3)}`}</>, note: 'one cycle is one period' },
      { math: <ModelEq m={m} />, note: m.start ? STARTS[m.start].why : `cos starts at a maximum, so shift it to the maximum at t = ${nm(m.d)}` },
      { math: <>{m.v}({nm(m.t0)}) = {nm(m.a * amp, 4)} {m.fn}({nm(kk * (m.t0 - m.d), 2)}°){plus(c)} ≈ {m.u(v)}</>, note: 'calculator in degrees' },
    ],
    () => {
      if (m.start) {
        const want = { top: c + amp, bottom: c - amp, up: c, down: c }[m.start]
        if (!close(y(0), want)) return 'start height wrong'
        if (m.start === 'up' && !(y(P / 100) > c)) return 'not going up'
        if (m.start === 'down' && !(y(P / 100) < c)) return 'not going down'
      }
      if (m.half && (!close(y(m.half[0]), c + amp) || !close(y(m.half[1]), c - amp))) return 'max/min times wrong'
      return null
    },
  )
}

const WHEELS = ['ferris', 'pedal', 'turbine', 'water'] as const
function wheel(rng: Rng, which: (typeof WHEELS)[number]): Model {
  const start = rng.pick<Start>(['top', 'bottom', 'up', 'down'])
  const pos = STARTS[start].pos
  const base = { start, a: STARTS[start].a, fn: STARTS[start].fn, d: 0, tu: 's' }
  if (which === 'ferris') {
    const D = rng.pick([20, 30, 40, 50, 60, 80]), p = rng.pick([1, 2, 3, 5]), T = rng.pick([40, 60, 80, 90, 120])
    const t0 = rng.int(5, T - 5)
    return {
      ...base, v: 'h', u: (x) => `${nm(x, 1)} m`, amp: D / 2, c: D / 2 + p, P: T, t0, dp: 1,
      intro: <>A Ferris wheel {D} m across has its lowest point {p} m above the ground and turns once every {T} s. When the timer starts (t = 0), a rider is <strong>{pos}</strong>. Model the rider’s height ℎ(t) in metres.</>,
      t0Text: `the rider’s height after ${t0} s`,
      ampNote: <><Frac n={D} d={2} /> = {D / 2} m</>, axisNote: `${D / 2} + ${p} = ${D / 2 + p} m`,
    }
  }
  if (which === 'pedal') {
    const r = rng.int(15, 19), ax = rng.int(28, 34), T = rng.pick([2, 3, 4])
    let t0: number
    do t0 = rng.int(3, 10 * T - 3) / 10; while (Number.isInteger((4 * t0) / T))
    return {
      ...base, v: 'h', u: (x) => `${nm(x, 1)} cm`, amp: r, c: ax, P: T, t0, dp: 1,
      intro: <>A bike pedal goes around a circle of radius {r} cm. The centre (the crank) is {ax} cm above the ground, and the pedal makes one turn every {T} s. At t = 0 the pedal is <strong>{pos}</strong>. Model its height ℎ(t) in centimetres.</>,
      t0Text: `the pedal’s height after ${nm(t0)} s`,
      ampNote: `radius = ${r} cm`, axisNote: `${ax} cm`,
    }
  }
  if (which === 'turbine') {
    const L = rng.int(8, 12), hub = rng.pick([20, 25, 30]), T = rng.pick([4, 5, 6, 8])
    let t0: number
    do t0 = rng.int(5, 20 * T - 5) / 10; while (Number.isInteger((4 * t0) / T))
    return {
      ...base, v: 'h', u: (x) => `${nm(x, 1)} m`, amp: L, c: hub, P: T, t0, dp: 1,
      intro: <>A wind turbine’s blades are {L} m long, its hub is {hub} m above the ground, and a blade makes one turn every {T} s. At t = 0 the tip of one blade is <strong>{pos}</strong>. Model the tip’s height ℎ(t) in metres.</>,
      t0Text: `the tip’s height after ${nm(t0)} s`,
      ampNote: `blade length = ${L} m`, axisNote: `hub height = ${hub} m`,
    }
  }
  const r = rng.int(3, 5), hc = rng.pick([1, 1.5, 2]), T = rng.pick([10, 12, 15, 20])
  let t0: number
  do t0 = rng.int(1, T - 1); while (Number.isInteger((4 * t0) / T))
  return {
    ...base, v: 'h', u: (x) => `${nm(x, 1)} m`, amp: r, c: hc, P: T, t0, dp: 1,
    intro: <>A water wheel has a radius of {r} m. Its centre is {nm(hc)} m above the water, and it turns once every {T} s. At t = 0 a paddle is <strong>{pos}</strong>. Model the paddle’s height ℎ(t) above the water in metres (a negative height means under water).</>,
    t0Text: `the paddle’s height after ${t0} s`,
    ampNote: `radius = ${r} m`, axisNote: `${nm(hc)} m`,
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
function cycle(rng: Rng, which: 'tide' | 'temp' | 'day' | 'rabbit'): Model {
  const base = { a: 1, fn: 'cos' as const }
  if (which === 'tide') {
    const hi = rng.int(7, 12), lo = rng.int(1, 4), tM = rng.int(1, 5)
    let t0: number
    do t0 = rng.int(0, 23); while ((t0 - tM) % 3 === 0)
    return {
      ...base, v: 'D', u: (x) => `${nm(x, 1)} m`, tu: 'h', amp: (hi - lo) / 2, c: (hi + lo) / 2, P: 12, d: tM, half: [tM, tM + 6], t0, dp: 1,
      intro: <>In a harbour, high tide (water {hi} m deep) is at t = {tM} h and the next low tide ({lo} m deep) is at t = {tM + 6} h, where t is hours after midnight. Model the depth D(t) in metres.</>,
      t0Text: `the depth at t = ${t0} h`,
      ampNote: <><Frac n={`${hi} − ${lo}`} d={2} /> = {nm((hi - lo) / 2)} m</>, axisNote: <><Frac n={`${hi} + ${lo}`} d={2} /> = {nm((hi + lo) / 2)} m</>,
    }
  }
  if (which === 'temp') {
    const hi = rng.int(22, 30), lo = -rng.int(2, 12)
    const t0 = rng.pick([2, 3, 4, 5, 9, 10, 11, 12])
    return {
      ...base, v: 'T', u: (x) => `${nm(x, 1)}°C`, tu: 'months', amp: (hi - lo) / 2, c: (hi + lo) / 2, P: 12, d: 7, half: [7, 1], t0, dp: 1,
      intro: <>In a Canadian city, the average daily high is warmest in July (t = 7) at {hi}°C and coldest in January (t = 1) at −{-lo}°C, where t is the month number. Model the temperature T(t).</>,
      t0Text: `the average daily high in ${MONTHS[t0 - 1]} (t = ${t0})`,
      ampNote: <><Frac n={`${hi} − (−${-lo})`} d={2} /> = {nm((hi - lo) / 2)}°C</>, axisNote: <><Frac n={`${hi} + (−${-lo})`} d={2} /> = {nm((hi + lo) / 2)}°C</>,
    }
  }
  if (which === 'day') {
    const c = rng.pick([12.1, 12.2, 12.3]), amp = rng.pick([3.1, 3.2, 3.3, 3.4, 3.5])
    const hi = Math.round((c + amp) * 10) / 10, lo = Math.round((c - amp) * 10) / 10
    let t0: number
    do t0 = rng.int(1, 365); while (Math.abs(t0 - 172) < 15 || Math.abs(t0 - 172 - 182.5) < 15 || Math.abs(t0 - 172 + 182.5) < 15)
    return {
      ...base, v: 'L', u: (x) => `${nm(x, 1)} h`, tu: 'days', amp, c, P: 365, d: 172, t0, dp: 1,
      intro: <>In one town the longest day is day 172 (June 21), with {nm(hi)} h of daylight, and the shortest day has {nm(lo)} h. The pattern repeats every 365 days. Model the hours of daylight L(t) on day t.</>,
      t0Text: `the hours of daylight on day ${t0}`,
      ampNote: <><Frac n={`${nm(hi)} − ${nm(lo)}`} d={2} /> = {nm(amp)} h</>, axisNote: <><Frac n={`${nm(hi)} + ${nm(lo)}`} d={2} /> = {nm(c)} h</>,
    }
  }
  const P = rng.pick([8, 10, 12]), c = rng.pick([2000, 2500, 3000, 3500]), amp = rng.pick([500, 750, 1000, 1250])
  const tM = rng.int(1, 3)
  let t0: number
  do t0 = rng.int(0, 2 * P); while (((t0 - tM) * 4) % P === 0)
  return {
    ...base, v: 'R', u: (x) => `${nm(Math.round(x), 0)} rabbits`, tu: 'years', amp, c, P, d: tM, half: [tM, tM + P / 2], t0, dp: 0,
    intro: <>A rabbit population peaks at {c + amp} in year {tM} and falls to its next low of {c - amp} in year {tM + P / 2}, then repeats. Model the population R(t), t in years.</>,
    t0Text: `the population in year ${t0} (nearest whole rabbit)`,
    ampNote: <><Frac n={`${c + amp} − ${c - amp}`} d={2} /> = {amp}</>, axisNote: <><Frac n={`${c + amp} + ${c - amp}`} d={2} /> = {c}</>,
  }
}

const ferris = (rng: Rng) => modelProblem(rng, wheel(rng, 'ferris'))
function application(rng: Rng): Problem {
  const which = rng.pick(['pedal', 'turbine', 'water', 'tide', 'temp', 'day', 'rabbit'] as const)
  return modelProblem(rng, which === 'pedal' || which === 'turbine' || which === 'water' ? wheel(rng, which) : cycle(rng, which))
}

/* =================== Read a graph: max, min, amplitude, period, k, equation =================== */
function graphFeatures(rng: Rng): Problem {
  const P = rng.pick([360, 180, 120, 720]), k = 360 / P
  const amp = rng.int(2, 5), c = rng.int(-2, 4)
  let j: number
  do j = rng.int(-5, 6); while (j === 6 || j === -3)
  const xmax = (j * P) / 12
  const fn = rng.pick(['sin', 'cos'] as const)
  const d = fn === 'cos' ? red(xmax, P) : red(xmax - P / 4, P)
  const f = (x: number) => amp * Math.cos(rad(k * (x - xmax))) + c
  const wrongD: [number, string][] = [
    [-d, 'Check the direction: x − d shifts right.'],
    [d > 0 ? d - P : d + P, 'That graph is the same, but it isn’t the least phase shift.'],
    [red(fn === 'cos' ? d - P / 4 : d + P / 4, P), fn === 'cos' ? 'That’s where a sine would start (on the axis going up). cos starts at a maximum.' : 'That’s a maximum: where cos would start. sin starts on the axis going up.'],
    [red(d + P / 2, P), fn === 'cos' ? 'That’s a minimum. cos starts at a maximum.' : 'There the curve is going down. sin starts going up.'],
  ]
  const steps: PStep[] = [
    {
      ask: 'Step 1: maximum and minimum values',
      choices: choose(rng, { key: 'ok', content: `max: ${c + amp}, min: ${nm(c - amp)}` }, [
        { key: 'a', content: `max: ${amp}, min: ${nm(-amp)}`, hint: 'Read the highest and lowest y-values on the graph.' },
        { key: 'b', content: `max: ${nm(c - amp)}, min: ${c + amp}`, hint: 'The maximum is the larger one.' },
        { key: 'c', content: `max: ${c + amp + 1}, min: ${nm(c - amp - 1)}`, hint: 'Count the boxes carefully: one box is 1 unit.' },
        { key: 'd', content: `max: ${c + amp}, min: ${nm(c)}`, hint: 'The minimum is the lowest point of the curve.' },
      ]),
      show: showLine(`max: ${c + amp}, min: ${nm(c - amp)}`),
    },
    {
      ask: 'Step 2: amplitude and axis',
      choices: choose(rng, { key: 'ok', content: `amplitude: ${amp}, axis y = ${nm(c)}` }, [
        { key: 'a', content: `amplitude: ${2 * amp}, axis y = ${nm(c)}`, hint: 'amplitude = (max − min) ÷ 2.' },
        { key: 'b', content: `amplitude: ${amp}, axis y = 0`, hint: 'axis = (max + min) ÷ 2.' },
        { key: 'c', content: `amplitude: ${c + amp}, axis y = ${nm(c)}`, hint: 'The amplitude is measured from the axis, not from y = 0.' },
        { key: 'd', content: `amplitude: ${amp}, axis y = ${nm(c + amp)}`, hint: 'That’s the maximum. The axis is halfway between max and min.' },
        { key: 'e', content: `amplitude: ${amp + 1}, axis y = ${nm(c)}`, hint: 'Count the boxes carefully: one box is 1 unit.' },
      ].filter((x) => x.content !== `amplitude: ${amp}, axis y = ${nm(c)}`)),
      show: showLine(`amplitude: ${amp}, axis y = ${nm(c)}`),
    },
    {
      ask: 'Step 3: period and k',
      choices: choose(rng, { key: 'ok', content: <>period: {dg(P)}, k = {kStr(k)}</> }, [
        { key: 'half', content: <>period: {dg(P / 2)}, k = {kStr(2 * k)}</>, hint: 'Max to min is only half a period. Go max to max.' },
        { key: 'kP', content: <>period: {dg(P)}, k = {nm(P)}</>, hint: 'k = 360° ÷ period.' },
        { key: 'dbl', content: <>period: {dg(2 * P)}, k = {kStr(k / 2)}</>, hint: 'One period is from one max to the next max.' },
      ]),
      show: showLine(<>period: {dg(P)}, k = {kStr(k)}</>),
    },
    {
      ask: <>Step 4: the equation as a {fn === 'sin' ? 'sine' : 'cosine'} with a &gt; 0 and the least phase shift</>,
      choices: choose(rng, { key: `d${d}`, content: <SinEq a={amp} fn={fn} k={k} d={d} c={c} /> }, wrongD.filter(([w]) => w !== d).map(([w, h]) => ({ key: `d${w}`, content: <SinEq a={amp} fn={fn} k={k} d={w} c={c} />, hint: h }))),
    },
  ]
  return prob(
    <>Read the graph (the dots are a maximum and the next minimum). Find its features and its equation.</>,
    steps,
    [
      { math: <>max: {c + amp}, min: {nm(c - amp)}</>, note: 'highest and lowest points' },
      { math: <>amplitude = <Frac n={`${c + amp} − (${nm(c - amp)})`} d="2" /> = {amp}, axis y = <Frac n={`${c + amp} + (${nm(c - amp)})`} d="2" /> = {nm(c)}</>, note: '' },
      { math: <>period = 2 × ({dg(xmax + P / 2)} − ({dg(xmax)})) = {dg(P)}, k = <Frac n="360°" d={dg(P)} /> = {kStr(k)}</>, note: 'max to min is half a period' },
      { math: <SinEq a={amp} fn={fn} k={k} d={d} c={c} />, note: fn === 'cos' ? `cos starts at a maximum: the one closest to the y-axis is at x = ${dg(d)}` : `sin starts on the axis going up: the closest one to the y-axis is at x = ${dg(d)}` },
    ],
    () => {
      const g = (x: number) => amp * trigFn(fn)(rad(k * (x - d))) + c
      for (const x of [0, 17, 45, 100, 233]) if (!close(g(x), f(x))) return 'equation does not match the graph'
      return Math.abs(d) < P / 2 ? null : 'not the least phase shift'
    },
    () => <Wave f={f} P={P} from={xmax - P / 4} to={xmax + (3 * P) / 4} lo={c - amp} hi={c + amp} dots={[[xmax, c + amp], [xmax + P / 2, c - amp]]} />,
  )
}

/* =================== Sine to cosine (or back) with the least phase shift =================== */
function convert(rng: Rng): Problem {
  const P = rng.pick([360, 180, 120]), k = 360 / P
  const amp = rng.int(2, 5), c = rng.int(-2, 4), a = rng.chance(0.3) ? -amp : amp
  const from = rng.pick(['sin', 'cos'] as const), to = from === 'sin' ? 'cos' : 'sin'
  let d: number, d2: number
  do {
    d = (rng.int(-5, 5) * P) / 12
    d2 = red(from === 'sin' ? d + P / 4 : d - P / 4, P)
  } while (Math.abs(d2) === P / 2 || d === 0)
  const point = to === 'cos' ? (a > 0 ? 'maximum' : 'minimum') : `point on the axis where the curve is going ${a > 0 ? 'up' : 'down'}`
  const start = to === 'cos' ? (a > 0 ? 'cos starts at a maximum' : '−cos starts at a minimum') : (a > 0 ? 'sin starts on the axis going up' : '−sin starts on the axis going down')
  const wrong: [number, string][] = [
    [red(d2 + P / 2, P), `That’s the opposite kind of point. ${start}.`],
    [d2 > 0 ? d2 - P : d2 + P, 'Not the closest one to the y-axis: you can move a full period closer.'],
    [-d2, 'Check which side of the y-axis it is on.'],
    [d, `That’s where the ${from} graph starts. ${start}.`],
  ]
  const f = (x: number) => a * trigFn(from)(rad(k * (x - d))) + c
  const steps: PStep[] = [
    {
      ask: <>Step 1: the {point} closest to the y-axis is at x =</>,
      choices: choose(rng, { key: `d${d2}`, content: dg(d2) }, wrong.filter(([w]) => w !== d2).map(([w, h]) => ({ key: `d${w}`, content: dg(w), hint: h }))),
      show: showLine(`x = ${dg(d2)}`),
    },
    {
      ask: <>Step 2: the same graph as a {to === 'sin' ? 'sine' : 'cosine'} with the least phase shift</>,
      choices: choose(rng, { key: `d${d2}`, content: <SinEq a={a} fn={to} k={k} d={d2} c={c} /> }, wrong.filter(([w]) => w !== d2).map(([w, h]) => ({ key: `d${w}`, content: <SinEq a={a} fn={to} k={k} d={w} c={c} />, hint: h }))),
    },
  ]
  return prob(
    <>The graph of <Big><SinEq a={a} fn={from} k={k} d={d} c={c} /></Big> is shown. Write it as a <strong>{to === 'sin' ? 'sine' : 'cosine'}</strong> (keep a = {nm(a)}) with the least phase shift.</>,
    steps,
    [
      { math: <>period = {dg(P)}, a quarter period = {dg(P / 4)}</>, note: 'sin and cos are a quarter period apart' },
      { math: <>{to === 'cos' ? (a > 0 ? 'nearest max' : 'nearest min') : 'nearest start of a ' + (a > 0 ? 'sin' : '−sin') + ' cycle'}: x = {dg(d)} {from === 'sin' ? '+' : '−'} {dg(P / 4)}{close(d2, from === 'sin' ? d + P / 4 : d - P / 4) ? '' : ' → move by a period'} = {dg(d2)}</>, note: start },
      { math: <SinEq a={a} fn={to} k={k} d={d2} c={c} />, note: 'same a, k and c; only the phase shift changes' },
    ],
    () => {
      const g = (x: number) => a * trigFn(to)(rad(k * (x - d2))) + c
      for (const x of [0, 17, 45, 100, 233]) if (!close(g(x), f(x))) return 'conversion wrong'
      return Math.abs(d2) < P / 2 ? null : 'not least'
    },
    () => <Wave f={f} P={P} from={-P / 2} to={P} lo={c - amp} hi={c + amp} />,
  )
}

/* =================== Value far away: subtract whole periods =================== */
function farValue(rng: Rng): Problem {
  const P = rng.pick([360, 180, 120]), k = 360 / P
  const amp = rng.int(2, 4), c = rng.int(-1, 3)
  const xmax = (rng.int(0, 11) * P) / 12
  const f = (x: number) => amp * Math.cos(rad(k * (x - xmax))) + c
  const r = (xmax + (rng.int(0, 3) * P) / 4) % P
  const n = rng.int(2, 7), neg = rng.chance(0.3)
  const X = neg ? r - n * P : r + n * P
  const v = f(r)
  const rd = (x: number) => Math.round(f(x) * 1e6) / 1e6
  const wrongR: [number, string][] = [
    [(r + P / 4) % P, 'Count whole periods only, then read the graph at what’s left.'],
    [(r + P / 2) % P, 'Count whole periods only, then read the graph at what’s left.'],
    ...(P !== 360 ? [[((X % 360) + 360) % 360, `The period is ${dg(P)}, not 360°.`] as [number, string]] : []),
    [P - r, 'Read from 0°: the leftover is how far past a whole number of periods.'],
  ]
  const steps: PStep[] = [
    {
      ask: 'Step 1: the period (read the graph)',
      choices: choose(rng, { key: 'ok', content: dg(P) }, [
        { key: 'h', content: dg(P / 2), hint: 'That’s max to min. A period goes max to max.' },
        { key: 'd', content: dg(2 * P), hint: 'One period is from one max to the next max.' },
        { key: 'q', content: dg((3 * P) / 4), hint: 'One period is from one max to the next max.' },
      ]),
      show: showLine(`period: ${dg(P)}`),
    },
    {
      ask: <>Step 2: {neg ? 'add' : 'subtract'} whole periods: f({dg(X)}) = f(…)</>,
      choices: choose(rng, { key: `r${r}`, content: `f(${dg(r)})` }, wrongR.filter(([w]) => w !== r).map(([w, h]) => ({ key: `r${w}`, content: `f(${dg(w)})`, hint: h }))),
      show: showLine(<>{dg(X)} {neg ? '+' : '−'} {n} × {dg(P)} = {dg(r)}</>),
    },
    {
      ask: <>Step 3: f({dg(X)}) =</>,
      choices: numChoices(rng, v, [[rd(r + P / 4), 'Read the graph exactly at the leftover angle.'], [rd(r + P / 2), 'Read the graph exactly at the leftover angle.'], [-v, 'Read the sign from the graph.'], [c + amp, 'Read the graph at the leftover angle.'], [c - amp, 'Read the graph at the leftover angle.']], (x) => nm(x)),
    },
  ]
  return prob(
    <>The graph of a sinusoidal function y = f(x) is shown. It keeps repeating forever. Find <strong>f({dg(X)})</strong>.</>,
    steps,
    [
      { math: <>period = {dg(P)}</>, note: 'from one max to the next' },
      { math: <>{dg(X)} {neg ? '+' : '−'} {n} × {dg(P)} = {dg(r)}</>, note: 'whole periods don’t change the y-value' },
      { math: <>f({dg(X)}) = f({dg(r)}) = {nm(v)}</>, note: 'read from the graph' },
    ],
    () => (close(f(X), v) && r >= 0 && r < P ? null : 'periodic value wrong'),
    () => <Wave f={f} P={P} from={0} to={1.5 * P} lo={c - amp} hi={c + amp} />,
  )
}

/* =================== Factor out k: period, shift, max/min, y-intercept =================== */
function factorK(rng: Rng): Problem {
  const k = rng.pick([2, 3, 4, 0.5]), fn = rng.pick(['sin', 'cos'] as const)
  const a = rng.pick([2, 3, 4, 5, -2, -3]), c = rng.int(-3, 5)
  const ok = (b: number) => {
    const s = Math.abs(trigFn(fn)(rad(-b)))
    return Number.isInteger(b / k) && [0, 0.5, 1].some((t) => close(s, t, 1e-9))
  }
  const bs = Array.from({ length: 12 }, (_, i) => (i - 6) * 30).concat([150, 180]).filter((b) => b !== 0 && ok(b))
  const b = rng.pick(bs), d = b / k, P = 360 / k, amp = Math.abs(a)
  const fix = (x: number) => Math.round(x * 1e9) / 1e9
  const yint = fix(a * trigFn(fn)(rad(-b)) + c)
  const kx = k === 0.5 ? <><Frac n="1" d="2" />x</> : `${k}x`
  const orig = <>y = {a < 0 ? '−' : ''}{amp} {fn}({kx} {b > 0 ? '−' : '+'} {Math.abs(b)}°){plus(c)}</>
  const dir = (x: number) => (x > 0 ? 'right' : 'left')
  const steps: PStep[] = [
    {
      ask: 'Step 1: factor out k',
      choices: choose(rng, { key: `d${d}`, content: <SinEq a={a} fn={fn} k={k} d={d} c={c} /> }, (
        [[b, `Divide by k too: ${Math.abs(b)}° ÷ ${nm(k)}.`], [-d, 'Factoring out k doesn’t change the sign.'], [b * k, `Divide by k, don’t multiply.`]] as [number, string][]
      ).filter(([w]) => w !== d).map(([w, h]) => ({ key: `d${w}`, content: <SinEq a={a} fn={fn} k={k} d={w} c={c} />, hint: h }))),
      show: showLine(<SinEq a={a} fn={fn} k={k} d={d} c={c} />),
    },
    {
      ask: 'Step 2: period and phase shift',
      choices: choose(rng, { key: 'ok', content: `period: ${dg(P)}, phase shift: ${dg(Math.abs(d))} ${dir(d)}` }, [
        { key: 'b', content: `period: ${dg(P)}, phase shift: ${dg(Math.abs(b))} ${dir(d)}`, hint: 'Read the shift after factoring out k.' },
        { key: 'dir', content: `period: ${dg(P)}, phase shift: ${dg(Math.abs(d))} ${dir(-d)}`, hint: `(x ${d > 0 ? '−' : '+'} ${dg(Math.abs(d))}) moves the graph ${dir(d)}.` },
        { key: 'P', content: `period: ${dg(360 * k)}, phase shift: ${dg(Math.abs(d))} ${dir(d)}`, hint: 'period = 360° ÷ k.' },
      ]),
      show: showLine(`period: ${dg(P)}, phase shift: ${dg(Math.abs(d))} ${dir(d)}`),
    },
    {
      ask: 'Step 3: maximum and minimum values',
      choices: choose(rng, { key: 'ok', content: `max: ${nm(c + amp)}, min: ${nm(c - amp)}` }, [
        { key: 'a', content: `max: ${amp}, min: ${nm(-amp)}`, hint: `Move the axis first: it is y = ${nm(c)}.` },
        { key: 'b', content: `max: ${nm(c + 2 * amp)}, min: ${nm(c)}`, hint: 'The axis is in the middle: go up and down by the amplitude.' },
        { key: 'c', content: `max: ${nm(amp - c)}, min: ${nm(-amp - c)}`, hint: `The axis is y = ${nm(c)}.` },
        { key: 'd', content: `max: ${nm(c + amp)}, min: ${nm(-(c + amp))}`, hint: 'Go down from the axis by the amplitude to get the minimum.' },
        { key: 'e', content: `max: ${nm(c + 2 * amp)}, min: ${nm(c - 2 * amp)}`, hint: 'The amplitude is |a|: go up and down from the axis by that much.' },
      ]),
      show: showLine(`max: ${nm(c + amp)}, min: ${nm(c - amp)}`),
    },
    {
      ask: 'Step 4: the y-intercept',
      choices: numChoices(rng, yint, [
        [fix(a * trigFn(fn)(rad(b)) + c), `At x = 0 the angle is ${nm(k)}(0) ${b > 0 ? '−' : '+'} ${Math.abs(b)}° = ${dg(-b)}.`],
        [fix(a * trigFn(fn)(rad(-d)) + c), 'Put x = 0 into the whole bracket: k(0 − d) = −kd.'],
        [fix(a * trigFn(fn)(rad(-b))), `Don’t forget to add c = ${nm(c)}.`],
        [c, `${fn}(${dg(-b)}) isn’t 0 here: work it out.`],
      ], (x) => `y = ${nm(x)}`),
    },
  ]
  const p = prob(
    <>Factor out k, then describe the graph of <Big>{orig}</Big></>,
    steps,
    [
      { math: <>{kx} {b > 0 ? '−' : '+'} {Math.abs(b)}° = {kStr(k)}(x {d > 0 ? '−' : '+'} {dg(Math.abs(d))})</>, note: <>factor out k = {nm(k)}: <Frac n={`${Math.abs(b)}°`} d={nm(k)} /> = {dg(Math.abs(d))}</> },
      { math: <SinEq a={a} fn={fn} k={k} d={d} c={c} />, note: '' },
      { math: <>period = <Frac n="360°" d={kStr(k)} /> = {dg(P)}, phase shift: {dg(Math.abs(d))} {dir(d)}</>, note: '' },
      { math: <>max = {nm(c)} + {amp} = {nm(c + amp)}, min = {nm(c)} − {amp} = {nm(c - amp)}</>, note: `axis y = ${nm(c)}, amplitude: ${amp}` },
      { math: <>y = {nm(a)} {fn}({dg(-b)}){plus(c)} = {nm(yint)}</>, note: 'put x = 0' },
    ],
    () => {
      for (const x of [0, 17, 45, 100]) {
        const g1 = a * trigFn(fn)(rad(k * x - b)) + c, g2 = a * trigFn(fn)(rad(k * (x - d))) + c
        if (!close(g1, g2)) return 'factoring wrong'
      }
      return close(a * trigFn(fn)(rad(-b)) + c, yint) ? null : 'y-int wrong'
    },
  )
  p.graph = () => <Wave f={(x) => a * trigFn(fn)(rad(k * (x - d))) + c} P={P} from={Math.min(0, d) - P / 4} to={Math.max(0, d) + P} lo={c - amp} hi={c + amp} />
  return p
}

export const sinusoidKinds11: Kind[] = [
  { id: 'factork', test: 'all', label: 'Factor out k: period, shift, max, min, y-intercept', group: 'Sinusoidal functions', make: factorK },
  { id: 'graphfeat', test: 'all', label: 'From a graph: features and equation', group: 'Sinusoidal functions', make: graphFeatures },
  { id: 'farval', test: 'all', label: 'Value far along a graph (subtract periods)', group: 'Sinusoidal functions', make: farValue },
  { id: 'sincos', test: 'all', label: 'Sine to cosine, least phase shift', group: 'Sinusoidal functions', make: convert },
  { id: 'ferris', test: [2], label: 'Ferris wheel model', group: 'Sinusoidal functions', make: ferris },
  { id: 'sinapp', test: [2], label: 'Sinusoidal models: wheels, tides, seasons', group: 'Sinusoidal functions', make: application },
]
