/* oxlint-disable react/only-export-components -- question data file: small drawings live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { bank, one, prob, showLine, type Fact } from '../common'
import { nm, numChoices } from '../fmt'
import { choose, type Kind, type Line, type Problem, type PStep } from '../types'

/* Grade 9 science (SNC1W), Physics: units and symbols, voltage–current graphs, whole circuits, and electrical energy.
   Added after electricity.tsx, in their own file, so its old question codes still rebuild the same questions. */

const wire = { stroke: 'var(--color-ink)', strokeWidth: 2.5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/* =================== Quantities, units and symbols =================== */
const QUANTITIES: { name: string; sym: string; unit: string; short: string; why: string }[] = [
  { name: 'electric current', sym: 'I', unit: 'ampere', short: 'A', why: 'current is how much charge passes each second: 1 A = 1 C/s' },
  { name: 'potential difference (voltage)', sym: 'V', unit: 'volt', short: 'V', why: 'voltage is the energy given to each unit of charge: 1 V = 1 J/C' },
  { name: 'resistance', sym: 'R', unit: 'ohm', short: 'Ω', why: 'resistance is how hard it is for charge to flow: 1 Ω = 1 V/A' },
  { name: 'electrical energy', sym: 'E', unit: 'joule', short: 'J', why: 'energy is measured in joules; electricity bills use the bigger kilowatt-hour' },
  { name: 'electrical power', sym: 'P', unit: 'watt', short: 'W', why: 'power is the energy used each second: 1 W = 1 J/s' },
  { name: 'electric charge', sym: 'Q', unit: 'coulomb', short: 'C', why: 'charge is measured in coulombs' },
]
const shortOf = (q: (typeof QUANTITIES)[number]) => `${q.unit} (${q.short})`

/** each symbol is drawn in a 120 × 60 box with its wires along y = 30 */
const SYMBOLS: { name: string; job: string; draw: ReactNode }[] = [
  { name: 'cell', job: 'gives energy to the charges', draw: <><path d="M5 30H54M54 12V48M66 21V39M66 30H115" {...wire} /></> },
  { name: 'battery', job: 'gives energy to the charges', draw: <><path d="M5 30H38M38 12V48M50 21V39M70 12V48M82 21V39M82 30H115" {...wire} /><path d="M50 30H70" {...wire} strokeDasharray="3 6" /></> },
  { name: 'resistor', job: 'limits the current', draw: <path d="M5 30H28L34 16L45 44L56 16L67 44L78 16L89 44L94 30H115" {...wire} /> },
  { name: 'light bulb', job: 'changes electrical energy into light and heat', draw: <><path d="M5 30H40M80 30H115M46 16L74 44M74 16L46 44" {...wire} /><circle cx={60} cy={30} r={20} {...wire} /></> },
  { name: 'open switch', job: 'stops the current', draw: <><path d="M5 30H40M42 28L76 8M80 30H115" {...wire} /><circle cx={40} cy={30} r={4} fill="var(--color-ink)" /><circle cx={80} cy={30} r={4} fill="var(--color-ink)" /></> },
  { name: 'closed switch', job: 'lets the current flow', draw: <><path d="M5 30H115" {...wire} /><circle cx={40} cy={30} r={4} fill="var(--color-ink)" /><circle cx={80} cy={30} r={4} fill="var(--color-ink)" /></> },
  ...([['ammeter', 'A', 'measures the current'], ['voltmeter', 'V', 'measures the voltage'], ['motor', 'M', 'changes electrical energy into motion']] as const).map(([name, letter, job]) => ({
    name, job,
    draw: <><path d="M5 30H40M80 30H115" {...wire} /><circle cx={60} cy={30} r={20} {...wire} /><text x={60} y={37} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--color-ink)">{letter}</text></>,
  })),
]
const PARTS: [string, string][] = [
  ['source (battery)', 'gives energy to the charges'], ['load (such as a bulb)', 'changes electrical energy into another form'], ['connecting wires', 'give the charges a path to follow'],
  ['switch', 'opens and closes the path'], ['ammeter', 'measures the current'], ['voltmeter', 'measures the potential difference'],
]
function eunits(rng: Rng): Problem {
  const mode = rng.pick(['symbol', 'unit', 'which', 'draw', 'draw', 'job'] as const)
  if (mode === 'draw') {
    const s = rng.pick(SYMBOLS)
    const near: Record<string, string> = { cell: 'battery', battery: 'cell', 'open switch': 'closed switch', 'closed switch': 'open switch', ammeter: 'voltmeter', voltmeter: 'ammeter', motor: 'ammeter' }
    const rest = rng.shuffle(SYMBOLS.map((x) => x.name).filter((n) => n !== s.name && n !== near[s.name]))
    const others = [...(near[s.name] ? [near[s.name]] : []), ...rest].slice(0, 3)
    return prob(<>What does this circuit symbol stand for?</>, [one(rng, 'The symbol:', s.name, others.map((o) => [o, `The symbol for ${/^[aeiou]/.test(o) ? 'an' : 'a'} ${o} looks different.`]))],
      [{ math: <>{s.name}</>, note: s.job }], undefined,
      () => <svg viewBox="0 0 120 60" className="mx-auto w-full max-w-64" role="img" aria-label="a circuit symbol">{s.draw}</svg>)
  }
  if (mode === 'job') {
    const [part, job] = rng.pick(PARTS)
    const others = rng.shuffle(PARTS.filter(([p]) => p !== part)).slice(0, 3)
    return prob(<>In a circuit, what {part.endsWith('wires') ? 'do' : 'does'} the <strong>{part}</strong> do?</>, [one(rng, 'Its job:', job, others.map(([p, j]) => [j, `That is the job of the ${p}.`]))], [{ math: <>{part}</>, note: job }])
  }
  const q = rng.pick(QUANTITIES)
  const others = rng.shuffle(QUANTITIES.filter((x) => x !== q)).slice(0, 3)
  if (mode === 'symbol') return prob(<>Which letter stands for <strong>{q.name}</strong> in a formula?</>, [one(rng, 'The letter:', q.sym, others.map((o) => [o.sym, `${o.sym} stands for ${o.name}.`]))], [{ math: <>{q.name}: <i>{q.sym}</i></>, note: q.why }])
  if (mode === 'unit') return prob(<>What is the SI unit of <strong>{q.name}</strong>?</>, [one(rng, 'The unit:', shortOf(q), others.map((o) => [shortOf(o), `The ${o.unit} measures ${o.name}.`]))], [{ math: <>{q.name}: {shortOf(q)}</>, note: q.why }])
  return prob(<>Which quantity is measured in <strong>{q.unit}s ({q.short})</strong>?</>, [one(rng, 'The quantity:', q.name, others.map((o) => [o.name, `That is measured in ${o.unit}s (${o.short}).`]))], [{ math: <>{q.unit}s ({q.short}): {q.name}</>, note: q.why }])
}

