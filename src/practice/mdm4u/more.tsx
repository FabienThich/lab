/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, near, prob, q, Table, test } from '../kit'
import type { Kind, Problem } from '../types'
import { bankQ, nCr, phi, type Q } from './dmfmt'

/* MDM4U: quartiles, percentiles, box plots and histograms, two-way tables, probability distributions, choosing a
   distribution, margin of error, and judging studies and graphs. */

const p4 = (x: number) => x.toFixed(4)
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
const median = (l: number[]) => { const s = [...l].sort((a, b) => a - b), m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2 }
/** median and quartiles, leaving the middle value out of both halves */
const five = (l: number[]) => { const s = [...l].sort((a, b) => a - b), h = Math.floor(s.length / 2); return { lo: s[0], q1: median(s.slice(0, h)), med: median(s), q3: median(s.slice(-h)), hi: s[s.length - 1], low: s.slice(0, h), high: s.slice(-h) } }

/* =================== Quartiles and IQR =================== */
function iqrdm(rng: Rng): Problem {
  const n = rng.pick([7, 8, 10, 11]), c = rng.int(12, 60), data = Array.from({ length: n }, () => c + rng.int(-10, 12)), mode = rng.pick(['iqr', 'q1', 'q3', 'out', 'out'] as const), thing = rng.pick(['The daily temperatures, in °C', 'Quiz marks', 'Minutes spent on homework', 'Points scored per game'])
  if (mode === 'out') data[rng.int(0, n - 1)] = c + rng.pick([1, -1]) * rng.int(14, 34)
  if (Math.min(...data) < 1) return iqrdm(rng)
  const f = five(data), I = f.q3 - f.q1, sorted = [...data].sort((a, b) => a - b).join(', ')
  if (I < 3) return iqrdm(rng)
  const base: [string, string?][] = [[sorted, 'put the data in order'], [`median: ${nm(f.med)}`, 'it splits the data into two halves'], [`Q₁ = ${nm(f.q1)} and Q₃ = ${nm(f.q3)}`, 'the medians of the lower half and the upper half']]
  const T = <>{thing}: {data.join(', ')}.</>
  if (mode === 'out') {
    const lo = f.q1 - 1.5 * I, hi = f.q3 + 1.5 * I, out = [...new Set(data.filter((x) => x < lo || x > hi))].sort((a, b) => a - b), R = out.length ? out.join(' and ') : 'there are none'
    const ends = [f.hi, f.lo].filter((x) => !out.includes(x))
    return prob(<>{T} Use the 1.5 × IQR rule to find any outliers.</>, [ask(rng, 'Outliers:', R, [...(out.length ? [['there are none', 'Compare every value with the two fences.'] as [string, string]] : []), ...ends.map((x): [string, string] => [`${x}`, 'It is an end value, but it is inside the fences.']), [`${f.lo} and ${f.hi}`, 'Check each end value against its own fence.'], [`${[...data].sort((a, b) => a - b)[1]}`, 'It is inside the fences.']])], [...base, [`IQR = ${nm(f.q3)} − ${nm(f.q1)} = ${nm(I)}`], [`fences: ${nm(f.q1)} − 1.5(${nm(I)}) = ${nm(lo)} and ${nm(f.q3)} + 1.5(${nm(I)}) = ${nm(hi)}`, 'anything outside these is an outlier'], [`outliers: ${R}`]])
  }
  const v = { iqr: I, q1: f.q1, q3: f.q3 }[mode]
  const w: [number, string][] = mode === 'iqr' ? [[f.hi - f.lo, 'That is the range.'], [f.med - f.q1 || I + 2, 'Subtract Q₁ from Q₃, not from the median.'], [f.med, 'That is the median.'], [I + 1, 'Order the data, then find the median of each half.']] : [[mode === 'q1' ? f.q3 : f.q1, 'That is the other quartile.'], [f.med, 'That is the median, Q₂.'], [mode === 'q1' ? f.lo : f.hi, 'That is the end of the data.'], [v + 1, 'Take the median of that half, leaving out the middle value.']]
  return prob(<>{T} Find {mode === 'iqr' ? 'the interquartile range (IQR)' : mode === 'q1' ? 'the first quartile, Q₁' : 'the third quartile, Q₃'}.</>, [askNum(rng, mode === 'iqr' ? 'IQR:' : mode === 'q1' ? 'Q₁ =' : 'Q₃ =', v, w, undefined, () => v + rng.int(-6, 6))], [...base, ...(mode === 'iqr' ? [[`IQR = ${nm(f.q3)} − ${nm(f.q1)} = ${nm(I)}`, 'the spread of the middle half of the data'] as [string, string]] : [])])
}

/* =================== Percentiles =================== */
function pctdm(rng: Rng): Problem {
  const mode = rng.pick(['rank', 'count', 'normal', 'mean'] as const), O = (x: number) => { const r = Math.round(x), u = r % 10, t = r % 100; return `${r}${t > 10 && t < 14 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'}` }
  if (mode === 'rank') {
    const n = rng.pick([40, 50, 80, 120, 200, 250]), p = rng.int(5, 95), b = Math.round((n * p) / 100), v = (b / n) * 100
    if (!Number.isInteger(v)) return pctdm(rng)
    return prob(<>A student scored higher than {b} of the {n} people who wrote a contest. What is the student’s percentile?</>, [askNum(rng, 'Percentile:', v, [[100 - v === v ? v + 10 : 100 - v, 'That is the percent who did as well or better.'], [b, 'That is a number of people. Change it to a percent.'], [v / 2, 'Divide by the total and change to a percent.'], [v + 5 > 99 ? v - 5 : v + 5, 'Divide by the total and change to a percent.']], O, () => rng.int(2, 98))], [[`{${b}|${n}} × 100% = ${nm(v)}%`, 'the percent of people who scored lower'], [`${O(v)} percentile`]])
  }
  if (mode === 'count') {
    const n = rng.pick([200, 300, 400, 500, 1200]), p = rng.pick([20, 25, 30, 40, 60, 65, 70, 75, 80, 90]), v = (n * p) / 100, above = rng.chance(0.4), r = above ? n - v : v
    return prob(<>{n} students wrote a test. Mia’s mark is at the {O(p)} percentile. About how many students scored {above ? 'the same as Mia or higher' : 'lower than Mia'}?</>, [askNum(rng, 'Number of students:', r, [[n - r === r ? r + 20 : n - r, above ? 'That is the number who scored lower.' : 'That is the number who scored the same or higher.'], [p, 'That is a percent. Take that percent of the students.'], [r / 2, 'Take the percent of the total.'], [r + 15, 'Take the percent of the total.']], (x) => nm(x, 0))], [[`${p}% scored lower`, 'the meaning of a percentile'], [`${p}% of ${n} = ${v}${above ? `, so ${n} − ${v} = ${r}` : ''}`]])
  }
  if (mode === 'mean') {
    const [k, m] = rng.pick([['70', 'the mark is higher than 70% of the marks'], ['85', 'the mark is higher than 85% of the marks'], ['25', 'the mark is higher than 25% of the marks'], ['50', 'the mark is the median'], ['90', 'the mark is higher than 90% of the marks'], ['40', 'the mark is higher than 40% of the marks']])
    return prob(<>A mark is at the {k}th percentile. What does this mean?</>, [ask(rng, 'It means:', m, [[`the student got ${k}% on the test`, 'A percentile compares with other people; it isn’t the mark itself.'], [`${k} students scored lower`, 'It is a percent, not a number of students.'], [`the mark is lower than ${k}% of the marks`, 'A percentile gives the percent below, not above.']])], [[m, k === '50' ? 'half of the marks are below it' : 'a percentile is the percent of the data below a value']])
  }
  const mu = rng.pick([60, 65, 70, 72, 100]), s = rng.pick([5, 8, 10, 12]), z = rng.pick([-1.5, -1, -0.5, 0.5, 1, 1.5, 2, 0.8, 1.2]), x = mu + z * s, v = 100 * phi(z)
  return prob(<>Test scores are normally distributed with a mean of {mu} and a standard deviation of {s}. What percentile is a score of {nm(x)}?</>, [askNum(rng, 'Percentile:', v, [[100 - v, 'That is the percent above. A percentile is the percent below.'], [Math.min(99, Math.abs(x)) === Math.round(v) ? 55 : Math.min(99, Math.abs(x)), 'That is the score. Find the z-score first.'], [50 + (v - 50) / 2, 'Use the area to the left of z.'], [50, 'Only the mean is at the 50th percentile.']], O, () => rng.int(3, 97))], [[`z = {${nm(x)} − ${mu}|${s}} = ${nm(z)}`, 'how many standard deviations from the mean'], [`P(Z < ${nm(z)}) ≈ ${p4(phi(z))}`, 'the area to the left, from the z-table'], [`${O(v)} percentile`]])
}

