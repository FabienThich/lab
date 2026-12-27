/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { Rng } from '../../lib/rng'
import { bank, one, prob, showLine, type Fact } from '../common'
import { Frac } from '../../components/ui'
import { nm, numChoices } from '../fmt'
import type { Kind, Problem } from '../types'

/* Grade 9 science (SNC1W), Strand A: reading a short program that models science, and judging data and sources. */

/* =================== Reading code =================== */
/** a program in plain words, one instruction a line (indented lines repeat) */
const Code = ({ lines }: { lines: string[] }) => (
  <span className="my-3 block rounded-lg border border-line bg-page p-3 font-mono text-base leading-relaxed">
    {lines.map((l, i) => (
      <span key={i} className="flex">
        <span className="mr-3 text-muted select-none">{i + 1}</span>
        <span className={l.startsWith(' ') ? 'pl-8' : ''}>{l.trim()}</span>
      </span>
    ))}
  </span>
)
const num = (x: number) => (Number.isInteger(x) && Math.abs(x) >= 10000 ? x.toLocaleString('en-CA') : nm(x, 2))
const DEBUG: { goal: string; lines: string[]; a: string; wrong: [string, string][]; why: string }[] = [
  { goal: 'This program should show the density of a block, but the answer is wrong.', lines: ['set mass to 40', 'set volume to 5', 'set density to volume divided by mass', 'show density'], a: 'line 3', wrong: [['line 1', 'The mass is stored correctly.'], ['line 2', 'The volume is stored correctly.'], ['line 4', 'It shows the right variable.']], why: 'density is mass divided by volume' },
  { goal: 'This program should show a population after 5 years of growth, but it stops too early.', lines: ['set population to 100', 'repeat 4 times:', '    add 20 to population', 'show population'], a: 'line 2', wrong: [['line 1', 'The starting population is fine.'], ['line 3', 'The growth each year is fine.'], ['line 4', 'It shows the right variable.']], why: 'five years need five repeats' },
  { goal: 'This program should show the voltage across a resistor, but the answer is wrong.', lines: ['set current to 2', 'set resistance to 6', 'set voltage to current plus resistance', 'show voltage'], a: 'line 3', wrong: [['line 1', 'The current is stored correctly.'], ['line 2', 'The resistance is stored correctly.'], ['line 4', 'It shows the right variable.']], why: 'voltage is current times resistance' },
  { goal: 'This program should model bacteria that double every hour, but they grow too slowly.', lines: ['set bacteria to 50', 'repeat 6 times:', '    add 2 to bacteria', 'show bacteria'], a: 'line 3', wrong: [['line 1', 'The starting number is fine.'], ['line 2', 'Six repeats model six hours.'], ['line 4', 'It shows the right variable.']], why: 'doubling means multiplying by 2, not adding 2' },
  { goal: 'This program should warn people when a freezer is too warm, but it warns when it is cold.', lines: ['read temperature', 'if temperature is less than −10:', '    show “too warm”', 'otherwise:', '    show “OK”'], a: 'line 2', wrong: [['line 1', 'It reads the sensor correctly.'], ['line 3', 'This message is right for a warm freezer.'], ['line 5', 'This message is right for a cold freezer.']], why: 'it should check for “greater than −10”' },
  { goal: 'This program should show the population every year, but it shows only the last one.', lines: ['set population to 80', 'repeat 3 times:', '    add 10 to population', 'show population'], a: 'line 4', wrong: [['line 1', 'The starting population is fine.'], ['line 2', 'The number of repeats is fine.'], ['line 3', 'The growth is fine.']], why: 'line 4 must be indented, so it repeats too' },
]
function code9(rng: Rng): Problem {
  const mode = rng.pick(['step', 'step', 'times', 'times', 'if', 'debug'] as const)
  if (mode === 'debug') {
    const d = rng.pick(DEBUG)
    return prob(<>{d.goal}<Code lines={d.lines} />Which line has the mistake?</>, [one(rng, 'The mistake is in:', d.a, d.wrong)], [{ math: <>{d.a}</>, note: d.why }])
  }
  if (mode === 'if') {
    const [name, cut, hi, lo, vals, unit] = rng.pick([
      ['temperature', 0, 'liquid', 'solid', [-15, -4, 6, 22], ' °C'], ['pH', 7, 'basic', 'acidic or neutral', [3, 5, 8, 11], ''], ['dissolved oxygen', 5, 'healthy lake', 'fish at risk', [2, 4, 7, 9], ' mg/L'],
    ] as [string, number, string, string, number[], string][])
    const v = rng.pick(vals), right = v > cut ? hi : lo
    return prob(<>What does this program show when the {name} is <strong>{nm(v)}{unit}</strong>?<Code lines={[`read ${name}`, `if ${name} is greater than ${cut}:`, `    show “${hi}”`, 'otherwise:', `    show “${lo}”`]} /></>, [one(rng, 'It shows:', right, [
      [v > cut ? lo : hi, `Is ${nm(v)} greater than ${cut}?`], [`${hi}, then ${lo}`, 'Only one of the two branches runs.'], ['nothing', 'One of the two branches always runs.'],
    ])], [{ math: <>{nm(v)} is {v > cut ? 'greater' : 'not greater'} than {cut}</>, note: `so the program runs the ${v > cut ? '“if”' : '“otherwise”'} part` }, { math: <>{right}</>, note: 'only that branch runs' }])
  }
  const n = rng.int(2, 4)
  if (mode === 'step') {
    const [name, start, d, setting] = rng.pick([
      ['population', 100, 20, 'a deer population'], ['population', 250, 50, 'a rabbit population'], ['population', 90, -15, 'a population of cod'], ['temperature', 80, -12, 'a cooling cup of tea'], ['temperature', 20, 15, 'a heated beaker of water'], ['height', 5, 3, 'a growing bean plant'], ['mass', 60, -8, 'a melting block of ice'],
    ] as [string, number, number, string][])
    const v = start + n * d, word = d > 0 ? 'add' : 'subtract', join = d > 0 ? 'to' : 'from'
    const vals = Array.from({ length: n + 1 }, (_, k) => start + k * d)
    return prob(<>This program models {setting}. What does it show?<Code lines={[`set ${name} to ${start}`, `repeat ${n} times:`, `    ${word} ${Math.abs(d)} ${join} ${name}`, `show ${name}`]} /></>, [{ ask: 'It shows:', choices: numChoices(rng, v, [[start + d, `Line 3 runs ${n} times, not once.`], [v + d, 'You repeated once too often.'], [v - d, 'You stopped one repeat too early.']], num) }],
      [{ math: <>{vals.map(num).join(' → ')}</>, note: `line 3 runs ${n} times` }, { math: <>{num(v)}</>, note: 'line 4 runs once, after the repeats' }])
  }
  const [name, start, k, setting] = rng.pick([
    ['bacteria', 50, 2, 'bacteria that double every hour'], ['bacteria', 100, 3, 'bacteria that triple every day'], ['cells', 20, 2, 'yeast cells that double every two hours'], ['energy', 100000, 0.1, 'energy moving up a food chain, where 10% passes on'], ['energy', 50000, 0.1, 'energy moving up a food chain, where 10% passes on'], ['snow', 80, 0.5, 'snow that melts to half its depth each day'],
  ] as [string, number, number, string][])
  const v = start * k ** n
  return prob(<>This program models {setting}. What does it show?<Code lines={[`set ${name} to ${start}`, `repeat ${n} times:`, `    multiply ${name} by ${k}`, `show ${name}`]} /></>, [{ ask: 'It shows:', choices: numChoices(rng, v, [[start * k * n, `Multiply by ${k} again and again; don’t multiply by ${n}.`], [start * k ** (n - 1), 'You stopped one repeat too early.'], [start * k ** (n + 1), 'You repeated once too often.'], [start * k, `Line 3 runs ${n} times, not once.`]], num) }],
    [{ math: <>{Array.from({ length: n + 1 }, (_, i) => num(start * k ** i)).join(' → ')}</>, note: `line 3 runs ${n} times` }, { math: <>{num(v)}</>, note: 'line 4 runs once, after the repeats' }])
}

