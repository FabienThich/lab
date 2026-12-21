/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { money, nm, numChoices } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 science (SNC1W), Physics: electricity. The formulas are proved on the Grade 9 physics pages (static
   electricity, Ohm's law, series & parallel, electrical power), so these questions link back to them. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const one = (rng: Rng, ask: ReactNode, right: string, wrong: [string, ReactNode][]): PStep => ({
  ask,
  choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))),
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
type Q = { q: string; a: string; wrong: [string, string][]; why: string }
const bank = (list: Q[]) => (rng: Rng): Problem => {
  const it = rng.pick(list)
  return prob(<>{it.q}</>, [one(rng, 'Choose one:', it.a, it.wrong)], [{ math: <>{it.a}</>, note: it.why }])
}

/* =================== Static electricity =================== */
/** the electrostatic series: the higher in the list, the more easily it gives up electrons (becomes positive) */
const SERIES = ['glass', 'human hair', 'nylon', 'wool', 'fur', 'silk', 'paper', 'cotton', 'rubber (ebonite)', 'a plastic bag', 'vinyl']
function charging(rng: Rng): Problem {
  const i = rng.int(0, SERIES.length - 2)
  const j = rng.int(i + 1, SERIES.length - 1)
  const [a, b] = rng.chance(0.5) ? [SERIES[i], SERIES[j]] : [SERIES[j], SERIES[i]]
  const neg = SERIES[j], pos = SERIES[i]
  const askNeg = rng.chance(0.5)
  const target = askNeg ? neg : pos
  const other = askNeg ? pos : neg
  const steps = [one(rng, `Which becomes ${askNeg ? 'negative' : 'positive'}?`, `the ${target}`, [
    [`the ${other}`, `The ${neg} holds electrons more tightly (it is lower in the series), so it takes electrons and becomes negative.`],
    ['both of them', 'Electrons move from one object to the other, so they get opposite charges.'],
    ['neither: rubbing makes no charge', 'Rubbing moves electrons from one material to the other.'],
  ])]
  return prob(
    <>Use the electrostatic series to answer. You rub <strong>{a}</strong> with <strong>{b}</strong>. Which one becomes <strong>{askNeg ? 'negatively' : 'positively'}</strong> charged?<span className="mt-2 block text-base text-muted">Electrostatic series (gives up electrons easily → holds electrons tightly): {SERIES.join(', ')}</span></>,
    steps,
    [
      { math: <>{neg} holds electrons more tightly than {pos}</>, note: 'it is lower (farther right) in the electrostatic series' },
      { math: <>electrons move: {pos} → {neg}</>, note: `the ${neg} gains electrons (negative); the ${pos} loses them (positive)` },
      { math: <>only electrons move</>, note: 'protons stay in the nucleus; charge is never made, only moved' },
    ],
  )
}