/* =================== Box plots =================== */
type Five = { lo: number; q1: number; med: number; q3: number; hi: number }
function BoxPlot({ f, a, b, step }: { f: Five; a: number; b: number; step: number }) {
  const X = (v: number) => 20 + ((v - a) / (b - a)) * 360, ticks = Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step), ink = 'var(--color-ink)'
  return (
    <svg viewBox="0 0 400 130" className="w-full" role="img" aria-label="box plot">
      {ticks.map((t, i) => <g key={t}><line x1={X(t)} x2={X(t)} y1={15} y2={100} stroke="var(--color-line)" /><text x={X(t)} y={120} textAnchor="middle" fontSize={13} fill={ink}>{i % 2 === 0 ? t : ''}</text></g>)}
      <line x1={X(a)} x2={X(b)} y1={100} y2={100} stroke="var(--color-muted)" strokeWidth={1.5} />
      <line x1={X(f.lo)} x2={X(f.q1)} y1={55} y2={55} stroke={ink} strokeWidth={2.5} /><line x1={X(f.q3)} x2={X(f.hi)} y1={55} y2={55} stroke={ink} strokeWidth={2.5} />
      {[f.lo, f.hi].map((v) => <line key={v} x1={X(v)} x2={X(v)} y1={42} y2={68} stroke={ink} strokeWidth={2.5} />)}
      <rect x={X(f.q1)} y={32} width={X(f.q3) - X(f.q1)} height={46} fill="var(--color-side-a)" fillOpacity={0.25} stroke="var(--color-side-a)" strokeWidth={2.5} />
      <line x1={X(f.med)} x2={X(f.med)} y1={32} y2={78} stroke="var(--color-hi)" strokeWidth={3.5} />
    </svg>
  )
}
function boxdm(rng: Rng): Problem {
  const step = rng.pick([1, 2, 5]), base = rng.int(0, 6) * step * 2, g = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)], c = g.reduce<number[]>((s, x) => [...s, (s[s.length - 1] ?? 0) + x], [])
  const [lo, q1, med, q3, hi] = c.map((x) => base + x * step), f = { lo, q1, med, q3, hi }, b = base + (Math.ceil((c[4] + 1) / 2) * 2) * step
  const mode = rng.pick(['med', 'iqr', 'range', 'pct', 'skew'] as const), visual = { visual: () => <BoxPlot f={f} a={base} b={b} step={step} /> }
  if (mode === 'pct') {
    const [t, v, h] = rng.pick([[`between ${q1} and ${q3}`, 50, 'the box holds the middle half'], [`above ${q3}`, 25, 'each whisker holds a quarter'], [`below ${q1}`, 25, 'each whisker holds a quarter'], [`below ${q3}`, 75, 'three of the four quarters'], [`above ${med}`, 50, 'the median splits the data in half'], [`above ${q1}`, 75, 'three of the four quarters'], [`between ${med} and ${q3}`, 25, 'each part of the box holds a quarter']] as [string, number, string][])
    return prob(<>About what percent of the data is {t}?</>, [askNum(rng, 'Percent of the data:', v, [25, 50, 75, 100].filter((x) => x !== v).map((x) => [x, 'A box plot splits the data into four quarters, however long each part looks.']), (x) => `${x}%`)], [[`about ${v}%`, h]], undefined, visual)
  }
  if (mode === 'skew') {
    const L = med - lo, R = hi - med
    if (Math.abs(L - R) < 3 * step || Math.sign(L - R) !== Math.sign(med - q1 - (q3 - med))) return boxdm(rng)
    const s = R > L ? 'skewed right' : 'skewed left'
    return prob('Describe the shape of this distribution.', [ask(rng, 'Shape:', s, [[s === 'skewed right' ? 'skewed left' : 'skewed right', 'The skew is named after the side with the long tail.'], ['symmetric', 'Compare the two sides of the median.'], ['uniform', 'Compare the two sides of the median.']])], [[`the ${R > L ? 'right' : 'left'} side is longer: ${Math.max(L, R)} against ${Math.min(L, R)}`, 'compare the distance from the median to each end'], [s]], undefined, visual)
  }
  const v = { med, iqr: q3 - q1, range: hi - lo }[mode], name = { med: 'median', iqr: 'interquartile range (IQR)', range: 'range' }[mode]
  const w: [number, string][] = { med: [[(q1 + q3) / 2, 'Read the line inside the box, not its middle.'], [q1, 'That is Q₁.'], [q3, 'That is Q₃.'], [(lo + hi) / 2, 'That is halfway between the ends.']], iqr: [[hi - lo, 'That is the range.'], [med - q1, 'Use the whole box.'], [q3 - med, 'Use the whole box.'], [q3, 'Subtract Q₁.']], range: [[q3 - q1, 'That is the IQR, the width of the box.'], [hi, 'Subtract the minimum.'], [hi - med, 'Subtract the minimum, not the median.'], [q3 - lo, 'Go to the end of the whisker.']] }[mode] as [number, string][]
  return prob(<>Find the {name}.</>, [askNum(rng, `The ${name}:`, v, w, undefined, () => v + step * rng.pick([-2, -1, 1, 2, 3]))], [[mode === 'med' ? `${med}` : mode === 'iqr' ? `${q3} − ${q1} = ${v}` : `${hi} − ${lo} = ${v}`, mode === 'med' ? 'the line inside the box' : mode === 'iqr' ? 'Q₃ − Q₁, the width of the box' : 'maximum − minimum, from whisker to whisker']], undefined, visual)
}