/* =================== Voltage–current graphs =================== */
type VLine = { R: number; label?: string; colour: string; dot?: [number, number] }
/** voltage (up) against current (across) on square boxes, 6 by 6 */
function VIGraph({ iStep, vStep, lines }: { iStep: number; vStep: number; lines: VLine[] }) {
  const b = 40, L = 58, T = 14, n = 6
  const X = (i: number) => L + (i / iStep) * b, Y = (v: number) => T + n * b - (v / vStep) * b
  return (
    <svg viewBox={`0 0 ${L + n * b + 26} ${T + n * b + 52}`} className="mx-auto w-full max-w-sm" role="img" aria-label="a graph of voltage against current">
      {Array.from({ length: n + 1 }, (_, k) => (
        <g key={k} fontSize={14} fill="var(--color-muted)">
          <path d={`M${L + k * b} ${T}V${T + n * b}M${L} ${T + k * b}H${L + n * b}`} stroke="var(--color-line)" fill="none" />
          <text x={L + k * b} y={T + n * b + 18} textAnchor="middle">{nm(k * iStep)}</text>
          {k > 0 && <text x={L - 7} y={T + (n - k) * b + 5} textAnchor="end">{nm(k * vStep)}</text>}
        </g>
      ))}
      <path d={`M${L} ${T}V${T + n * b}H${L + n * b}`} stroke="var(--color-ink)" strokeWidth={2} fill="none" />
      <text x={L + (n * b) / 2} y={T + n * b + 42} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--color-side-a)">Current (A)</text>
      <text transform={`translate(16 ${T + (n * b) / 2}) rotate(-90)`} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--color-side-b)">Voltage (V)</text>
      {lines.map((l) => {
        const i = Math.min(n * iStep, (n * vStep) / l.R)
        return (
          <g key={l.colour}>
            <path d={`M${X(0)} ${Y(0)}L${X(i)} ${Y(i * l.R)}`} stroke={l.colour} strokeWidth={3} />
            {l.dot && <circle cx={X(l.dot[0])} cy={Y(l.dot[1])} r={6} fill={l.colour} />}
            {l.label && <text x={X(i * 0.86) + (l.R / vStep > 1 / iStep ? -14 : 0)} y={Y(i * 0.86 * l.R) + (l.R / vStep > 1 / iStep ? 0 : -12)} textAnchor="middle" fontSize={17} fontWeight={700} fill={l.colour}>{l.label}</text>}
          </g>
        )
      })}
    </svg>
  )
}
const GREEN = 'var(--color-side-c)', PINK = 'var(--color-hi)'
const ratio = <Frac n="V" d="I" />
function vigraph(rng: Rng): Problem {
  const mode = rng.pick(['graph', 'graph', 'table', 'model', 'compare', 'slope'] as const)
  const ohms = (x: number) => `${nm(x, 2)} Ω`
  if (mode === 'compare' || mode === 'slope') {
    const [a, c] = rng.pick([[3, 1], [2, 0.5], [2, 1], [3, 0.5], [1.5, 0.5]] as [number, number][])
    const flip = rng.chance(0.5), iStep = 1, vStep = 2
    const steep = flip ? 'B' : 'A', flat = flip ? 'A' : 'B'
    const pic = () => <VIGraph iStep={iStep} vStep={vStep} lines={[{ R: a * vStep, label: steep, colour: GREEN }, { R: c * vStep, label: flat, colour: PINK }]} />
    if (mode === 'compare') {
      const more = rng.chance(0.5)
      const right = more ? steep : flat
      return prob(<>The graph shows voltage against current for resistors A and B. Which one has the <strong>{more ? 'greater' : 'smaller'}</strong> resistance?</>, [one(rng, 'The resistor:', `resistor ${right}`, [
        [`resistor ${more ? flat : steep}`, 'The slope is voltage over current: a steeper line means more resistance.'],
        ['they are the same', 'The lines have different slopes, so the resistances differ.'],
        ['the graph can’t tell you', 'The slope of a voltage–current graph is the resistance.'],
      ])], [{ math: <>slope = <Frac n="rise" d="run" /> = {ratio} = R</>, note: 'voltage is up the side, current is along the bottom' }, { math: <>resistor {right}</>, note: more ? 'the steeper line needs more voltage for the same current' : 'the flatter line needs less voltage for the same current' }],
      undefined, pic)
    }
    return prob(<>On a graph of voltage (up) against current (across), what does the <strong>slope</strong> of the line tell you?</>, [one(rng, 'The slope:', 'the resistance', [
      ['the power', 'Power is voltage TIMES current.'], ['the charge', 'Charge is current times time.'], ['the energy used', 'Slope is rise over run: voltage over current.'],
    ])], [{ math: <>slope = <Frac n="rise" d="run" /> = {ratio} = R</>, note: 'a straight line through (0, 0) means the resistance stays the same' }], undefined, pic)
  }
  if (mode === 'graph') {
    const iStep = rng.pick([0.1, 0.5, 1]), vStep = rng.pick([1, 2, 5])
    const [a, c] = rng.pick([[2, 4], [3, 6], [4, 4], [2, 5], [4, 6], [5, 5], [4, 2], [6, 3], [4, 3], [5, 4], [5, 2]] as [number, number][])
    const I = a * iStep, V = c * vStep, R = V / I
    const steps: PStep[] = [
      { ask: 'Read a point on the line', choices: choose(rng, { key: 'ok', content: `${nm(I)} A, ${nm(V)} V` }, [
        { key: 'swap', content: `${nm(V)} A, ${nm(I)} V`, hint: 'Current is along the bottom; voltage is up the side.' },
        { key: 'boxes', content: `${nm(I + iStep)} A, ${nm(V)} V`, hint: 'Go straight down from the dot to read the current.' },
        { key: 'up', content: `${nm(I)} A, ${nm(V + vStep)} V`, hint: 'Go straight across from the dot to read the voltage.' },
        { key: 'both', content: `${nm(I + iStep)} A, ${nm(V + vStep)} V`, hint: 'Read both numbers at the dot.' },
      ]), show: showLine(<>I = {nm(I)} A, V = {nm(V)} V</>) },
      { ask: 'The resistance:', choices: numChoices(rng, R, [[I / V, 'Resistance is voltage over current, not current over voltage.'], [V * I, 'Divide the voltage by the current; don’t multiply.'], [c / a, 'Use the numbers on the axes, not the number of boxes.']], ohms) },
    ]
    return prob(<>The graph shows voltage against current for one resistor. What is its resistance?</>, steps, [
      { math: <>at the dot: I = {nm(I)} A, V = {nm(V)} V</>, note: 'any point on the line gives the same answer' },
      { math: <>R = {ratio} = <Frac n={`${nm(V)} V`} d={`${nm(I)} A`} /> = {ohms(R)}</>, note: 'this is the slope of the line' },
    ], () => (Math.abs(R * I - V) < 1e-9 ? null : 'V = IR fails'), () => <VIGraph iStep={iStep} vStep={vStep} lines={[{ R, colour: GREEN, dot: [I, V] }]} />)
  }
  const R = rng.pick([2, 3, 4, 5, 8, 10, 12, 20]), u = rng.pick([0.5, 1, 2])
  const is = [1, 2, 3, 4].map((k) => k * u)
  const table = (
    <span className="my-3 block"><span className="inline-grid grid-cols-[auto_repeat(4,auto)] rounded-lg border border-line text-lg">
      {[['Current (A)', ...is.map((i) => nm(i))], ['Voltage (V)', ...is.map((i) => nm(i * R))]].flatMap((row, r) => row.map((c, k) => (
        <span key={`${r}${k}`} className={`px-3 py-1.5 ${r ? 'border-t border-line' : ''} ${k ? 'border-l border-line text-center' : r ? 'text-side-b' : 'text-side-a'}`}>{c}{' '}</span>
      )))}
    </span></span>
  )
  const last = is[3], sol: Line[] = [{ math: <>R = {ratio} = <Frac n={`${nm(last * R)} V`} d={`${nm(last)} A`} /> = {R} Ω</>, note: 'every column gives the same answer, so the resistance is constant' }]
  if (mode === 'table') return prob(<>A student measures the current through a resistor at different voltages.{table}What is the resistance?</>, [
    { ask: 'The resistance:', choices: numChoices(rng, R, [[1 / R, 'Voltage on top, current on the bottom.'], [is[1] * is[1] * R, 'Divide the voltage by the current; don’t multiply.'], [R * u, 'That is a voltage. Divide it by its current.'], [R * 2, 'Divide a voltage by the current in the SAME column.']], ohms) },
  ], sol)
  return prob(<>A student measures the current through a resistor at different voltages.{table}Which equation models the data?</>, [{ ask: 'The equation:', choices: choose(rng, { key: 'ok', content: <>V = {R}I</> }, [
    { key: 'inv', content: <>V = <Frac n="I" d={R} /></>, hint: 'The voltages are bigger than the currents: multiply by the resistance.' },
    { key: 'add', content: <>V = I + {nm(is[0] * R - is[0])}</>, hint: 'That works for the first column only. Test another column.' },
    { key: 'swap', content: <>I = {R}V</>, hint: 'That makes the current the bigger number.' },
  ]) }], [...sol, { math: <>V = {R}I</>, note: 'V = IR with the resistance filled in; check it with any column' }])
}