const STATIC: Q[] = [
  { q: 'Two negatively charged balloons are brought close together. What happens?', a: 'they repel', wrong: [['they attract', 'Opposite charges attract; like charges repel.'], ['nothing happens', 'Charged objects push or pull without touching.'], ['they both become neutral', 'They don’t touch, so no electrons move between them.']], why: 'like charges repel' },
  { q: 'A positively charged rod is brought near a negatively charged ball. What happens?', a: 'they attract', wrong: [['they repel', 'Only like charges repel.'], ['nothing happens', 'Charged objects push or pull without touching.'], ['the rod becomes negative', 'Without touching, no electrons move between them.']], why: 'opposite charges attract' },
  { q: 'Why does a charged balloon stick to a neutral wall?', a: 'it repels electrons in the wall, leaving the nearby surface oppositely charged', wrong: [['the wall is already charged', 'The wall is neutral; its charges only rearrange.'], ['the balloon is sticky', 'The force is electric, not glue.'], ['the balloon gives the wall protons', 'Protons never move between objects; only electrons do.']], why: 'charging by induction: a charged object attracts a neutral one by separating its charges' },
  { q: 'A negatively charged rod touches a neutral metal sphere. What charge does the sphere get?', a: 'negative', wrong: [['positive', 'When charging by contact, the object gets the SAME charge as the rod.'], ['neutral', 'Electrons flow from the rod onto the sphere when they touch.'], ['half positive, half negative', 'That only happens when a charged object is near but not touching (induction).']], why: 'charging by contact gives the same charge: extra electrons spread onto the sphere' },
  { q: 'What is grounding?', a: 'connecting a charged object to Earth so extra charge can flow away', wrong: [['putting an object on the floor', 'It needs a conducting path, like a wire, to the ground.'], ['charging an object by rubbing', 'That is charging by friction.'], ['covering an object in plastic', 'Plastic is an insulator, which stops charge from flowing.']], why: 'Earth is so big it can take or give any number of electrons' },
  { q: 'Which of these is a good conductor of electricity?', a: 'copper', wrong: [['rubber', 'Rubber is an insulator: electrons can’t move through it easily.'], ['glass', 'Glass is an insulator.'], ['dry wood', 'Dry wood is an insulator.']], why: 'metals have electrons that move freely' },
  { q: 'Which of these is an insulator?', a: 'plastic', wrong: [['aluminum', 'Aluminum is a metal: a good conductor.'], ['salt water', 'Salt water conducts: it contains ions that can move.'], ['graphite (pencil lead)', 'Graphite is a non-metal that conducts.']], why: 'insulators hold their electrons tightly, so charge can’t flow' },
  { q: 'Why do you sometimes get a shock touching a doorknob after walking on carpet?', a: 'extra electrons jump from you to the metal doorknob', wrong: [['the doorknob is plugged in', 'Doorknobs aren’t connected to the electrical system.'], ['protons jump from the doorknob', 'Only electrons move.'], ['the carpet is magnetic', 'It is static electricity, not magnetism.']], why: 'shuffling on carpet charges you by friction; the metal knob gives the charge a path' },
]