/* =================== Histograms =================== */
function Bars({ a, w, counts }: { a: number; w: number; counts: number[] }) {
  const top = Math.max(...counts) + 1, st = top > 10 ? 2 : 1, H = Math.ceil(top / st) * st, X = (i: number) => 40 + (i * 340) / counts.length, Y = (v: number) => 170 - (v / H) * 150
  return (
    <svg viewBox="0 0 400 210" className="w-full" role="img" aria-label="histogram">
      {Array.from({ length: H / st + 1 }, (_, i) => i * st).map((v) => <g key={v}><line x1={40} x2={380} y1={Y(v)} y2={Y(v)} stroke="var(--color-line)" /><text x={32} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--color-ink)">{v}</text></g>)}
      {counts.map((c, i) => <rect key={i} x={X(i)} y={Y(c)} width={340 / counts.length} height={170 - Y(c)} fill="var(--color-side-a)" fillOpacity={0.45} stroke="var(--color-side-a)" strokeWidth={2} />)}
      {[...counts, 0].map((_, i) => <text key={i} x={X(i)} y={188} textAnchor="middle" fontSize={13} fill="var(--color-ink)">{a + i * w}</text>)}
      <text x={12} y={12} fontSize={12} fill="var(--color-muted)">frequency</text>
    </svg>
  )
}
function histdm(rng: Rng): Problem {
  const mode = rng.pick(['shape', 'count', 'median', 'width', 'pct'] as const), w = rng.pick([5, 10, 20]), a = rng.int(0, 5) * w
  if (mode === 'width') {
    const k = rng.pick([5, 6, 8, 10]), W = rng.pick([2, 5, 10]), lo = rng.int(2, 30), R = k * W - rng.int(0, W - 1), v = Math.ceil(R / k)
    if (v !== W) return histdm(rng)
    return prob(<>Data goes from {lo} to {lo + R}. A histogram needs {k} equal intervals. What is the smallest whole-number width that covers all the data?</>, [askNum(rng, 'Interval width:', v, [[R, 'That is the range. Divide by the number of intervals.'], [Math.ceil((lo + R) / k) === v ? v + 1 : Math.ceil((lo + R) / k), 'Use the range, not the largest value.'], [v - 1, 'The intervals wouldn’t reach the largest value.'], [k, 'That is the number of intervals.'], [v + 2, 'A smaller width works.']], undefined, () => v + rng.int(1, 5))], [[`range = ${lo + R} − ${lo} = ${R}`], [`{${R}|${k}} ≈ ${nm(R / k)}, so use ${v}`, 'round up, so no data is left out']])
  }
  const S = { 'mound-shaped': [1, 4, 8, 9, 8, 4, 1], 'skewed right': [6, 9, 7, 5, 3, 2, 1], 'skewed left': [1, 2, 3, 5, 7, 9, 6], uniform: [6, 6, 7, 6, 6, 7, 6], bimodal: [3, 8, 5, 2, 5, 9, 4] }, s = rng.pick(Object.keys(S)) as keyof typeof S
  const counts = S[s].map((c) => Math.max(1, c + (s === 'uniform' || s === 'mound-shaped' ? 0 : rng.int(0, 1)) + (rng.chance(0.5) ? 1 : 0) * (s === 'uniform' ? 0 : 0))), n = counts.reduce((x, y) => x + y, 0), visual = { visual: () => <Bars a={a} w={w} counts={counts} /> }
  if (mode === 'shape') return prob('Describe the shape of this distribution.', [ask(rng, 'Shape:', s, Object.keys(S).filter((k) => k !== s).slice(0, 4).map((k) => [k, 'Look for the peak or peaks, and for a long tail on one side.']))], [[s, { 'mound-shaped': 'one peak in the middle, and both sides match', 'skewed right': 'the long tail is on the right', 'skewed left': 'the long tail is on the left', uniform: 'all the bars are about the same height', bimodal: 'two separate peaks' }[s]]], undefined, visual)
  const i = rng.int(2, 5), cut = a + i * w, below = counts.slice(0, i).reduce((x, y) => x + y, 0)
  if (mode === 'count') return prob(<>How many data values are less than {cut}?</>, [askNum(rng, 'Number of values:', below, [[n - below, 'That is the number at or above the cut-off.'], [counts[i - 1], 'Add all the bars to the left, not only the last one.'], [n, 'That is all of the data.'], [below + counts[i], 'Stop at the cut-off.']])], [[`${counts.slice(0, i).join(' + ')} = ${below}`, 'add the bars to the left of the cut-off']], undefined, visual)
  if (mode === 'pct') return prob(<>What percent of the data values are {cut} or more, to one decimal place?</>, [askNum(rng, 'Percent:', (100 * (n - below)) / n, [[(100 * below) / n, 'That is the percent below the cut-off.'], [n - below, 'That is a count. Divide by the total.'], [(100 * counts[i]) / n, 'Add all the bars to the right.']], (x) => `${nm(x, 1)}%`)], [[`{${n - below}|${n}} ≈ ${nm((100 * (n - below)) / n, 1)}%`, `the bars to the right add to ${n - below}, out of ${n} values`]], undefined, visual)
  let acc = 0
  const m = counts.findIndex((c) => (acc += c) >= n / 2), I = (k: number) => `${a + k * w} to ${a + (k + 1) * w}`, start = acc - counts[m]
  if (start === n / 2 || acc === n / 2) return histdm(rng)
  const peak = counts.indexOf(Math.max(...counts))
  return prob('Which interval contains the median?', [ask(rng, 'Interval:', I(m), [...(peak !== m ? [[I(peak), 'That is the tallest bar, the modal interval.'] as [string, string]] : []), ...([3, m - 1, m + 1, m + 2, m - 2] as number[]).filter((k) => k !== m && k >= 0 && k < 7).map((k): [string, string] => [I(k), `Count bar by bar until you pass half of ${n}.`])])], [[`${n} values, so the middle is at about value ${nm((n + 1) / 2)}`], [`${start} values come before this interval, and ${acc} by its end`, 'add the bars from the left'], [I(m)]], undefined, visual)
}

/* =================== Two-way tables =================== */
function contdm(rng: Rng): Problem {
  const [A, a1, a2, b1, b2] = rng.pick([['Grade', 'Grade 11', 'Grade 12', 'has a job', 'no job'], ['Transport', 'walks', 'takes the bus', 'arrives on time', 'arrives late'], ['Pet', 'has a dog', 'no dog', 'has a cat', 'no cat'], ['Sport', 'plays a sport', 'no sport', 'plays an instrument', 'no instrument']])
  const ind = rng.chance(0.3), w = ind ? [2, 3, 4, 6].map((x) => x * rng.pick([5, 10])) : [0, 0, 0, 0].map(() => rng.int(6, 45))
  if (ind) { const [p, r, s, t] = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4), rng.int(1, 4)]; w[0] = 5 * p * s; w[1] = 5 * p * t; w[2] = 5 * r * s; w[3] = 5 * r * t }
  const [x, y, z, v] = w, n = x + y + z + v, T = <Table rows={[[A, [b1, b2, 'Total']], [a1, [x, y, x + y]], [a2, [z, v, z + v]], ['Total', [x + z, y + v, n]]]} />
  const F = (a: number, b: number) => q(a, b), mode = rng.pick(['given', 'given', 'and', 'or', 'ind'] as const)
  if (mode === 'ind') {
    const real = x * n === (x + y) * (x + z)
    if (!real && Math.abs(x / (x + y) - (x + z) / n) < 0.03) return contdm(rng)
    const Y = 'yes, they are independent', N = 'no, they are dependent'
    return prob(<>Are “{a1}” and “{b1}” independent events for a person chosen at random?{T}</>, [ask(rng, 'Choose one:', real ? Y : N, [[real ? N : Y, 'Compare P(B given A) with P(B).'], ['they are mutually exclusive', 'Some people are in both groups.'], ['can’t tell from a table', 'Compare P(B given A) with P(B).']])], [[`P(${b1}) = ${F(x + z, n)} ≈ ${nm((x + z) / n, 3)}`], [`P(${b1} | ${a1}) = ${F(x, x + y)} ≈ ${nm(x / (x + y), 3)}`, 'only look at that row'], [real ? Y : N, real ? 'knowing one doesn’t change the probability of the other' : 'knowing one changes the probability of the other']])
  }
  const [t, r, ws, sol] = ({
    given: [<>A person is chosen from those in the group “{a1}”. What is the probability of “{b1}”?</>, [x, x + y], [[x, n], [x, x + z], [x + z, n], [y, x + y]], 'the condition shrinks the table to one row'],
    and: [<>A person is chosen at random. What is the probability of “{a1}” and “{b1}”?</>, [x, n], [[x, x + y], [x, x + z], [x + y + z, n], [y, n]], 'the cell where the row and the column meet, out of everyone'],
    or: [<>A person is chosen at random. What is the probability of “{a1}” or “{b1}” (or both)?</>, [x + y + z, n], [[2 * x + y + z, n], [x, n], [y + z, n], [v, n]], 'add the row and the column, but count the shared cell once'],
  } as const)[mode]
  const right = F(r[0], r[1])
  return prob(<>{t}{T}</>, [ask(rng, 'Probability:', right, ws.map(([c, d]) => [F(c, d), mode === 'given' ? 'Only count the people in the given group.' : mode === 'or' ? 'Count the shared cell exactly once.' : 'Use the shared cell, out of everyone.']), () => F(rng.int(1, 9), rng.pick([10, 11, 13])))], [[mode === 'or' ? `{${x + y} + ${x + z} − ${x}|${n}} = ${right}` : `{${r[0]}|${r[1]}}${right === `{${r[0]}|${r[1]}}` ? '' : ` = ${right}`}`, sol]])
}