/* =================== Whole circuits =================== */
/** a resistor's zigzag, 60 long, starting at (x, y); `up` draws it going down the page */
const Zig = ({ x, y, down = false }: { x: number; y: number; down?: boolean }) => (
  <path d="M0 0L5 -10L15 10L25 -10L35 10L45 -10L55 10L60 0" transform={`translate(${x} ${y})${down ? ' rotate(90)' : ''}`} {...wire} stroke="var(--color-hi)" />
)
const label = { fontSize: 17, fontWeight: 600, fill: 'var(--color-ink)' } as const
const Source = ({ y, V }: { y: number; V: string }) => (
  <>
    <path d={`M24 ${y - 6}H56M31 ${y + 6}H49`} {...wire} stroke="var(--color-side-b)" />
    <text x={64} y={y + 6} {...label}>{V}</text>
  </>
)
function SeriesPic({ rs, V }: { rs: number[]; V: string }) {
  const W = 60 + rs.length * 100
  return (
    <svg viewBox={`0 0 ${W + 24} 178`} className="mx-auto w-full max-w-sm" role="img" aria-label="resistors in series">
      <path d={`M40 94V40H${40}${rs.map((_, k) => `H${64 + k * 100}M${124 + k * 100} 40`).join('')}H${W}V160H40V106`} {...wire} />
      {rs.map((r, k) => <g key={k}><Zig x={64 + k * 100} y={40} /><text x={94 + k * 100} y={20} textAnchor="middle" {...label}>{r} Ω</text></g>)}
      <Source y={100} V={V} />
    </svg>
  )
}
function ParallelPic({ rs, V }: { rs: number[]; V: string }) {
  const at = (k: number) => 170 + k * 110
  const end = at(rs.length - 1)
  return (
    <svg viewBox={`0 0 ${end + 78} 200`} className="mx-auto w-full max-w-sm" role="img" aria-label="resistors in parallel">
      <path d={`M40 94V20H${end}V70M${end} 130V180H40V106${rs.slice(0, -1).map((_, k) => `M${at(k)} 20V70M${at(k)} 130V180`).join('')}`} {...wire} />
      {rs.slice(0, -1).map((_, k) => <g key={k} fill="var(--color-ink)"><circle cx={at(k)} cy={20} r={4} /><circle cx={at(k)} cy={180} r={4} /></g>)}
      {rs.map((r, k) => <g key={k}><Zig x={at(k)} y={70} down /><text x={at(k) + 18} y={106} {...label}>{r} Ω</text></g>)}
      <Source y={100} V={V} />
    </svg>
  )
}
const amps = (x: number) => `${nm(x, 2)} A`, volts = (x: number) => `${nm(x, 2)} V`, RT = <>R<sub>T</sub></>, IT = <>I<sub>T</sub></>
function circsolve(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const rs = rng.shuffle([2, 3, 4, 5, 6, 8, 10, 12]).slice(0, rng.pick([2, 2, 3]))
    const I = rng.pick([0.5, 1, 1.5, 2, 3]), sum = rs.reduce((a, r) => a + r, 0), V = I * sum
    const mode = rng.pick(['I', 'Vk', 'V'] as const)
    const k = rng.int(0, rs.length - 1), Vk = I * rs[k]
    const list = rs.map((r) => `${r} Ω`).join(', ').replace(/, ([^,]*)$/, ' and $1')
    const plus = rs.map((r) => `${r} Ω`).join(' + ')
    const total: PStep = { ask: 'Step 1: the total resistance', choices: numChoices(rng, sum, [[1 / rs.reduce((a, r) => a + 1 / r, 0), 'That is the parallel rule. In series, add.'], [Math.max(...rs), 'Add every resistor in the loop.'], [sum / rs.length, 'Add; don’t average.']], (x) => `${nm(x, 2)} Ω`), show: showLine(<>{RT} = {plus} = {sum} Ω</>) }
    const current = (ask: string): PStep => ({ ask, choices: numChoices(rng, I, [[V / rs[k], 'Use the total resistance: the current goes through every resistor.'], [V * sum, 'Divide the voltage by the total resistance.'], [sum / V, 'Voltage on top, resistance on the bottom.']], amps), show: showLine(<>I = {amps(I)}</>) })
    const s1: Line = { math: <>{RT} = {plus} = {sum} Ω</>, note: 'in series there is one path, so the resistances add' }
    const s2: Line = { math: <>I = <Frac n="V" d={RT} /> = <Frac n={volts(V)} d={`${sum} Ω`} /> = {amps(I)}</>, note: 'the current is the same everywhere in a series circuit' }
    const ok = () => (Math.abs(rs.reduce((a, r) => a + I * r, 0) - V) < 1e-9 ? null : 'the voltages don’t add up to the source')
    if (mode === 'V') return prob(<>Resistors of {list} are in <strong>series</strong>. The current is {amps(I)}. What is the voltage of the battery?</>, [total,
      { ask: 'The battery’s voltage:', choices: numChoices(rng, V, [[Vk, 'That is the voltage across one resistor only.'], [sum / I, 'V = IR: multiply.'], [sum + I, 'Multiply; don’t add.']], volts) }],
    [s1, { math: <>V = I{RT} = {amps(I)} × {sum} Ω = {volts(V)}</>, note: 'the battery’s voltage is shared by all the resistors' }], ok, () => <SeriesPic rs={rs} V="?" />)
    const pic = () => <SeriesPic rs={rs} V={volts(V)} />
    if (mode === 'I') return prob(<>Resistors of {list} are in <strong>series</strong> with a {volts(V)} battery. What is the current in the circuit?</>, [total, current('The current:')], [s1, s2], ok, pic)
    return prob(<>Resistors of {list} are in <strong>series</strong> with a {volts(V)} battery. What is the voltage across the {rs[k]} Ω resistor?</>, [total, current('Step 2: the current'),
      { ask: `Voltage across the ${rs[k]} Ω resistor:`, choices: numChoices(rng, Vk, [[V, 'In series the battery’s voltage is shared; each resistor gets only part of it.'], [V / rs.length, 'The resistors are different, so they don’t share the voltage equally.'], [V - Vk, 'That is what the other part of the circuit gets.']], volts) }],
    [s1, s2, { math: <>V = IR = {amps(I)} × {rs[k]} Ω = {volts(Vk)}</>, note: 'use this resistor’s own resistance; the voltages of all the resistors add up to the battery’s' }], ok, pic)
  }
  const [V, pool] = rng.pick([[6, [2, 3, 4, 6, 12]], [12, [2, 3, 4, 6, 12, 24]], [24, [4, 6, 8, 12, 24]], [9, [3, 6, 9, 18]]] as [number, number[]][])
  const rs = rng.shuffle(pool).slice(0, 2)
  const is = rs.map((r) => V / r), total = is[0] + is[1]
  const mode = rng.pick(['branch', 'total', 'total', 'V'] as const)
  const pic = () => <ParallelPic rs={rs} V={`${V} V`} />
  const intro = <>Resistors of {rs[0]} Ω and {rs[1]} Ω are in <strong>parallel</strong> with a {V} V battery.</>
  const sum = rs[0] + rs[1]
  const s1: Line = { math: <>V₁ = V₂ = {V} V</>, note: 'in parallel, every branch is connected straight across the battery' }
  const branch = (i: number): Line => ({ math: <>I = <Frac n="V" d="R" /> = <Frac n={`${V} V`} d={`${rs[i]} Ω`} /> = {amps(is[i])}</>, note: `the ${rs[i]} Ω branch` })
  const ok = () => (Math.abs(total * ((rs[0] * rs[1]) / sum) - V) < 1e-9 ? null : 'total current doesn’t match the total resistance')
  if (mode === 'V') return prob(<>{intro} What is the voltage across the {rs[0]} Ω resistor?</>, [{ ask: 'The voltage:', choices: numChoices(rng, V, [[(V * rs[0]) / sum, 'That is how a SERIES circuit shares voltage.'], [V / 2, 'Parallel branches don’t share the voltage: each gets all of it.'], [is[0], 'That is the current, in amperes.']], volts) }], [s1], ok, pic)
  const one1 = (i: number, ask: string): PStep => ({ ask, choices: numChoices(rng, is[i], [[V / sum, 'Adding the resistances is for series. Each branch gets the full voltage.'], [V * rs[i], 'Divide the voltage by the resistance.'], [rs[i] / V, 'Voltage on top, resistance on the bottom.'], [is[1 - i], 'That is the other branch.']], amps), show: showLine(<>I = {amps(is[i])}</>) })
  if (mode === 'branch') return prob(<>{intro} What is the current through the {rs[0]} Ω resistor?</>, [one1(0, `Current through the ${rs[0]} Ω resistor:`)], [s1, branch(0)], ok, pic)
  return prob(<>{intro} What is the total current from the battery?</>, [one1(0, `Step 1: current through the ${rs[0]} Ω resistor`), one1(1, `Step 2: current through the ${rs[1]} Ω resistor`),
    { ask: 'The total current:', choices: numChoices(rng, total, [[V / sum, 'That treats the resistors as series.'], [Math.max(...is), 'Add the currents of both branches.'], [total / 2, 'Add the branch currents; don’t average.']], amps) }],
  [s1, branch(0), branch(1), { math: <>{IT} = {amps(is[0])} + {amps(is[1])} = {amps(total)}</>, note: 'the current splits between the branches, then joins again' }], ok, pic)
}

