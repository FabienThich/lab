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
    const steps: PStep[] = [{ ask: 'The current:', choices: numChoices(rng, I, [[V * R, 'Divide the voltage by the resistance: I = V ÷ R.'], [R / V, 'Flip it: I = V ÷ R.'], [V - R, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} A`) }]
    return prob(<>A {nm(V, 2)} V battery is connected to a {R} Ω resistor. What current flows?</>, steps, [...sol, { math: <>I = <Frac n="V" d="R" /> = <Frac n={`${nm(V, 2)} V`} d={`${R} Ω`} /> = {nm(I, 2)} A</>, note: 'divide both sides by R' }])
  }
  const steps: PStep[] = [{ ask: 'The resistance:', choices: numChoices(rng, R, [[V * I, 'Divide the voltage by the current: R = V ÷ I.'], [I / V, 'Flip it: R = V ÷ I.'], [V - I, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} Ω`) }]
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
    const steps: PStep[] = [{ ask: 'The current:', choices: numChoices(rng, I, [[P * V, 'Divide the power by the voltage: I = P ÷ V.'], [V / P, 'Flip it: I = P ÷ V.'], [P - V, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} A`) }]
    return prob(<>A {nm(P, 2)} W appliance runs on {V} V. What current does it draw?</>, steps, [...sol, { math: <>I = <Frac n="P" d="V" /> = <Frac n={`${nm(P, 2)} W`} d={`${V} V`} /> = {nm(I, 2)} A</>, note: 'divide both sides by V' }])
  }
  const steps: PStep[] = [{ ask: 'The voltage:', choices: numChoices(rng, V, [[P * I, 'Divide the power by the current: V = P ÷ I.'], [I / P, 'Flip it: V = P ÷ I.'], [P - I, 'Divide, don’t subtract.']], (x) => `${nm(x, 2)} V`) }]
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

export const electricityKinds: Kind[] = [
  { id: 'charging', label: 'Charging by friction', group: 'Static electricity', make: charging },
  { id: 'static', label: 'Charges, conductors & insulators', group: 'Static electricity', make: bank(STATIC) },
  { id: 'ohm', label: 'Ohm’s law', group: 'Circuits', make: ohm },
  { id: 'rtotal', label: 'Total resistance', group: 'Circuits', make: rtotal },
  { id: 'rules', label: 'Series & parallel rules', group: 'Circuits', make: bank(RULES) },
  { id: 'power', label: 'Power: P = VI', group: 'Energy', make: power },
  { id: 'cost', label: 'Cost of electricity', group: 'Energy', make: cost },
  { id: 'efficiency', label: 'Efficiency', group: 'Energy', make: efficiency },
]