/* =================== Independent or mutually exclusive =================== */
function indepdm(rng: Rng): Problem {
  if (rng.chance(0.4)) return bankQ(rng, INDEP)
  const a = rng.int(2, 7) / 10, b = rng.int(2, 7) / 10, D = (x: number) => nm(x, 3), mode = rng.pick(['orInd', 'orEx', 'test', 'and'] as const), G = <>P(A) = {D(a)} and P(B) = {D(b)}. </>
  if (mode === 'and') return prob(<>{G}A and B are independent. Find P(A and B).</>, [askNum(rng, 'P(A and B) =', a * b, [[a + b, 'Multiply for “and”.'], [0, 'That is only true for mutually exclusive events.'], [a + b - a * b, 'That is P(A or B).']], D, () => rng.int(5, 90) / 100)], [[`P(A) × P(B) = ${D(a)} × ${D(b)} = ${D(a * b)}`, 'independent: one doesn’t change the other, so take that fraction of that fraction']])
  if (mode === 'orInd') return prob(<>{G}A and B are independent. Find P(A or B).</>, [askNum(rng, 'P(A or B) =', a + b - a * b, [[a + b, 'The outcomes in both A and B got counted twice.'], [a * b, 'That is P(A and B).'], [1 - a * b, 'Add, then subtract the overlap.']], D, () => rng.int(5, 95) / 100)], [[`P(A and B) = ${D(a)} × ${D(b)} = ${D(a * b)}`, 'independent events'], [`${D(a)} + ${D(b)} − ${D(a * b)} = ${D(a + b - a * b)}`, 'add, then take away the overlap once']])
  if (mode === 'orEx') {
    if (a + b >= 1) return indepdm(rng)
    return prob(<>{G}A and B are mutually exclusive. Find P(A or B).</>, [askNum(rng, 'P(A or B) =', a + b, [[a + b - a * b, 'Mutually exclusive events have no overlap to take away.'], [a * b, 'Mutually exclusive events can’t happen together, so don’t multiply.'], [0, 'That is P(A and B).']], D, () => rng.int(5, 95) / 100)], [[`${D(a)} + ${D(b)} = ${D(a + b)}`, 'they never happen together, so there is no overlap']])
  }
  const real = rng.chance(0.5), both = real ? a * b : Math.round((a * b + rng.pick([0.05, 0.08, -0.04])) * 100) / 100
  if (both <= 0 || both >= Math.min(a, b)) return indepdm(rng)
  const Y = 'independent', N = 'dependent'
  return prob(<>{G}P(A and B) = {D(both)}. What kind of events are A and B?</>, [ask(rng, 'A and B are', real ? Y : N, [[real ? N : Y, 'Compare P(A) × P(B) with P(A and B).'], ['mutually exclusive', 'P(A and B) isn’t 0, so they can happen together.'], ['complementary', 'P(A) + P(B) would be 1, and they could never happen together.']])], [[`P(A) × P(B) = ${D(a * b)}`], [real ? 'equal to P(A and B): independent' : `not equal to ${D(both)}: dependent`]], test(near(both, a * b) === real, 'independence wrong'))
}
const kind3 = (a: string): [string, string][] => ['independent', 'mutually exclusive', 'dependent, but not mutually exclusive'].filter((k) => k !== a).map((k) => [k, 'Can both happen? Does one change the probability of the other?'])
const IND = 'independent', EXC = 'mutually exclusive', DEP = 'dependent, but not mutually exclusive'
const INDEP: Q[] = ([
  ['A coin lands heads, and a die shows 6.', IND, 'the coin doesn’t affect the die'], ['One card is drawn. It is a heart; it is a spade.', EXC, 'one card can’t be both suits'], ['Two cards are drawn without putting the first back. The first is an ace; the second is an ace.', DEP, 'removing an ace changes what is left'],
  ['A card is drawn, put back, and the deck is shuffled. The first card is a king; the second card is a king.', IND, 'the deck is the same both times'], ['One die is rolled. It shows an even number; it shows 5.', EXC, '5 is odd, so both can’t happen'], ['One die is rolled. It shows an even number; it shows more than 3.', DEP, 'both happen for 4 and 6, and P(even given more than 3) is 2 out of 3, not 1 out of 2'],
  ['One card is drawn. It is a heart; it is a king.', IND, 'the fraction of kings among hearts is the same as in the whole deck'], ['Two marbles are taken from a bag together. One is red; the other is red.', DEP, 'one red marble fewer is left for the second'], ['A student passes math; the same student fails math.', EXC, 'both can’t be true'],
  ['One card is drawn. It is a face card; it is a queen.', DEP, 'every queen is a face card, so knowing it is a face card makes a queen more likely'],
] as [string, string, string][]).map(([t, a, why]) => ({ q: <>{t} What kind of events are these?</>, a, wrong: kind3(a), why }))