/* =================== Electricity or electrical energy? =================== */
const KINDS = { current: 'electric current (moving charge)', energy: 'electrical energy', voltage: 'voltage (energy for each charge)', power: 'power (energy used each second)' } as const
const DESCRIBES: [string, keyof typeof KINDS, string][] = [
  ['A toaster draws 7 A.', 'current', 'amperes tell you how much charge passes each second'],
  ['Electrons drift along a copper wire.', 'current', 'electricity is charge that is moving'],
  ['5 coulombs of charge pass through a bulb every second.', 'current', 'charge passing each second is current: 5 A'],
  ['A fridge used 1.2 kWh today.', 'energy', 'a kilowatt-hour is an amount of energy'],
  ['The electric company charges a family for 640 kWh.', 'energy', 'you pay for the energy, not for the charge'],
  ['A phone’s battery stores 45,000 J when it is full.', 'energy', 'joules measure energy'],
  ['A wall outlet is labelled 120 V.', 'voltage', 'volts tell you the energy given to each coulomb of charge'],
  ['A battery gives 9 J to every coulomb of charge.', 'voltage', 'joules for each coulomb are volts: 9 V'],
  ['A kettle is rated 1500 W.', 'power', 'watts tell you how fast energy is used: 1500 J every second'],
  ['A bulb uses 9 J every second.', 'power', 'joules each second are watts: 9 W'],
]
const ENERGY_FACTS: Fact[] = [
  { q: 'What is the difference between electricity and electrical energy?', a: 'electricity is moving charge; electrical energy is what the charge carries', wrong: [['they are two names for the same thing', 'Charge and energy are different: they even have different units.'], ['electricity comes from batteries; electrical energy comes from outlets', 'Both supply energy to moving charge.'], ['electrical energy is moving charge; electricity is the energy', 'It is the other way around.']], why: 'charge is measured in coulombs, energy in joules' },
  { q: 'Charge flows through a light bulb. What happens to the charge and its electrical energy?', a: 'the charge keeps moving around the circuit; the energy becomes light and heat', wrong: [['both are used up', 'Charge is never used up: the current is the same on both sides of the bulb.'], ['the charge is used up; the energy goes back to the battery', 'It is the energy that is changed into other forms.'], ['both return to the battery', 'If all the energy came back, the bulb couldn’t glow.']], why: 'charge is conserved; energy is transformed' },
  { q: 'What does a battery give to the charges in a circuit?', a: 'energy', wrong: [['more electrons', 'The electrons are already in the wires.'], ['resistance', 'Resistance comes from the wires and loads.'], ['mass', 'Electrons keep the same mass.']], why: 'the voltage tells you how much energy each coulomb gets' },
  { q: 'What are you paying for on an electricity bill?', a: 'the electrical energy you used', wrong: [['the electrons you kept', 'Electrons aren’t kept; they move back and forth in the wires.'], ['the voltage of your outlets', 'That is 120 V no matter how much you use.'], ['the number of devices you own', 'What counts is their power and how long they run.']], why: 'the bill is in kilowatt-hours, a unit of energy' },
  { q: 'Two bulbs have the same current, but one uses more electrical energy each second. How is that possible?', a: 'it has a higher voltage across it', wrong: [['it has fewer electrons', 'The same current means the same charge each second.'], ['it has no resistance', 'With no resistance it would use no energy.'], ['it isn’t possible', 'Energy depends on voltage as well as current.']], why: 'a higher voltage means each charge delivers more energy: P = VI' },
  { q: 'A phone charger is left on twice as long at the same power. What doubles?', a: 'the electrical energy used', wrong: [['the voltage', 'The outlet stays at 120 V.'], ['the current', 'The same power at the same voltage means the same current.'], ['the resistance', 'Time doesn’t change the resistance.']], why: 'energy = power × time' },
]
const energyFact = bank(ENERGY_FACTS)
function eenergy(rng: Rng): Problem {
  if (rng.chance(0.4)) return energyFact(rng)
  const [text, kind, why] = rng.pick(DESCRIBES)
  return prob(<>Which of these does the sentence describe?<span className="mt-2 block text-lg">{text}</span></>, [one(rng, 'It describes:', KINDS[kind], (Object.keys(KINDS) as (keyof typeof KINDS)[]).filter((k) => k !== kind).map((k) => [KINDS[k], 'Look at the units: A is current, J and kWh are energy, V is voltage, W is power.']))], [{ math: <>{KINDS[kind]}</>, note: why }])
}