/* =================== Data and sources =================== */
const DATA: Fact[] = [
  { q: 'Which graph is best for showing how temperature changes over time?', a: 'a line graph', wrong: [['a circle graph', 'That shows parts of a whole.'], ['a bar graph', 'Bars compare separate groups.'], ['a pictograph', 'That compares amounts, not change over time.']], why: 'time and temperature both change continuously' },
  { q: 'Which graph is best for comparing the number of birds of five species?', a: 'a bar graph', wrong: [['a line graph', 'The species are separate groups, so joining them with a line means nothing.'], ['a scatter plot', 'That needs two number variables.'], ['a line of best fit', 'That goes with a scatter plot.']], why: 'each species is its own category' },
  { q: 'On a graph of plant height against amount of water, what goes on the horizontal axis?', a: 'the amount of water', wrong: [['the plant height', 'The dependent variable goes up the side.'], ['the type of soil', 'That is a controlled variable.'], ['the title', 'The title goes above the graph.']], why: 'the independent variable goes along the bottom' },
  { q: 'Why do scientists repeat an experiment several times?', a: 'to make the results more reliable', wrong: [['to change the hypothesis', 'The hypothesis stays the same during the tests.'], ['to use up the materials', 'Repeating is about trusting the results.'], ['to get the answer they want', 'Data must not be picked to fit.']], why: 'one trial can be off by chance' },
  { q: 'Which source is most reliable for a report on climate change?', a: 'a peer-reviewed study', wrong: [['an anonymous blog post', 'No one is responsible for checking it.'], ['a company’s advertisement', 'It is trying to sell something.'], ['a comment on a video', 'Anyone can write one.']], why: 'other experts check a study before it is published' },
  { q: 'What does it mean for a source to be biased?', a: 'it favours one side instead of giving all the facts', wrong: [['it is out of date', 'That is a problem too, but it isn’t bias.'], ['it has many numbers', 'Numbers alone don’t make a source biased.'], ['it was written by a scientist', 'Scientists can write fair or unfair reports.']], why: 'ask who wrote it, and what they gain' },
  { q: 'A bottled-water company pays for a study that says tap water is bad. What should you do?', a: 'look for independent studies before believing it', wrong: [['believe it: it is a study', 'The company gains if you believe it.'], ['ignore all studies', 'Independent, peer-reviewed studies are worth reading.'], ['share it right away', 'Check it first.']], why: 'whoever pays may have a reason to want one result' },
  { q: 'Your group used information from a website in your report. What must you do?', a: 'cite the source', wrong: [['nothing, if you changed a few words', 'The ideas still came from someone else.'], ['say it was your own idea', 'That is plagiarism.'], ['leave out the author’s name', 'Give the author credit.']], why: 'readers can then check it, and the author gets credit' },
  { q: 'Every reading on a balance is 2 g too high because it wasn’t set to zero. Would more trials fix this?', a: 'no: every trial has the same error', wrong: [['yes: errors always average out', 'Only random errors average out.'], ['yes: the balance fixes itself', 'It must be set to zero.'], ['no: balances are never accurate', 'They are, once set to zero.']], why: 'set the balance to zero, or subtract 2 g from each reading' },
]
const dataFact = bank(DATA)
function datasrc(rng: Rng): Problem {
  if (rng.chance(0.45)) return dataFact(rng)
  const [what, unit, base] = rng.pick([['the height of a plant', 'cm', 20], ['the time for sugar to dissolve', 's', 40], ['the temperature of a mixture', '°C', 30], ['the mass of a precipitate', 'g', 12], ['the heart rate after exercise', 'beats/min', 120]] as [string, string, number][])
  const mean = base + rng.int(-4, 6), d = rng.int(1, 3), e = rng.int(1, 3)
  const good = rng.shuffle([mean - d, mean + e, mean + d - e]), sum = good.reduce((a, b) => a + b, 0)
  const show = (x: number) => `${nm(x, 1)} ${unit}`
  if (rng.chance(0.5)) return prob(<>Three trials measure {what}: <strong>{good.join(', ')}</strong> {unit}. What is the mean?</>, [{ ask: 'The mean:', choices: numChoices(rng, mean, [[sum, 'Divide the sum by the number of trials.'], [sum / 2, 'There are 3 trials: divide by 3.'], [Math.max(...good), 'That is the highest value.']], show) }],
    [{ math: <>mean = <Frac n={good.join(' + ')} d="3" /> = <Frac n={sum} d="3" /> = {show(mean)}</>, note: 'add the trials, then divide by how many there are' }], () => (sum === 3 * mean ? null : 'mean is wrong'))
  const odd = mean * rng.pick([2, 3]), all = rng.shuffle([...good, odd])
  return prob(<>Four trials measure {what}: <strong>{all.join(', ')}</strong> {unit}. One trial was clearly spoiled by a mistake. What is the mean of the others?</>, [
    { ask: 'Step 1: which value is the outlier?', choices: numChoices(rng, odd, good.map((g): [number, string] => [g, 'This is close to the others. Which one is far from the rest?']), show), show: showLine(<>outlier: {show(odd)}</>) },
    { ask: 'The mean without it:', choices: numChoices(rng, mean, [[(sum + odd) / 4, 'Leave the outlier out.'], [sum / 4, 'Without the outlier there are 3 trials: divide by 3.'], [sum, 'Divide the sum by 3.']], show) },
  ], [{ math: <>outlier: {show(odd)}</>, note: 'far from the other three; say in your report that you left it out, and why' }, { math: <>mean = <Frac n={good.join(' + ')} d="3" /> = {show(mean)}</>, note: 'divide by 3, the number of trials that are left' }], () => (sum === 3 * mean ? null : 'mean is wrong'))
}

export const skillsKinds2: Kind[] = [
  { id: 'code9', label: 'Reading a simple program', group: 'Coding', make: code9 },
  { id: 'datasrc', label: 'Averages, graphs & sources', group: 'Investigation', make: datasrc },
]