/* =================== Probability distributions =================== */
function pdistdm(rng: Rng): Problem {
  const n = rng.pick([4, 5]), xs = Array.from({ length: n }, (_, i) => i + rng.pick([0, 0]) + 0), parts = Array.from({ length: n }, () => rng.int(1, 9)), tot = parts.reduce((a, b) => a + b, 0)
  const ps = parts.map((p) => Math.round((p / tot) * 20) / 20); ps[n - 1] = Math.round((1 - ps.slice(0, -1).reduce((a, b) => a + b, 0)) * 100) / 100
  if (ps.some((p) => p < 0.05)) return pdistdm(rng)
  const h = rng.int(0, n - 1), D = (x: number) => nm(x, 2), mode = rng.pick(['missing', 'ev', 'atleast', 'valid'] as const), miss = ps[h], rest = ps.filter((_, i) => i !== h)
  const T = (l: string[]) => <Table rows={[['x', xs], ['P(x)', l]]} />, E = xs.reduce((s, x, i) => s + x * ps[i], 0)
  if (mode === 'valid') {
    const real = rng.chance(0.4), neg = rng.chance(0.4), l = [...ps]
    if (!real) { if (neg) { l[0] = -0.1; l[1] = Math.round((ps[1] + ps[0] + 0.1) * 100) / 100 } else l[h] = Math.round((l[h] + rng.pick([0.05, 0.1])) * 100) / 100 }
    const s = l.reduce((a, b) => a + b, 0), Y = 'yes, it is valid', N1 = 'no, the probabilities don’t add to 1', N2 = 'no, a probability can’t be negative', a = real ? Y : neg ? N2 : N1
    return prob(<>Is this a valid probability distribution?{T(l.map(D))}</>, [ask(rng, 'Choose one:', a, [[Y, 'Add the probabilities, and check that none is negative.'], [N1, 'Add the probabilities again.'], [N2, 'Look at each probability again.'], ['no, the values of x must add to 1', 'The probabilities add to 1, not the values of x.']].filter(([w]) => w !== a) as [string, string][])], [[`sum = ${D(s)}`, 'the probabilities of all the outcomes must add to 1, and each is between 0 and 1'], [a]])
  }
  const sol: [string, string?][] = [[`${rest.map(D).join(' + ')} = ${D(1 - miss)}`, 'add the probabilities you know'], [`k = 1 − ${D(1 - miss)} = ${D(miss)}`, 'all the probabilities add to 1']], L = ps.map((p, i) => (i === h ? 'k' : D(p)))
  if (mode === 'missing') return prob(<>Find k in this probability distribution.{T(L)}</>, [askNum(rng, 'k =', miss, [[1 - miss, 'That is the sum of the others. Subtract it from 1.'], [mean(rest), 'It isn’t the average: all the probabilities add to 1.'], [miss + 0.1, 'Add the known probabilities again.']], D, () => rng.int(2, 60) / 100)], sol, test(near(ps.reduce((a, b) => a + b, 0), 1), 'sum not 1'))
  if (mode === 'ev') return prob(<>Find k, then the expected value of X.{T(L)}</>, [askNum(rng, 'E(X) =', E, [[E - xs[h] * miss || E + 0.5, 'Find k first and include its term.'], [mean(xs), 'The outcomes aren’t equally likely: weight each one by its probability.'], [E / n, 'Don’t divide by the number of outcomes; the probabilities already do that.'], [1, 'That is the sum of the probabilities.']], D)], [...sol, [`${xs.map((x, i) => `${x}(${D(ps[i])})`).join(' + ')} = ${D(E)}`, 'each outcome times its probability']])
  const m = rng.int(1, n - 2), v = ps.slice(m).reduce((a, b) => a + b, 0)
  return prob(<>Find P(X ≥ {m}).{T(ps.map(D))}</>, [askNum(rng, `P(X ≥ ${m}) =`, v, [[v - ps[m], `“≥” includes ${m}.`], [ps[m], 'Add every probability from there up.'], [1 - v, 'That is the probability of less than this.']], D, () => rng.int(2, 95) / 100)], [[`${ps.slice(m).map(D).join(' + ')} = ${D(v)}`, `add the probabilities for ${m} and up`]])
}
function unifdm(rng: Rng): Problem {
  const n = rng.pick([4, 6, 8, 10, 12, 20]), mode = rng.pick(['p', 'ev', 'between', 'is', 'evl'] as const), S = <>A fair {n}-sided die, numbered 1 to {n}, is rolled once. </>
  if (mode === 'p') return prob(<>{S}What is the probability of each outcome?</>, [ask(rng, 'P(x) =', q(1, n), [[q(1, 2), 'Every one of the outcomes is equally likely.'], [q(1, n - 1), 'Count the outcomes.'], [q(1, n + 1), 'Count the outcomes.'], [`${n}`, 'A probability is at most 1.']])], [[`P(x) = {1|${n}}`, `${n} equally likely outcomes share a total probability of 1: a uniform distribution`]])
  if (mode === 'ev') return prob(<>{S}Find the expected value.</>, [askNum(rng, 'E(X) =', (n + 1) / 2, [[n / 2, 'Outcomes start at 1, not 0: average the first and the last.'], [n, 'That is the largest outcome.'], [1 / n, 'That is the probability of each outcome.'], [(n * (n + 1)) / 2, 'Divide the sum by the number of outcomes.']])], [[`{1 + 2 + … + ${n}|${n}} = {${n}(${n + 1})|2(${n})}`, 'the sum of 1 to n is half of n(n + 1)'], [`= {${n + 1}|2} = ${nm((n + 1) / 2)}`]])
  if (mode === 'between') {
    const a = rng.int(2, n - 1), v = n - a + 1
    return prob(<>{S}Find the probability of rolling {a} or more.</>, [ask(rng, 'Probability:', q(v, n), [[q(v - 1 || 2, n), `“${a} or more” includes ${a}.`], [q(a, n), 'Count the outcomes that work.'], [q(a - 1, n), 'That is the probability of less than this.'], [q(1, n), 'That is one outcome. Count all that work.']], () => q(rng.int(1, n - 1), n))], [[`{${v}|${n}}${q(v, n) === `{${v}|${n}}` ? '' : ` = ${q(v, n)}`}`, `the outcomes ${a} to ${n}: that is ${v} of them`]])
  }
  if (mode === 'is') {
    const [t, a, why] = rng.pick([['the number on one roll of a fair die', 'uniform', 'each outcome has the same probability'], ['the sum of two dice', 'not uniform', '7 is more likely than 2'], ['the number of heads in 4 coin flips', 'not uniform', '2 heads is more likely than 4 heads'], ['the last digit of a number chosen at random from 0 to 99', 'uniform', 'each digit appears 10 times'], ['the suit of one card drawn from a deck', 'uniform', 'each suit has 13 cards'], ['the number of letters in a random English word', 'not uniform', 'some lengths are much more common']])
    return prob(<>What kind of distribution is this: {t}?</>, [ask(rng, 'The distribution is', a, [[a === 'uniform' ? 'not uniform' : 'uniform', 'Uniform means every outcome is equally likely.'], ['uniform only if it is repeated', 'It depends on whether the outcomes are equally likely.'], ['impossible to describe', 'Compare the probabilities of two outcomes.']])], [[a, why]])
  }
  const c = rng.pick([1, 2, 3, 5]), win = c * n - rng.int(1, 3) * n / 2, ev = win / n - c
  if (win <= c) return unifdm(rng)
  return prob(<>It costs ${c} to roll a fair {n}-sided die. Rolling a {n} pays ${win}; anything else pays nothing. What is the expected net result of one game?</>, [askNum(rng, 'Expected result:', ev, [[win / n, 'Take away the cost of playing.'], [win - c, 'That is the net result only when you win.'], [-c, 'That is the net result only when you lose.'], [-ev || 1, 'Check the sign: is the payout more or less than the cost, on average?']], (x) => `${x < 0 ? '−' : ''}$${Math.abs(x).toFixed(2)}`)], [[`{1|${n}} × $${win} = $${(win / n).toFixed(2)}`, 'the average payout'], [`$${(win / n).toFixed(2)} − $${c.toFixed(2)} = ${ev < 0 ? '−' : ''}$${Math.abs(ev).toFixed(2)}`, 'a fair game would come to 0']])
}

