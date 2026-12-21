/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 science (SNC1W), Strand A: STEM investigation skills, woven through every unit (measurement, scientific
   notation, the experimentation process, lab safety and WHMIS). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[]): Problem => ({ prompt, steps, solution, check: () => checkChoices(steps) })
const one = (rng: Rng, ask: ReactNode, right: string, wrong: [string, ReactNode][]): PStep => ({
  ask,
  choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))),
})
type Q = { q: string; a: string; wrong: [string, string][]; why: string }
const bank = (list: Q[]) => (rng: Rng): Problem => {
  const it = rng.pick(list)
  return prob(<>{it.q}</>, [one(rng, 'Choose one:', it.a, it.wrong)], [{ math: <>{it.a}</>, note: it.why }])
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const pow = (e: number) => `10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map((d) => SUP[Number(d)]).join('')}`
const sciT = (m: number, e: number) => `${nm(m, 3)} × ${pow(e)}`
const plain = (x: number) => (Math.abs(x) >= 1 ? x.toLocaleString('en-CA', { maximumFractionDigits: 10 }) : x.toFixed(Math.max(0, -Math.floor(Math.log10(x)) + 2)).replace(/0+$/, ''))

/* ---------- scientific notation ---------- */
function sciNote(rng: Rng): Problem {
  const digits = rng.pick([12, 15, 25, 36, 48, 52, 67, 75, 81, 93, 125, 306, 450])
  const big = rng.chance(0.5)
  const e = big ? rng.int(3, 9) : -rng.int(2, 7)
  const m = digits / 10 ** (String(digits).length - 1)
  const x = m * 10 ** e
  const toSci = rng.chance(0.6)
  const right = toSci ? sciT(m, e) : plain(x)
  const wrong: [string, string][] = toSci
    ? [[sciT(m, -e), big ? 'A big number has a positive exponent.' : 'A small number (less than 1) has a negative exponent.'], [sciT(m * 10, e - 1), 'The first number must be from 1 to 10.'], [sciT(m, e + 1), 'Count how many places the decimal moves.']]
    : [[plain(m * 10 ** (e + 1)), 'Move the decimal exactly as many places as the exponent.'], [plain(m * 10 ** -e), big ? 'A positive exponent makes a big number.' : 'A negative exponent makes a number less than 1.'], [plain(m * 10 ** (e - 1)), 'Count the places carefully.']]
  return prob(toSci ? <>Write <strong>{plain(x)}</strong> in scientific notation.</> : <>Write <strong>{sciT(m, e)}</strong> as an ordinary number.</>, [one(rng, 'Choose one:', right, wrong)], [
    { math: <>{plain(x)} = {sciT(m, e)}</>, note: big ? `move the decimal ${e} places: a big number gets a positive exponent` : `move the decimal ${-e} places: a number less than 1 gets a negative exponent` },
    { math: <>the first number is from 1 to 10</>, note: 'on a calculator, enter it with the EE or EXP key' },
  ])
}

/* ---------- metric conversions, as multiplying by a fraction equal to 1 ---------- */
const PREFIX: [string, number][] = [['k', 3], ['', 0], ['c', -2], ['m', -3]]
function metric(rng: Rng): Problem {
  const unit = rng.pick(['m', 'g', 'L'])
  let [p1, e1] = rng.pick(PREFIX), [p2, e2] = rng.pick(PREFIX)
  while (p1 === p2 || (unit === 'L' && (p1 === 'k' || p2 === 'k'))) { [p1, e1] = rng.pick(PREFIX); [p2, e2] = rng.pick(PREFIX) }
  const v = rng.pick([2.5, 3, 4.2, 7, 12, 45, 250, 600, 1500])
  const out = v * 10 ** (e1 - e2)
  const u1 = p1 + unit, u2 = p2 + unit
  const big = e1 > e2 // converting to a smaller unit: the number gets bigger
  const [top, bot] = big ? [`${10 ** (e1 - e2)} ${u2}`, `1 ${u1}`] : [`1 ${u2}`, `${10 ** (e2 - e1)} ${u1}`]
  const steps = [one(rng, 'Choose one:', `${plain(out)} ${u2}`, [
    [`${plain(v * 10 ** (e2 - e1))} ${u2}`, big ? 'A smaller unit needs MORE of them: the number gets bigger.' : 'A bigger unit needs FEWER of them: the number gets smaller.'],
    [`${plain(out * 10)} ${u2}`, 'Count the steps between the prefixes.'],
    [`${plain(out / 10)} ${u2}`, 'Count the steps between the prefixes.'],
  ])]
  return prob(<>Convert <strong>{plain(v)} {u1}</strong> to <strong>{u2}</strong>.</>, steps, [
    { math: <>{plain(v)} {u1} × <Frac n={top} d={bot} /> = {plain(out)} {u2}</>, note: 'the fraction equals 1, so only the units change' },
    { math: <>{big ? 'smaller unit, bigger number' : 'bigger unit, smaller number'}</>, note: 'kilo = 1000, centi = 1 over 100, milli = 1 over 1000' },
  ])
}

const INQUIRY: Q[] = [
  { q: 'Students test how the amount of fertilizer affects plant height. What is the independent variable?', a: 'the amount of fertilizer', wrong: [['the plant height', 'That is what you measure: the dependent variable.'], ['the type of plant', 'That should stay the same: a controlled variable.'], ['the amount of sunlight', 'That should be controlled.']], why: 'the one thing you change on purpose; it goes on the x-axis' },
  { q: 'Students test how the amount of fertilizer affects plant height. What is the dependent variable?', a: 'the plant height', wrong: [['the amount of fertilizer', 'That is what you change: the independent variable.'], ['the size of the pots', 'That should be controlled.'], ['the room temperature', 'That should be controlled.']], why: 'what you measure; it goes on the y-axis' },
  { q: 'Why do scientists keep controlled variables the same?', a: 'so only the independent variable can cause the change', wrong: [['to make the experiment faster', 'It is about a fair test.'], ['so the results are bigger', 'It is about fairness, not size.'], ['because the teacher said so', 'It makes the test fair.']], why: 'a fair test' },
  { q: 'Which is a quantitative observation?', a: 'the solution reached 45 °C', wrong: [['the solution turned blue', 'A colour is qualitative.'], ['it smelled like vinegar', 'Smell is qualitative.'], ['the reaction was probably finished', 'That is an inference.']], why: 'quantitative = a number with a unit' },
  { q: 'Which is an inference, not an observation?', a: 'the plant wilted because it needed water', wrong: [['the leaves drooped', 'That is what you saw: an observation.'], ['the plant was 12 cm tall', 'That is a measurement.'], ['the soil was dry', 'That is what you felt or saw.']], why: 'an inference explains an observation' },
  { q: 'Which is a well-written hypothesis?', a: 'If the temperature rises, then sugar dissolves faster, because particles move faster.', wrong: [['Sugar is sweet.', 'A hypothesis predicts how one variable affects another.'], ['I will dissolve sugar in water.', 'That is part of a procedure.'], ['Does temperature matter?', 'That is a question, not a hypothesis.']], why: 'If… then… because…' },
  { q: 'Your data support your hypothesis. What should you write?', a: 'the data support the hypothesis', wrong: [['the hypothesis is proven', 'Data support or refute a hypothesis; they never prove it.'], ['the hypothesis is a law', 'A law needs many tests over time.'], ['the experiment is finished forever', 'Repeated trials and new tests can change things.']], why: 'science is always open to new evidence' },
  { q: 'Two quantities go up together. Does one cause the other?', a: 'not necessarily: correlation is not causation', wrong: [['yes, always', 'Something else could cause both.'], ['no, never', 'Sometimes it does, but you need a controlled test.'], ['only if the graph is a straight line', 'A straight line still doesn’t prove cause.']], why: 'a controlled experiment tests cause' },
  { q: 'In the engineering design process, what is a constraint?', a: 'a limit, such as cost, time or materials', wrong: [['what the design must do', 'That is a criterion.'], ['the final product', 'That is the solution.'], ['a failed prototype', 'A failed prototype is data for the next design.']], why: 'criteria: what it must do; constraints: the limits' },
]

const SAFETY: Q[] = [
  { q: 'How do you read the volume in a graduated cylinder?', a: 'at eye level, at the bottom of the meniscus', wrong: [['from above, at the top of the meniscus', 'Reading from an angle gives the wrong value.'], ['at the top edge of the cylinder', 'Read where the liquid curves.'], ['from below, at the top of the liquid', 'Use the bottom of the curve, at eye level.']], why: 'avoid parallax error' },
  { q: 'How should you smell a chemical in the lab?', a: 'waft the vapour toward your nose', wrong: [['sniff it directly', 'Never put your nose over a container.'], ['taste it first', 'Never taste anything in the lab.'], ['never: smell is useless', 'Wafting is the safe way.']], why: 'small amounts only' },
  { q: 'When diluting an acid, what is the safe order?', a: 'add acid to water', wrong: [['add water to acid', 'That can boil and splash acid.'], ['either order is fine', 'The order matters for safety.'], ['mix them in a closed bottle', 'Never seal a reaction.']], why: '“Do as you oughta, add acid to water”' },
  { q: 'Which WHMIS symbol warns of a substance that eats through skin and metal?', a: 'corrosion', wrong: [['flame', 'Flame means flammable.'], ['exclamation mark', 'That is a lesser health hazard, like an irritant.'], ['gas cylinder', 'That means gas under pressure.']], why: 'WHMIS pictograms have a red diamond border' },
  { q: 'What is a Safety Data Sheet (SDS)?', a: 'a document with a product’s hazards, handling and first aid', wrong: [['a lab report', 'A lab report is what you write.'], ['a shopping list for chemicals', 'It describes hazards.'], ['the label on a household cleaner', 'Household products use HHPS labels.']], why: 'part of WHMIS' },
  { q: 'WHMIS and HHPS are both hazard symbol systems. Where is each used?', a: 'WHMIS at work and in labs; HHPS on household products', wrong: [['WHMIS at home; HHPS in labs', 'It is the other way around.'], ['both only in hospitals', 'They are used widely.'], ['they are the same system', 'Different shapes and uses.']], why: 'HHPS frame shape shows the level: triangle, diamond, octagon' },
  { q: 'You break a glass beaker. What should you do first?', a: 'tell the teacher and use a broom, not your hands', wrong: [['pick it up with your hands', 'You could cut yourself.'], ['put it in the regular garbage', 'Broken glass goes in its own container.'], ['leave it for later', 'Report it right away.']], why: 'report spills and breakage' },
]

export const skillsKinds: Kind[] = [
  { id: 'scinote', label: 'Scientific notation', group: 'Measurement', make: sciNote },
  { id: 'metric', label: 'Metric conversions', group: 'Measurement', make: metric },
  { id: 'inquiry', label: 'Variables, observations & hypotheses', group: 'Investigation', make: bank(INQUIRY) },
  { id: 'safety', label: 'Lab safety & WHMIS', group: 'Safety', make: bank(SAFETY) },
]