/* =================== Saving and storing energy =================== */
const SAVING: Fact[] = [
  { q: 'Why do electricity grids need energy storage such as big batteries?', a: 'to save extra solar and wind energy for when it is dark or calm', wrong: [['to make electricity from nothing', 'Storage only holds energy that was already produced.'], ['to raise the voltage in homes', 'Homes stay at 120 V.'], ['to use more fossil fuels', 'Storage helps grids use LESS fossil fuel.']], why: 'solar and wind power are intermittent' },
  { q: 'In pumped storage, extra electricity pumps water uphill. How is the energy recovered?', a: 'the water flows down through a turbine', wrong: [['the water is burned', 'Water doesn’t burn.'], ['the water evaporates', 'Evaporation doesn’t spin the turbine.'], ['the pump runs for longer', 'Running the pump uses energy.']], why: 'electrical → gravitational → electrical energy' },
  { q: 'What is a benefit of a smart grid?', a: 'it uses data to match electricity supply with demand', wrong: [['it needs no wires', 'It is still a network of wires.'], ['it makes electricity free', 'It wastes less, but energy still costs money.'], ['it only works with coal', 'It helps connect renewable sources.']], why: 'less energy is wasted and problems are found faster' },
  { q: 'What is a benefit of driving an electric vehicle in Ontario?', a: 'no tailpipe emissions, and most of the electricity is made without fossil fuels', wrong: [['it uses no energy', 'It uses electrical energy instead of gasoline.'], ['its battery needs no mining', 'Lithium, nickel and cobalt have to be mined.'], ['it makes its own electricity from nothing', 'It must be charged.']], why: 'most of Ontario’s electricity is nuclear and hydroelectric' },
  { q: 'What is an environmental challenge of electric vehicle batteries?', a: 'mining the lithium, nickel and cobalt they need', wrong: [['they release smoke while driving', 'Batteries have no exhaust.'], ['they use up oxygen', 'They don’t burn anything.'], ['they can never be recycled', 'They can be, and recycling is growing.']], why: 'every technology has costs as well as benefits' },
  { q: 'Electricity is cheaper overnight. Which plan uses that best?', a: 'run the dishwasher and charge the car at night', wrong: [['do laundry at 5 p.m.', 'Early evening is a busy, expensive time.'], ['leave every light on at night', 'That uses more energy, even if it is cheaper.'], ['turn off the fridge at night', 'Food would spoil.']], why: 'moving use away from busy hours means fewer power plants are needed' },
  { q: 'Which change saves the most energy in most Ontario homes?', a: 'better insulation, so less heating and cooling is needed', wrong: [['unplugging one phone charger', 'It helps, but it uses very little energy.'], ['using a smaller TV', 'Heating uses far more energy than a TV.'], ['painting the walls a new colour', 'That doesn’t change the energy used.']], why: 'heating is the biggest use of energy in a Canadian home' },
  { q: 'What does an ENERGY STAR label tell you?', a: 'the device uses less energy than a typical one', wrong: [['the device is solar powered', 'It is about efficiency, not the source.'], ['the device uses no energy', 'Every device uses some.'], ['the device is the cheapest to buy', 'It may cost more to buy but less to run.']], why: 'efficient devices give the same result with less energy' },
]
const savingFact = bank(SAVING)
function savepower(rng: Rng): Problem {
  if (rng.chance(0.4)) return savingFact(rng)
  const [old, led, what] = rng.pick([[60, 10, 'light bulb'], [100, 15, 'light bulb'], [75, 11, 'light bulb'], [40, 6, 'light bulb'], [150, 60, 'television'], [200, 50, 'desktop computer']] as [number, number, string][])
  const h = rng.pick([50, 100, 200, 500, 1000])
  const saved = old - led, E = (saved * h) / 1000
  const kwh = (x: number) => `${x >= 1000 ? x.toLocaleString('en-CA') : nm(x, 2)} kWh`
  return prob(<>A {old} W {what} is replaced by a more efficient {led} W one. How much energy is saved in {h} hours of use?</>, [
    { ask: 'Step 1: the power saved', choices: numChoices(rng, saved, [[old + led, 'Subtract: how much LESS power does the new one use?'], [led, 'That is the power the new one still uses.'], [old, 'The new one uses some power too.']], (x) => `${nm(x)} W`), show: showLine(<>{old} W − {led} W = {saved} W</>) },
    { ask: 'The energy saved:', choices: numChoices(rng, E, [[(old * h) / 1000, 'The new one uses some energy too: subtract the powers first.'], [(led * h) / 1000, 'That is the energy the new one uses.'], [saved * h, 'Change watts to kilowatts: divide by 1000.']], kwh) },
  ], [
    { math: <>{old} W − {led} W = {saved} W = {nm(saved / 1000, 3)} kW</>, note: 'the power saved; divide by 1000 for kilowatts' },
    { math: <>E = P × t = {nm(saved / 1000, 3)} kW × {h} h = {kwh(E)}</>, note: 'the energy saved' },
  ], () => (Math.abs((old * h - led * h) / 1000 - E) < 1e-9 ? null : 'the energies don’t match'))
}

export const electricityKinds2: Kind[] = [
  { id: 'eunits', label: 'Quantities, units & symbols', group: 'Circuits', make: eunits },
  { id: 'vigraph', label: 'Voltage–current graphs', group: 'Circuits', make: vigraph },
  { id: 'circsolve', label: 'Solve a whole circuit', group: 'Circuits', make: circsolve },
  { id: 'eenergy', label: 'Electricity or electrical energy?', group: 'Energy', make: eenergy },
  { id: 'savepower', label: 'Saving & storing energy', group: 'Energy', make: savepower },
]