/* =================== Binomial: at least, at most =================== */
function bincumdm(rng: Rng): Problem {
  const n = rng.int(4, 10), p = rng.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]), P = (k: number) => nCr(n, k) * p ** k * (1 - p) ** (n - k), cum = (a: number, b: number) => { let s = 0; for (let k = a; k <= b; k++) s += P(k); return s }
  const [thing, one] = rng.pick([['A basketball player makes', 'of free throws'], ['A machine makes defective parts', 'of the time'], ['A seed sprouts', 'of the time'], ['A goalie lets in', 'of shots']]), intro = <>{thing} {nm(p * 100)}% {one}. There are {n} trials. </>
  const D = (x: number) => p4(x), term = (k: number) => `_{${n}}C_{${k}}(${p})^{${k}}(${nm(1 - p)})^{${n - k}}`, mode = rng.pick(['one', 'most', 'least', 'none'] as const)
  const w4 = (v: number, l: [number, string][]) => l.filter(([x]) => x > 0 && x < 1 && Math.abs(x - v) > 0.006)
  const go = (qs: string, name: string, v: number, l: [number, string][], sol: [string, string?][]) => (v < 0.01 || v > 0.995 ? bincumdm(rng) : prob(<>{intro}Find the probability of {qs}, to four decimal places.</>, [askNum(rng, `${name} =`, v, w4(v, l), D, () => rng.int(2, 98) / 100 + 0.0037)], sol, test(near(cum(0, n), 1), 'distribution wrong')))
  if (mode === 'one') return go('at least 1 success', 'P(X ≥ 1)', 1 - P(0), [[P(0), 'That is the probability of no successes. Subtract it from 1.'], [P(1), 'That is exactly 1. “At least 1” includes 2, 3 and so on.'], [1 - P(0) - P(1), '“At least 1” includes 1.'], [p, 'That is the probability for one trial.']], [[`P(X = 0) = (${nm(1 - p)})^{${n}} ≈ ${D(P(0))}`, '“at least 1” is the opposite of “none”'], [`1 − ${D(P(0))} = ${D(1 - P(0))}`]])
  if (mode === 'none') { const k = 2; return go('at least 2 successes', 'P(X ≥ 2)', cum(k, n), [[1 - P(0), 'Take away the probability of exactly 1 too.'], [P(2), 'That is exactly 2.'], [P(0) + P(1), 'That is less than 2. Subtract it from 1.'], [cum(3, n), '“At least 2” includes 2.']], [[`P(0) = ${D(P(0))}, P(1) = ${term(1)} ≈ ${D(P(1))}`, 'the opposite is 0 or 1 success'], [`1 − ${D(P(0))} − ${D(P(1))} ≈ ${D(cum(2, n))}`]]) }
  const k = rng.int(1, 2), hi = mode === 'most'
  return hi ? go(`at most ${k} success${k > 1 ? 'es' : ''}`, `P(X ≤ ${k})`, cum(0, k), [[P(k), `That is exactly ${k}. “At most” includes everything below it.`], [cum(0, k - 1), `“At most ${k}” includes ${k}.`], [1 - cum(0, k), 'That is the probability of more than this.'], [cum(1, k), 'Include 0 successes.']], [[Array.from({ length: k + 1 }, (_, i) => `P(${i})`).join(' + '), `at most ${k} means 0 up to ${k}`], [Array.from({ length: k + 1 }, (_, i) => D(P(i))).join(' + '), `for example, P(${k}) = ${term(k)}`], [`≈ ${D(cum(0, k))}`]])
    : go(`at least ${n - 1} successes`, `P(X ≥ ${n - 1})`, cum(n - 1, n), [[P(n - 1), `“At least ${n - 1}” also includes ${n}.`], [P(n), `“At least ${n - 1}” also includes ${n - 1}.`], [1 - cum(n - 1, n), 'That is the opposite.'], [p, 'That is the probability for one trial.']], [[`P(${n - 1}) = ${term(n - 1)} ≈ ${D(P(n - 1))}`], [`P(${n}) = (${p})^{${n}} ≈ ${D(P(n))}`], [`≈ ${D(cum(n - 1, n))}`, 'add them']])
}

/* =================== Which distribution? =================== */
const DISTS = ['binomial', 'hypergeometric', 'uniform', 'normal']
const DW: Record<string, string> = { binomial: 'a fixed number of independent trials, each with the same chance of success', hypergeometric: 'choosing without putting back, so the trials are dependent', uniform: 'every outcome is equally likely', normal: 'a continuous measurement that clusters around a mean' }
const WHICH: Q[] = ([
  ['the number of heads in 12 coin flips', 0], ['the number of spades in a hand of 5 cards', 1], ['the number rolled on one fair die', 2], ['the heights of all Grade 12 students in Ontario', 3], ['the number of girls on a committee of 4 chosen from 9 girls and 7 boys', 1], ['the number of correct answers when guessing on 10 multiple-choice questions', 0],
  ['the masses of bags of chips filled by one machine', 3], ['the number of defective phones in 5 chosen from a box of 20 with 3 defective', 1], ['the number of sixes in 8 rolls of a die', 0], ['the winning number in a draw from tickets 1 to 100', 2], ['the number of red marbles when 3 are drawn together from a bag of 5 red and 6 blue', 1],
  ['the number of made shots in 15 tries by a player who makes 40% of shots', 0], ['the time runners take to finish a 10 km race', 3], ['the day of the week when a spinner with 7 equal parts stops', 2], ['the number of kings when 4 cards are drawn, putting each card back before the next', 0], ['blood pressures in a large population', 3],
] as [string, number][]).map(([t, k]) => ({ q: <>Which distribution fits this best: {t}?</>, a: DISTS[k], wrong: DISTS.filter((_, i) => i !== k).map((d): [string, string] => [d, `That one is for ${DW[d]}.`]), why: DW[DISTS[k]] }))
const whichdm = (rng: Rng) => bankQ(rng, WHICH)