/* =================== Circuits =================== */
function ohm(rng: Rng): Problem {
  const R = rng.pick([2, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 50, 100])
  const I = rng.pick([0.2, 0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4])
  const V = R * I
  const mode = rng.pick(['V', 'I', 'R'] as const)
  const sol: Line[] = [{ math: <>V = IR</>, note: 'voltage = current × resistance' }]
  if (mode === 'V') {
    const steps: PStep[] = [{ ask: 'The voltage:', choices: numChoices(rng, V, [[R / I, 'Multiply current by resistance: V = IR.'], [I / R, 'Multiply current by resistance: V = IR.'], [R + I, 'Multiply, don’t add: V = IR.']], (x) => `${nm(x, 2)} V`) }]
    return prob(<>A current of {nm(I)} A flows through a {R} Ω resistor. What is the voltage across it?</>, steps, [...sol, { math: <>V = {nm(I)} A × {R} Ω = {nm(V, 2)} V</>, note: '' }])
  }
  if (mode === 'I') {
    const steps: PStep[] = [{ ask: 'The current:', choices: numChoices(rng, I, [[V * R, 'Divide the voltage by the resistance.'], [R / V, 'Voltage on top, resistance on the bottom.'], [V - R, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} A`) }]
    return prob(<>A {nm(V, 2)} V battery is connected to a {R} Ω resistor. What current flows?</>, steps, [...sol, { math: <>I = <Frac n="V" d="R" /> = <Frac n={`${nm(V, 2)} V`} d={`${R} Ω`} /> = {nm(I, 2)} A</>, note: 'divide both sides by R' }])
  }
  const steps: PStep[] = [{ ask: 'The resistance:', choices: numChoices(rng, R, [[V * I, 'Divide the voltage by the current.'], [I / V, 'Voltage on top, current on the bottom.'], [V - I, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} Ω`) }]
  return prob(<>A light bulb draws {nm(I)} A from a {nm(V, 2)} V source. What is its resistance?</>, steps, [...sol, { math: <>R = <Frac n="V" d="I" /> = <Frac n={`${nm(V, 2)} V`} d={`${nm(I)} A`} /> = {nm(R, 2)} Ω</>, note: 'divide both sides by I' }])
}

const PAIRS: [number, number][] = [[6, 3], [12, 4], [6, 6], [20, 5], [10, 10], [12, 6], [30, 15], [4, 4], [20, 20], [10, 40], [60, 30], [8, 8], [9, 18], [24, 8]]
function rtotal(rng: Rng): Problem {
  if (rng.chance(0.45)) {
    const rs = Array.from({ length: rng.int(2, 3) }, () => rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]))
    const t = rs.reduce((a, b) => a + b, 0)
    const par = 1 / rs.reduce((a, b) => a + 1 / b, 0)
    const steps: PStep[] = [{ ask: 'Total resistance:', choices: numChoices(rng, t, [[par, 'That’s the parallel rule. In series the resistances simply add.'], [Math.max(...rs), 'Every resistor in series adds to the total.'], [t / rs.length, 'Add them; don’t average.']], (x) => `${nm(x, 2)} Ω`) }]
    return prob(<>Resistors of {rs.map((r) => `${r} Ω`).join(', ').replace(/, ([^,]*)$/, ' and $1')} are connected in <strong>series</strong>. What is the total resistance?</>, steps, [
      { math: <>R<sub>T</sub> = {rs.map((r) => `${r} Ω`).join(' + ')} = {t} Ω</>, note: 'in series there is only one path, so the current must go through every resistor' },
    ])
  }
  const [a, b] = rng.pick(PAIRS)
  const t = (a * b) / (a + b)
  const steps: PStep[] = [{ ask: 'Total resistance:', choices: numChoices(rng, t, [[a + b, 'That’s the series rule. In parallel the total is LESS than the smallest resistor.'], [(a + b) / 2, 'Don’t average: use the reciprocals.'], [1 / t, 'You found 1 over R total: flip it to get R total.']], (x) => `${nm(x, 2)} Ω`) }]
  return prob(<>Resistors of {a} Ω and {b} Ω are connected in <strong>parallel</strong>. What is the total resistance?</>, steps, [
    { math: <><Frac n="1" d={<>R<sub>T</sub></>} /> = <Frac n="1" d={a} /> + <Frac n="1" d={b} /> = <Frac n={a + b} d={a * b} /></>, note: 'in parallel each branch is another path, so the total resistance goes DOWN' },
    { math: <>R<sub>T</sub> = <Frac n={a * b} d={a + b} /> = {nm(t, 2)} Ω</>, note: 'flip the fraction; check it’s less than the smallest resistor' },
  ], () => (Math.abs(1 / t - (1 / a + 1 / b)) < 1e-9 ? null : 'parallel wrong'))
}

const RULES: Q[] = [
  { q: 'In a series circuit, how does the current compare in each resistor?', a: 'it is the same everywhere', wrong: [['it is biggest in the biggest resistor', 'There is only one path, so the same current flows through all of it.'], ['it splits between the resistors', 'Current splits only in parallel branches.'], ['it is used up along the way', 'Current isn’t used up; energy is.']], why: 'a series circuit has only one path' },
  { q: 'In a parallel circuit, how does the voltage across each branch compare with the source?', a: 'each branch gets the full source voltage', wrong: [['the voltage is shared between the branches', 'That is series. Each parallel branch connects straight across the source.'], ['only the first branch gets voltage', 'Every branch is connected across the source.'], ['it is zero', 'Then no current would flow.']], why: 'every branch connects directly to both ends of the source' },
  { q: 'Two bulbs are in series and one burns out. What happens to the other?', a: 'it goes out too', wrong: [['it gets brighter', 'The only path is broken, so no current flows.'], ['nothing changes', 'In series there is only one path.'], ['it gets dimmer but stays on', 'An open circuit carries no current at all.']], why: 'a break anywhere in a series circuit stops the current everywhere' },
  { q: 'Why are the outlets in a house wired in parallel?', a: 'each device gets the full voltage and works on its own', wrong: [['to use less wire', 'Parallel wiring uses more wire, not less.'], ['so all devices turn off together', 'That would be series, and very annoying.'], ['so the current is the same in every device', 'That is true only in series.']], why: 'turning one device off doesn’t affect the others' },
  { q: 'What happens to the total current from the source when you add another branch in parallel?', a: 'it increases', wrong: [['it decreases', 'Another path lowers the total resistance, so more current flows.'], ['it stays the same', 'The new branch draws its own current, added to the rest.'], ['it drops to zero', 'Adding a path doesn’t break the circuit.']], why: 'currents in parallel branches add up; total resistance goes down' },
  { q: 'How is an ammeter connected to measure the current through a bulb?', a: 'in series with the bulb', wrong: [['in parallel with the bulb', 'That is how a voltmeter is connected.'], ['across the battery only', 'It must be in the path the current takes through the bulb.'], ['it doesn’t need to be connected', 'Meters must be part of the circuit.']], why: 'the current has to flow through the ammeter; a voltmeter goes in parallel' },
]

/* =================== Power and energy =================== */
function power(rng: Rng): Problem {
  const V = rng.pick([3, 6, 9, 12, 120, 240])
  const I = rng.pick(V >= 120 ? [0.5, 1, 2, 5, 10, 12.5] : [0.2, 0.5, 1, 1.5, 2, 3])
  const P = V * I
  const mode = rng.pick(['P', 'P', 'I', 'V'] as const)
  const sol: Line[] = [{ math: <>P = VI</>, note: 'power = voltage × current' }]
  if (mode === 'P') {
    const steps: PStep[] = [{ ask: 'The power:', choices: numChoices(rng, P, [[V / I, 'Multiply voltage by current: P = VI.'], [V + I, 'Multiply, don’t add.'], [I / V, 'Multiply voltage by current: P = VI.']], (x) => `${nm(x, 2)} W`) }]
    return prob(<>A device draws {nm(I)} A from a {V} V source. What is its power?</>, steps, [...sol, { math: <>P = {V} V × {nm(I)} A = {nm(P, 2)} W</>, note: '' }])
  }
  if (mode === 'I') {
    const steps: PStep[] = [{ ask: 'The current:', choices: numChoices(rng, I, [[P * V, 'Divide the power by the voltage.'], [V / P, 'Power on top, voltage on the bottom.'], [P - V, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} A`) }]
    return prob(<>A {nm(P, 2)} W appliance runs on {V} V. What current does it draw?</>, steps, [...sol, { math: <>I = <Frac n="P" d="V" /> = <Frac n={`${nm(P, 2)} W`} d={`${V} V`} /> = {nm(I, 2)} A</>, note: 'divide both sides by V' }])
  }
  const steps: PStep[] = [{ ask: 'The voltage:', choices: numChoices(rng, V, [[P * I, 'Divide the power by the current.'], [I / P, 'Power on top, current on the bottom.'], [P - I, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} V`) }]
  return prob(<>A {nm(P, 2)} W device draws {nm(I)} A. What voltage is it running on?</>, steps, [...sol, { math: <>V = <Frac n="P" d="I" /> = <Frac n={`${nm(P, 2)} W`} d={`${nm(I)} A`} /> = {V} V</>, note: 'divide both sides by I' }])
}

const DEVICES: [string, number][] = [['space heater', 1500], ['hair dryer', 1200], ['microwave', 1000], ['TV', 150], ['laptop', 60], ['LED bulb', 10], ['gaming console', 200], ['toaster', 800], ['clothes dryer', 3000], ['fridge', 400]]
function cost(rng: Rng): Problem {
  const [dev, W] = rng.pick(DEVICES)
  const h = rng.pick([2, 3, 4, 5, 6, 8, 10, 24, 30, 50, 100])
  const rate = rng.pick([8, 10, 12, 13, 15, 20])
  const kWh = (W / 1000) * h
  const dollars = (kWh * rate) / 100
  const steps: PStep[] = [
    {
      ask: 'Step 1: the energy used',
      choices: numChoices(rng, kWh, [[W * h, 'Change watts to kilowatts first: divide by 1000.'], [W / 1000, 'Multiply by the number of hours.'], [(W / 1000) / h, 'Energy = power × time: multiply by the hours.']], (x) => `${nm(x, 3)} kWh`),
      show: showLine(`${nm(W / 1000, 3)} kW × ${h} h = ${nm(kWh, 3)} kWh`),
    },
    { ask: 'Step 2: the cost', choices: numChoices(rng, dollars, [[kWh * rate, `${nm(kWh * rate, 2)} is in cents: divide by 100 for dollars.`], [(W * h * rate) / 100, 'Use kilowatt-hours, not watt-hours.'], [rate / 100, 'Multiply the rate by the energy used.']], (x) => money(x)) },
  ]
  return prob(<>A {W} W {dev} runs for {h} hours. Electricity costs {rate}¢ per kWh. How much does it cost to run?</>, steps, [
    { math: <>{W} W = {nm(W / 1000, 3)} kW</>, note: 'divide by 1000' },
    { math: <>E = P × t = {nm(W / 1000, 3)} kW × {h} h = {nm(kWh, 3)} kWh</>, note: 'energy = power × time' },
    { math: <>cost = {nm(kWh, 3)} kWh × {rate}¢ = {nm(kWh * rate, 2)}¢ = {money(dollars)}</>, note: 'energy × price per kWh' },
  ])
}

function efficiency(rng: Rng): Problem {
  const pairs: [string, number, number][] = [['incandescent bulb', 100, 5], ['LED bulb', 10, 4], ['electric motor', 500, 400], ['kettle', 2000, 1800], ['phone charger', 20, 16], ['car engine', 1000, 250], ['solar panel', 1000, 200]]
  const [dev, input, useful] = rng.pick(pairs)
  const k = rng.pick([1, 2, 3])
  const IN = input * k, OUT = useful * k
  const eff = (OUT / IN) * 100
  const steps: PStep[] = [{ ask: 'Efficiency:', choices: numChoices(rng, eff, [[(IN / OUT) * 100, 'Useful output goes on top: efficiency can never be more than 100%.'], [OUT / IN, 'Multiply by 100 to get a percentage.'], [100 - eff, 'That’s the percentage wasted.']], (x) => `${nm(x, 2)}%`) }]
  return prob(<>A {dev} uses {IN} J of electrical energy and gives out {OUT} J of useful energy. What is its efficiency?</>, steps, [
    { math: <>efficiency = <Frac n="useful energy out" d="total energy in" /> × 100% = <Frac n={`${OUT} J`} d={`${IN} J`} /> × 100% = {nm(eff, 2)}%</>, note: 'the rest is wasted, mostly as heat' },
  ])
}


/* =================== Topics from the SNC1W guide =================== */
const INDUCTION: Q[] = [
  { q: 'A negatively charged rod touches a neutral electroscope. What charge does the electroscope get?', a: 'negative', wrong: [['positive', 'Charging by contact gives the SAME sign as the rod.'], ['none', 'Electrons move from the rod onto the electroscope.'], ['both, equally', 'It ends with extra electrons.']], why: 'contact: same sign as the charging object' },
  { q: 'Two neutral objects are rubbed together. How do their charges compare afterwards?', a: 'opposite signs, equal amounts', wrong: [['the same sign', 'One gains the electrons the other loses.'], ['both stay neutral', 'Rubbing moves electrons.'], ['opposite signs, but one has much more', 'Every electron gained by one was lost by the other.']], why: 'friction: opposite, equal charges' },
  { q: 'A negative rod is held near (not touching) a neutral metal sphere. What happens in the sphere?', a: 'electrons move to the far side', wrong: [['protons move toward the rod', 'Protons stay in the nucleus; only electrons move.'], ['the sphere becomes negative overall', 'No charge enters or leaves: it stays neutral overall.'], ['nothing happens', 'The rod repels electrons in the sphere.']], why: 'induced charge separation; the near side becomes positive' },
  { q: 'In charging by induction with grounding, what sign does the object end up with?', a: 'the opposite sign to the rod', wrong: [['the same sign as the rod', 'That is charging by contact.'], ['no charge', 'Grounding lets charge flow on or off, leaving a net charge.'], ['it depends on the colour', 'Only the rod’s sign matters.']], why: 'remove the ground first, then the rod' },
  { q: 'When charging by induction, what must you remove first?', a: 'the ground connection', wrong: [['the charged rod', 'If the rod goes first, the charge flows back through the ground.'], ['the electroscope leaves', 'The leaves aren’t removed.'], ['nothing: remove both at once', 'Order matters.']], why: 'ground off first, then the rod' },
  { q: 'Why does pure water conduct electricity poorly?', a: 'it has very few dissolved ions', wrong: [['it has no electrons', 'Water molecules have electrons; they just aren’t free to carry current.'], ['it is a metal', 'Water is not a metal.'], ['it is always frozen', 'Liquid pure water conducts poorly too.']], why: 'dissolved salts make tap and salt water conduct' },
  { q: 'What does a lightning rod do?', a: 'gives lightning a safe path to the ground', wrong: [['attracts more storms', 'It doesn’t create storms.'], ['stores the lightning’s energy', 'It conducts it safely into the ground.'], ['stops clouds becoming charged', 'Clouds still charge up.']], why: 'grounding' },
]

const CIRCUIT: Q[] = [
  { q: 'Which part of a circuit changes electrical energy into another form?', a: 'the load', wrong: [['the source', 'The source supplies the energy.'], ['the switch', 'The switch opens and closes the circuit.'], ['the wires', 'Wires carry the current.']], why: 'bulbs, motors, buzzers, resistors' },
  { q: 'What is the unit of resistance?', a: 'the ohm (Ω)', wrong: [['the ampere (A)', 'Amperes measure current.'], ['the volt (V)', 'Volts measure potential difference.'], ['the coulomb (C)', 'Coulombs measure charge.']], why: 'I in A, V in V, R in Ω, Q in C' },
  { q: 'How is a voltmeter connected to measure the voltage across a bulb?', a: 'in parallel, across the bulb', wrong: [['in series with the bulb', 'That’s how an ammeter goes.'], ['between the battery terminals only', 'Put it across the component you are measuring.'], ['it doesn’t matter', 'A voltmeter in series blocks the current.']], why: 'ammeter in series, voltmeter in parallel' },
  { q: 'What does a fuse or circuit breaker do?', a: 'opens the circuit if the current gets too high', wrong: [['makes the current bigger', 'It protects against too much current.'], ['stores energy', 'That’s a battery.'], ['changes AC to DC', 'That’s an adapter.']], why: 'protection from overheating and fires' },
  { q: 'Household outlets in Canada supply…', a: 'alternating current (AC) at 60 Hz', wrong: [['direct current (DC)', 'Batteries supply DC.'], ['static electricity', 'Static charge stays in place.'], ['AC at 1 Hz', 'It switches direction 60 times a second.']], why: 'AC changes direction back and forth' },
  { q: 'Which change makes a wire’s resistance bigger?', a: 'making it longer', wrong: [['making it thicker', 'A thicker wire has LESS resistance.'], ['making it colder', 'Cooling a metal usually lowers resistance.'], ['using copper instead of nichrome', 'Copper is a better conductor: less resistance.']], why: 'length, thickness, material and temperature' },
  { q: 'Is current “used up” by a bulb in a series circuit?', a: 'no: the current is the same before and after the bulb', wrong: [['yes: there is less current after the bulb', 'Energy is transferred, not current.'], ['yes: all of it', 'Then the circuit would stop.'], ['only in parallel circuits', 'Current isn’t used up anywhere.']], why: 'the bulb transforms energy; charge keeps flowing' },
  { q: 'Which way does conventional current flow?', a: 'from + to −', wrong: [['from − to +', 'That is the direction electrons flow.'], ['both ways at once', 'In DC, current flows one way.'], ['it doesn’t flow', 'Current is a flow of charge.']], why: 'electron flow goes the other way, − to +' },
]

function ohmConv(rng: Rng): Problem {
  const milli = rng.chance(0.5)
  if (milli) {
    const mA = rng.pick([50, 100, 150, 200, 250, 400, 500, 750]), R = rng.pick([10, 20, 30, 40, 60, 80, 120])
    const I = mA / 1000, V = I * R
    const steps: PStep[] = [
      { ask: 'Step 1: the current in amperes', choices: numChoices(rng, I, [[mA, 'Change milliamps to amps first.'], [mA / 100, '1 A = 1000 mA.'], [mA * 1000, 'Milliamps are smaller than amps: the number gets smaller.']], (x) => `${nm(x, 3)} A`), show: showLine(<>{mA} mA × <Frac n="1 A" d="1000 mA" /> = {nm(I, 3)} A</>) },
      { ask: 'Step 2: the voltage', choices: numChoices(rng, V, [[mA * R, 'Use amps, not milliamps.'], [R / I, 'V = IR: multiply.'], [V * 10, '1 A = 1000 mA.']], (x) => `${nm(x, 2)} V`) },
    ]
    return prob(<>A current of {mA} mA flows through a {R} Ω resistor. What is the voltage across it?</>, steps, [
      { math: <>{mA} mA × <Frac n="1 A" d="1000 mA" /> = {nm(I, 3)} A</>, note: 'convert first' },
      { math: <>V = IR = ({nm(I, 3)} A)({R} Ω) = {nm(V, 2)} V</>, note: '' },
    ])
  }
  const kOhm = rng.pick([1, 2, 4, 5, 10]), I = rng.pick([0.002, 0.005, 0.01, 0.02]), R = kOhm * 1000, V = I * R
  const steps: PStep[] = [
    { ask: 'Step 1: the resistance in ohms', choices: numChoices(rng, R, [[kOhm, 'Change kilohms to ohms first.'], [kOhm / 1000, 'Kilohms are bigger than ohms: the number gets bigger.'], [kOhm * 100, '1 kΩ = 1000 Ω.']], (x) => `${nm(x, 3)} Ω`), show: showLine(<>{kOhm} kΩ × <Frac n="1000 Ω" d="1 kΩ" /> = {R} Ω</>) },
    { ask: 'Step 2: the voltage', choices: numChoices(rng, V, [[I * kOhm, 'Use ohms, not kilohms.'], [R / I, 'V = IR: multiply.'], [V / 10, '1 kΩ = 1000 Ω.']], (x) => `${nm(x, 3)} V`) },
  ]
  return prob(<>A current of {nm(I, 3)} A flows through a {kOhm} kΩ resistor. What is the voltage across it?</>, steps, [
    { math: <>{kOhm} kΩ × <Frac n="1000 Ω" d="1 kΩ" /> = {R} Ω</>, note: 'convert first' },
    { math: <>V = IR = ({nm(I, 3)} A)({R} Ω) = {nm(V, 2)} V</>, note: '' },
  ])
}

const TRANSFORM: Q[] = [
  { q: 'What energy transformation happens in a battery powering a flashlight?', a: 'chemical → electrical', wrong: [['electrical → chemical', 'That happens while a battery is CHARGING.'], ['light → electrical', 'That is a solar panel.'], ['kinetic → electrical', 'That is a generator.']], why: 'a battery stores chemical energy' },
  { q: 'What energy transformation happens in an electric motor?', a: 'electrical → kinetic', wrong: [['kinetic → electrical', 'That is a generator.'], ['electrical → chemical', 'That is charging a battery.'], ['light → thermal', 'Motors make motion.']], why: 'plus some wasted thermal and sound energy' },
  { q: 'What energy transformation happens in a solar panel?', a: 'light → electrical', wrong: [['electrical → light', 'That is a light bulb.'], ['thermal → chemical', 'Solar panels make electricity directly.'], ['chemical → electrical', 'That is a battery.']], why: 'photovoltaic cells' },
  { q: 'An incandescent bulb gets hot. What happened to the “wasted” energy?', a: 'it became thermal energy', wrong: [['it was destroyed', 'Energy is never destroyed.'], ['it went back into the battery', 'It leaves as heat.'], ['it turned into matter', 'It became thermal energy.']], why: 'law of conservation of energy' },
  { q: 'Why is an LED bulb better than an incandescent bulb?', a: 'more of its energy becomes light, less becomes heat', wrong: [['it uses more energy', 'It uses far less.'], ['it makes no heat at all', 'Every device wastes some energy.'], ['it creates energy', 'No device creates energy.']], why: 'higher efficiency' },
  { q: 'A device has an efficiency of 120%. What went wrong?', a: 'input and output were swapped in the formula', wrong: [['nothing: some devices are over 100%', 'No device can put out more energy than it takes in.'], ['the device creates energy', 'Energy can’t be created.'], ['the units were in kWh', 'The units cancel either way.']], why: 'efficiency = useful output over total input × 100%' },
]

const SOURCES: Q[] = [
  { q: 'Which energy source is non-renewable?', a: 'nuclear (uranium)', wrong: [['wind', 'Wind keeps blowing: renewable.'], ['hydroelectric', 'The water cycle keeps refilling the reservoir.'], ['solar', 'Sunlight keeps coming.']], why: 'uranium is mined and runs out; nuclear is low-carbon but not renewable' },
  { q: 'Where does most of Ontario’s electricity come from?', a: 'nuclear and hydroelectric', wrong: [['coal', 'Ontario phased out coal by 2014.'], ['solar only', 'Solar is a small part.'], ['oil', 'Oil makes very little of Ontario’s electricity.']], why: 'plus natural gas, wind and solar' },
  { q: 'What is the main challenge with wind and solar power?', a: 'they are intermittent: not always available', wrong: [['they release greenhouse gases when running', 'They don’t burn fuel.'], ['they run out', 'They are renewable.'], ['they make radioactive waste', 'That is nuclear.']], why: 'battery storage and smart grids help' },
  { q: 'How does a generator make electricity?', a: 'a turbine spins a coil of wire in a magnetic field', wrong: [['it burns fuel inside the wires', 'Burning may spin the turbine, but the coil and magnet make the current.'], ['sunlight hits a coil', 'That isn’t how a generator works.'], ['it stores charge like a battery', 'It produces current from motion.']], why: 'electromagnetic induction' },
  { q: 'Which is a challenge of large hydroelectric dams for some First Nations communities?', a: 'flooding of land used for hunting and living', wrong: [['they burn coal', 'Dams use moving water.'], ['they produce radioactive waste', 'That is nuclear.'], ['they cause acid rain', 'Burning fossil fuels causes acid rain.']], why: 'renewable doesn’t mean no impact' },
  { q: 'What is a phantom (standby) load?', a: 'power a device uses while switched off but plugged in', wrong: [['a device that makes its own energy', 'No device makes energy.'], ['a short circuit', 'That is a path with almost no resistance.'], ['a type of battery', 'It is wasted energy.']], why: 'unplugging or power bars save energy' },
]

export const electricityKinds: Kind[] = [
  { id: 'charging', label: 'Charging by friction', group: 'Static electricity', make: charging },
  { id: 'static', label: 'Charges, conductors & insulators', group: 'Static electricity', make: bank(STATIC) },
  { id: 'induction', label: 'Contact, induction & discharge', group: 'Static electricity', make: bank(INDUCTION) },
  { id: 'circuit', label: 'Circuit parts, units & meters', group: 'Circuits', make: bank(CIRCUIT) },
  { id: 'ohm', label: 'Ohm’s law', group: 'Circuits', make: ohm },
  { id: 'ohmconv', label: 'Ohm’s law with mA & kΩ', group: 'Circuits', make: ohmConv },
  { id: 'rtotal', label: 'Total resistance', group: 'Circuits', make: rtotal },
  { id: 'rules', label: 'Series & parallel rules', group: 'Circuits', make: bank(RULES) },
  { id: 'power', label: 'Power: P = VI', group: 'Energy', make: power },
  { id: 'cost', label: 'Cost of electricity', group: 'Energy', make: cost },
  { id: 'efficiency', label: 'Efficiency', group: 'Energy', make: efficiency },
  { id: 'etransform', label: 'Energy transformations', group: 'Energy', make: bank(TRANSFORM) },
  { id: 'sources', label: 'Producing electricity', group: 'Energy', make: bank(SOURCES) },
]