/* =================== Margin of error and confidence intervals =================== */
const CONF: [number, number][] = [[90, 1.645], [95, 1.96], [99, 2.576]]
function moedm(rng: Rng): Problem {
  const [c, z] = rng.pick(CONF), mode = rng.pick(['mean', 'ci', 'prop', 'size', 'effect', 'say'] as const), Z = <> (For {c}% confidence, z = {z}.)</>
  if (mode === 'mean' || mode === 'ci') {
    const n = rng.pick([25, 36, 49, 64, 100, 144, 225, 400]), s = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]), m = rng.int(40, 180), E = (z * s) / Math.sqrt(n), I = (a: number, b: number) => `${nm(a)} to ${nm(b)}`
    const intro = <>A random sample of {n} has a mean of {m}. The population standard deviation is {s}. </>, line: [string, string?][] = [[`E = z × {σ|√n} = ${z} × {${s}|√${n}} ≈ ${nm(E)}`, 'the means of samples spread out √n times less than single values do']]
    if (E < 0.3) return moedm(rng)
    if (mode === 'mean') return prob(<>{intro}Find the margin of error at {c}% confidence.{Z}</>, [askNum(rng, 'Margin of error:', E, [[z * s, 'Divide by the square root of the sample size.'], [(z * s) / n, 'Divide by the square root of n, not by n.'], [s / Math.sqrt(n), 'Multiply by the z-value.'], [2 * E, 'That is the full width of the interval.']], (x) => `±${nm(x)}`)], line)
    return prob(<>{intro}Find the {c}% confidence interval for the population mean.{Z}</>, [ask(rng, 'Confidence interval:', I(m - E, m + E), [[I(m - z * s, m + z * s), 'Divide by the square root of the sample size.'], [I(m - s, m + s), 'Find the margin of error first.'], [I(m, m + E), 'Go the same distance below the mean.'], [I(m - E / 2, m + E / 2), 'Add and subtract the whole margin of error.']])], [...line, [`${m} − ${nm(E)} and ${m} + ${nm(E)}`, 'sample mean ± margin of error'], [I(m - E, m + E)]])
  }
  if (mode === 'prop') {
    const n = rng.pick([100, 200, 400, 500, 1000, 1200, 1500]), p = rng.int(20, 80) / 100, E = 100 * z * Math.sqrt((p * (1 - p)) / n)
    return prob(<>In a random sample of {n} voters, {nm(p * 100)}% support a plan. Find the margin of error at {c}% confidence, to one decimal place.{Z}</>, [askNum(rng, 'Margin of error:', E, [[100 * Math.sqrt((p * (1 - p)) / n), 'Multiply by the z-value.'], [(100 * z * Math.sqrt(p * (1 - p))) / 10, 'Divide by the sample size inside the square root.'], [2 * E, 'That is the full width of the interval.'], [E / 2, 'Multiply the standard deviation of the proportion by z.']], (x) => `±${nm(x, 1)}%`)], [[`E = z × {√(p(1 − p))|√n}`, 'the binomial standard deviation √(np(1 − p)) as a fraction of n gives the spread of sample proportions'], [`E = ${z} × {√(${nm(p)} × ${nm(1 - p)})|√${n}} ≈ ${nm(E / 100, 4)}`], [`±${nm(E, 1)}%`]])
  }
  if (mode === 'size') {
    const s = rng.pick([5, 8, 10, 12, 15, 20]), E = rng.pick([1, 2, 3, 4]), n0 = ((z * s) / E) ** 2, n = Math.ceil(n0)
    if (n < 10 || n0 % 1 < 0.02) return moedm(rng)
    return prob(<>A population has a standard deviation of {s}. How large a sample is needed so that the margin of error is at most {E}, at {c}% confidence?{Z}</>, [askNum(rng, 'Sample size:', n, [[Math.ceil((z * s) / E), 'Square at the end to undo the square root.'], [n - 1, 'Round up: rounding down makes the margin too big.'], [Math.ceil((z * s * s) / E), 'Square the whole fraction.'], [2 * n, 'Solve for n and round up.']], (x) => nm(x, 0))], [[`${E} = ${z} × {${s}|√n}, so √n = {${z} × ${s}|${E}}`, 'rearrange for √n'], [`n = ${nm((z * s) / E, 4)}² ≈ ${nm(n0, 1)}`], [`n = ${n}`, 'always round a sample size up']], test((z * s) / Math.sqrt(n) <= E && (z * s) / Math.sqrt(n - 1) > E, 'size wrong'))
  }
  if (mode === 'effect') {
    const k = rng.pick([4, 9, 16, 25]), r = Math.sqrt(k), S = (x: number) => `it is divided by ${x}`
    return prob(<>A pollster uses a sample {k} times as large. What happens to the margin of error?</>, [ask(rng, 'The margin of error:', S(r), [[S(k), 'The sample size is under a square root.'], [`it is multiplied by ${r}`, 'A bigger sample gives a smaller margin.'], ['it stays the same', 'A bigger sample gives a smaller margin.']])], [[S(r), `√${k} = ${r}, and √n is in the denominator`]])
  }
  return bankQ(rng, [
    { q: <>“46% support the plan, accurate to ±3%, 19 times out of 20.” What does it mean?</>, a: 'about 95% of samples like this one give a result within 3% of the true value', wrong: [['exactly 46% of everyone supports the plan', 'A sample only estimates the population.'], ['19 out of 20 people support the plan', '“19 times out of 20” is the confidence level.'], ['the pollster made a 3% mistake', 'It is the spread expected from random sampling.']], why: '19 out of 20 is 95% confidence, and 3% is the margin of error' },
    { q: <>“52%, accurate to ±4%, 19 times out of 20.” Can the poll claim that more than half support the plan?</>, a: 'no, because the interval goes from 48% to 56%', wrong: [['yes, because 52% is more than half', 'Look at the whole interval.'], ['yes, because it is right 19 times out of 20', 'The interval still includes values below 50%.'], ['no, because polls are never accurate', 'The margin of error says how accurate it is.']], why: 'the interval includes values below 50%' },
    { q: <>Which change makes a confidence interval wider?</>, a: 'going from 95% to 99% confidence', wrong: [['using a larger sample', 'That makes it narrower.'], ['a smaller standard deviation', 'That makes it narrower.'], ['going from 95% to 90% confidence', 'Less confidence needs a narrower interval.']], why: 'being more sure of catching the true value needs a wider net' },
    { q: <>What does “19 times out of 20” tell you about a poll?</>, a: 'the confidence level is 95%', wrong: [['the margin of error is 19%', 'That is given separately, with ±.'], ['20 people were asked', 'The sample size is given separately.'], ['the poll was done 20 times', 'It describes how often such polls come close to the truth.']], why: '19 out of 20 is 95%' },
  ])
}

/* =================== Misleading graphs and claims =================== */
const misleaddm = (rng: Rng) => bankQ(rng, [
  { q: <>A bar graph’s vertical axis starts at 90 instead of 0. What is the effect?</>, a: 'small differences look large', wrong: [['large differences look small', 'Cutting off the bottom stretches what is left.'], ['the data becomes wrong', 'The numbers are right; the picture is misleading.'], ['nothing changes', 'The heights of the bars are no longer in proportion.']], why: 'the bars’ heights are no longer in proportion to the values' },
  { q: <>A picture of a house is drawn twice as tall and twice as wide to show prices that doubled. Why is this misleading?</>, a: 'the area is 4 times as large', wrong: [['the area is only 2 times as large', 'Both dimensions doubled: 2 × 2.'], ['prices can’t double', 'The data may be right; look at the picture.'], ['it should be 2 times as deep too', 'That would exaggerate even more.']], why: '2 × 2 = 4, and readers compare areas' },
  { q: <>An ad says “4 out of 5 dentists recommend it.” What is most important to ask?</>, a: 'how many dentists were asked, and how they were chosen', wrong: [['the names of the dentists', 'The sample size and the method matter more.'], ['whether 4 out of 5 is 80%', 'It is, but that doesn’t make it reliable.'], ['what the fifth dentist said', 'The sample matters more.']], why: 'a tiny or hand-picked sample can give any result' },
  { q: <>A graph of sales shows only the 3 best months of the year. What is the problem?</>, a: 'the data was picked to support a claim', wrong: [['3 months is too many', 'The missing months are the problem.'], ['sales can’t be graphed', 'They can; show all of them.'], ['the graph should be a circle graph', 'The type of graph isn’t the problem.']], why: 'leaving out data hides the real trend' },
  { q: <>Most salaries at a company are about $45,000, and the owner makes $2 million. Which measure best describes a typical salary?</>, a: 'the median', wrong: [['the mean', 'One huge salary pulls the mean up.'], ['the range', 'That measures spread.'], ['the maximum', 'That is the owner’s salary.']], why: 'the median isn’t pulled by an outlier' },
  { q: <>“Ice cream sales and drownings rise together, so ice cream causes drownings.” What is wrong?</>, a: 'a third variable, hot weather, affects both', wrong: [['the data must be fake', 'The correlation is real.'], ['drownings cause ice cream sales', 'Neither causes the other.'], ['nothing: correlation proves a cause', 'Correlation alone never proves a cause.']], why: 'a common cause makes both rise in summer' },
  { q: <>“Crime doubled this year!” The number went from 1 to 2. Why is the claim misleading?</>, a: 'the percent change hides how small the numbers are', wrong: [['2 is not double 1', 'It is, but the numbers are tiny.'], ['crime can’t be counted', 'It can.'], ['the change should be negative', 'It did go up.']], why: 'percents of very small numbers sound dramatic' },
  { q: <>A radio show asks listeners to phone in their opinion. 90% are against a new law. Why is the result unreliable?</>, a: 'people with strong opinions are more likely to call', wrong: [['90% is too high to be true', 'The method is the problem, not the number.'], ['radio shows can’t ask questions', 'They can, but the sample isn’t random.'], ['everyone in the country must be asked', 'A random sample would be enough.']], why: 'this is voluntary response bias' },
  { q: <>A line graph squeezes the years 2000 to 2020 into the same space as 2020 to 2021. What is the effect?</>, a: 'the rate of change looks wrong, because the scale is uneven', wrong: [['nothing: the points are still correct', 'The slopes are distorted.'], ['the values on the vertical axis change', 'Only the horizontal scale is uneven.'], ['the graph becomes a histogram', 'It is still a line graph.']], why: 'equal distances on an axis must mean equal amounts' },
  { q: <>A 3-D circle graph is tilted so that one slice is at the front. What is the effect?</>, a: 'the front slice looks larger than it is', wrong: [['the back slices look larger', 'Things in front look bigger.'], ['the percents no longer add to 100%', 'The numbers don’t change.'], ['nothing changes', 'The tilt changes the angles and shows the side of the front slice.']], why: 'the tilt stretches the front and shows its edge' },
  { q: <>A study of a new drink’s benefits was paid for by the company that sells it. What should a reader check first?</>, a: 'who did the study, and how the data was collected', wrong: [['the colour of the graph', 'That doesn’t affect the result.'], ['whether the drink tastes good', 'That isn’t the claim.'], ['nothing: published studies are always right', 'A sponsor may want one result.']], why: 'a source with something to gain may be biased' },
  { q: <>A survey asks, “Don’t you agree that homework is a waste of time?” What is wrong?</>, a: 'the question pushes people toward one answer', wrong: [['it is too short', 'The length isn’t the problem.'], ['it should be asked twice', 'Asking a loaded question twice doesn’t help.'], ['only teachers should answer', 'The wording is the problem.']], why: 'a leading question causes measurement bias' },
])

/* =================== Experiments and observational studies =================== */
const OE = ['an experiment', 'an observational study']
const eo = (t: string, k: 0 | 1, why: string): Q => ({ q: <>{t} What kind of study is this?</>, a: OE[k], wrong: [[OE[1 - k], 'Did the researchers decide who gets the treatment, or only watch?'], ['a census', 'A census asks everyone in the population.'], ['a simulation', 'A simulation models the situation with random numbers.']], why })
const expobsdm = (rng: Rng) => bankQ(rng, [
  eo('Researchers split 200 volunteers at random into two groups. One gets a new medicine, the other a placebo.', 0, 'the researchers decide who gets the treatment'), eo('Researchers record how much students sleep and compare it with their marks.', 1, 'nothing is changed: they only record what happens'),
  eo('A farmer uses fertilizer on 10 plots chosen at random and none on 10 others.', 0, 'the farmer applies a treatment'), eo('A scientist compares the lung health of smokers and non-smokers.', 1, 'people chose for themselves whether to smoke'),
  eo('A teacher gives half the class, chosen at random, music during a test.', 0, 'the teacher decides who hears music'), eo('A biologist counts the birds at two lakes over a summer.', 1, 'the biologist only watches'),
  eo('A company shows two versions of a web page, picking at random which one each visitor sees.', 0, 'the company assigns the version'), eo('A city compares accident rates at corners that already have lights with corners that don’t.', 1, 'the lights were already there: nothing was assigned'),
  { q: <>Which kind of study can show that one thing causes another?</>, a: 'an experiment with randomly assigned groups', wrong: [['a large observational study', 'A hidden variable could explain the link.'], ['a survey', 'A survey shows only a relationship.'], ['a scatter plot', 'It shows a correlation, not a cause.']], why: 'random groups balance out every other variable' },
  { q: <>In a medical experiment, why does one group get a placebo?</>, a: 'to compare against people who only think they are treated', wrong: [['to save medicine', 'It is needed for a fair comparison.'], ['to make that group better', 'A placebo has no active ingredient.'], ['to make the sample larger', 'It doesn’t change the sample size.']], why: 'people often feel better just because they are treated' },
  { q: <>What does “double-blind” mean?</>, a: 'neither the subjects nor the researchers know who gets the treatment', wrong: [['only the subjects don’t know', 'That is a single-blind study.'], ['the study is done twice', 'It is about who knows, not how often.'], ['there are two treatments', 'It is about who knows, not how many treatments there are.']], why: 'it keeps expectations from changing the results' },
  { q: <>In an experiment on plant food and growth, what is the control group?</>, a: 'the plants that get no plant food', wrong: [['the plants that grow the most', 'The control group is set before the results.'], ['the plants that get the most food', 'They are a treatment group.'], ['all of the plants', 'Only the untreated group is the control.']], why: 'it shows what happens without the treatment' },
  { q: <>Why are subjects put into groups at random?</>, a: 'so that other differences are balanced between the groups', wrong: [['so that the groups are different', 'The groups should be as alike as possible.'], ['so that the sample is larger', 'It doesn’t change the sample size.'], ['so that the results are always the same', 'Results still vary by chance.']], why: 'then only the treatment differs between the groups' },
])

export const statKinds2: Kind[] = [
  { id: 'iqrdm', label: 'Quartiles, IQR & outliers', group: 'Statistics', make: iqrdm },
  { id: 'pctdm', label: 'Percentiles', group: 'Statistics', make: pctdm },
  { id: 'boxdm', label: 'Box plots', group: 'Statistics', make: boxdm },
  { id: 'histdm', label: 'Histograms & shape', group: 'Statistics', make: histdm },
  { id: 'moedm', label: 'Margin of error & confidence', group: 'Statistics', make: moedm },
  { id: 'misleaddm', label: 'Misleading graphs & claims', group: 'Statistics', make: misleaddm },
  { id: 'expobsdm', label: 'Experiment or observation?', group: 'Statistics', make: expobsdm },
]
export const probKinds2: Kind[] = [
  { id: 'indepdm', label: 'Independent or mutually exclusive?', group: 'Probability', make: indepdm },
  { id: 'contdm', label: 'Two-way tables', group: 'Probability', make: contdm },
]
export const distKinds2: Kind[] = [
  { id: 'pdistdm', label: 'Probability distributions', group: 'Distributions', make: pdistdm },
  { id: 'unifdm', label: 'Uniform distribution', group: 'Distributions', make: unifdm },
  { id: 'bincumdm', label: 'Binomial: at least, at most', group: 'Distributions', make: bincumdm },
  { id: 'whichdm', label: 'Which distribution?', group: 'Distributions', make: whichdm },
]
