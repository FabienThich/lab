/* oxlint-disable react/only-export-components -- question data file */
import type { ReactNode } from 'react'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, near, Table } from '../kit'
import { dots, draw, lesson, people, Qn, Real, seg, Tag, type Pt } from './lessonkit'

/* Grade 9 lessons on collecting data, scatter plots, lines of best fit and distance–time graphs. */

type Fact = [ReactNode, string, string[], string]
/** a question from a list: question, answer, wrong answers, why */
const from = (list: Fact[], q: string) => (rng: Rng) => {
  const [p, a, w, why] = rng.pick(list)
  return Qn(p, ask(rng, q, a, w.map((x): [string, string] => [x, why])), [[a, why]], !w.includes(a))
}

/* =================== 2.1 Hypotheses and sources of data =================== */
const HYP: [string, string, string[]][] = [
  ['Students who eat breakfast get higher marks than students who don’t.', 'Students who eat breakfast do not get higher marks than students who don’t.', ['Students who get higher marks eat breakfast.', 'Students who eat breakfast get lower marks because they are late.', 'All students should eat breakfast.']],
  ['Most students in our school walk to school.', 'Half or fewer of the students in our school walk to school.', ['Most students in our school take the bus.', 'No students in our school walk to school.', 'Students should walk to school.']],
  ['Taller people have longer arms.', 'Taller people do not have longer arms.', ['Shorter people have longer arms.', 'People with longer arms are taller.', 'All people have the same arm length.']],
  ['Plants that get music grow faster than plants that don’t.', 'Plants that get music do not grow faster than plants that don’t.', ['Plants that get music die.', 'Plants that grow faster like music.', 'Plants need water to grow.']],
  ['Teenagers sleep less on school nights than on weekends.', 'Teenagers do not sleep less on school nights than on weekends.', ['Teenagers sleep less on weekends than adults do.', 'Teenagers should sleep more on school nights.', 'Teenagers never sleep on school nights.']],
  ['More than half of drivers go over the speed limit.', 'Half or fewer of drivers go over the speed limit.', ['No drivers go over the speed limit.', 'Less than half of drivers have a car.', 'All drivers go over the speed limit.']],
  ['People who play video games have faster reaction times.', 'People who play video games do not have faster reaction times.', ['People with fast reaction times play video games.', 'People who play video games are always slower.', 'Video games are bad for you.']],
  ['Hot chocolate sales go up when the temperature goes down.', 'Hot chocolate sales do not go up when the temperature goes down.', ['The temperature goes down when hot chocolate is sold.', 'Nobody buys hot chocolate in summer.', 'Hot chocolate sales are always the same as coffee sales.']],
]
const SRC: [string, boolean][] = [
  ['You time how long it takes 20 friends to solve a puzzle.', true], ['You ask every student in your class how they get to school.', true], ['You measure the height of a bean plant every day.', true], ['You count the cars that pass your street in an hour.', true], ['You drop a ball from different heights and measure each bounce.', true],
  ['You look up Canada’s population on a government website.', false], ['You read hockey scoring statistics in the newspaper.', false], ['You use a table of world records from a book.', false], ['You use weather records from Environment Canada.', false], ['You copy a graph of gas prices from a news article.', false],
]
export const hypothesis = lesson('hyp9', 'Hypotheses & sources of data', 'Hypotheses & data', {
  'Opposite of a hypothesis': from(HYP.map(([h, a, w]): Fact => [<>State the opposite of this hypothesis: “{h}”</>, a, w, 'The opposite is true exactly when the hypothesis is false.']), 'The opposite:'),
  'Primary or secondary data': from(SRC.map(([s, p]): Fact => [<>{s} Is this primary or secondary data?</>, p ? 'primary data' : 'secondary data', [p ? 'secondary data' : 'primary data', 'neither one'], p ? 'You collected it yourself.' : 'Somebody else collected it.']), 'Type of data:'),
})

/* =================== 2.2 Sampling =================== */
const POP: [string, string, string[]][] = [
  ['A school wants to know what its Grade 9 students want for lunch.', 'all the Grade 9 students in the school', ['all the students in the school', 'the students who buy lunch', 'all Grade 9 students in Ontario']],
  ['A factory checks how long its light bulbs last.', 'all the light bulbs the factory makes', ['the bulbs that burn out', 'the people who buy bulbs', 'the workers in the factory']],
  ['A city wants to know if its residents would use a new pool.', 'all the people who live in the city', ['the people who like to swim', 'the people who own a pool', 'the city workers']],
  ['A team wants to know what its fans think of the new jersey.', 'all the team’s fans', ['the players on the team', 'the people who bought a jersey', 'everyone who watches sports']],
  ['A farmer wants to know the average mass of the apples in the orchard.', 'all the apples in the orchard', ['the apples on one tree', 'all the apples in Canada', 'the biggest apples']],
  ['A phone company wants to know if its customers are happy.', 'all of the company’s customers', ['the customers who complain', 'everyone with a phone', 'the company’s workers']],
]
const KIND = ['simple random sample', 'systematic random sample', 'stratified random sample', 'non-random sample']
const SAMP: [string, number][] = [
  ['Every student’s name goes in a box, and 40 names are pulled out without looking.', 0], ['A computer picks 100 phone numbers at random from the whole list.', 0], ['Each worker gets a number, and a random number generator chooses 25 of them.', 0],
  ['A name is picked at random to start, then every 10th name on the list is chosen.', 1], ['After a random start, every 50th toy on the assembly line is tested.', 1], ['After a random start, every 20th person through the gate is asked.', 1],
  ['10% of the students in each grade are chosen at random.', 2], ['A city is divided into neighbourhoods, and 5% of the people in each one are chosen at random.', 2], ['A gym randomly picks 15% of its adult members and 15% of its youth members.', 2],
  ['A reporter asks the first 30 people who walk out of a store.', 3], ['A website asks visitors to click on a poll.', 3], ['You ask your friends.', 3],
]
const BIAS: [string, boolean, string][] = [
  ['To find out if students like sports, you ask the basketball team.', true, 'Players on a team are more likely to like sports than other students are.'], ['To find out what a town thinks of a new library, you ask people in the old library.', true, 'People in a library already like libraries; people who never go have no say.'],
  ['To find out how people get to work, you ask people at a bus stop.', true, 'People at a bus stop are more likely to take the bus.'], ['A radio host asks listeners to phone in with their opinion.', true, 'Only people who listen and feel strongly will call.'],
  ['To find the most popular music in a school, 5 students are chosen at random from every homeroom.', false, 'Every homeroom has a say and the students are chosen at random.'], ['To find how long commuters travel, 200 names are chosen at random from a list of all workers in the city.', false, 'Every worker has the same chance to be chosen.'],
  ['To find what students think of the dress code, a computer picks 60 student numbers at random.', false, 'Every student has the same chance to be chosen.'], ['To find the average height of Grade 9 students, you measure the volleyball team.', true, 'Volleyball players tend to be taller.'],
]
export const sampling = lesson('samp9', 'Populations & samples', 'Sampling', {
  'Identify the population': from(POP.map(([s, a, w]): Fact => [<>{s} What is the population?</>, a, w, 'The population is the whole group you want to know about.']), 'The population:'),
  'Name the type of sample': from(SAMP.map(([s, k]): Fact => [<>{s} What type of sample is this?</>, KIND[k], KIND.filter((_, i) => i !== k), ['Everyone has the same chance, with no groups and no pattern.', 'A random start, then every nth one.', 'The population is split into groups, and the same fraction of each is chosen at random.', 'Not everyone has a chance to be chosen.'][k]]), 'Type of sample:'),
  'Is the sample biased?': from(BIAS.map(([s, b, why]): Fact => [<>{s} Is the sample likely to be biased?</>, `${b ? 'yes' : 'no'}: ${why[0].toLowerCase()}${why.slice(1).replace(/\.$/, '')}`, [b ? 'no: enough people are asked' : 'yes: not everyone is asked', b ? 'no: the people know about the topic' : 'yes: the sample is random', b ? 'yes: every person is asked' : 'no: everybody in the population is asked'], why]), 'Biased?'),
  'How many from each group?': (rng) => {
    const pct = rng.pick([5, 10, 20, 25]), g = [9, 10, 11, 12].map(() => 20 * rng.int(6, 16)), i = rng.int(0, 3), T = g.reduce((a, b) => a + b, 0), v = (g[i] * pct) / 100
    return Qn(<>A school chooses a stratified random sample of {pct}% of each grade.<Table rows={[['Grade', ['9', '10', '11', '12']], ['Students', g.map(String)]]} /></>, [
      askNum(rng, `How many students are chosen from Grade ${9 + i}?`, v, [[(T * pct) / 400, 'The grades aren’t all the same size.'], [pct, `Find ${pct}% of the grade.`], [v * 2, `${pct}% is ${pct} out of every 100.`]], (x) => nm(x, 1)),
      askNum(rng, 'How many students are in the whole sample?', (T * pct) / 100, [[T, 'That is the whole school.'], [4 * v, 'Each grade has its own number.'], [4 * pct, `Find ${pct}% of the whole school.`]], (x) => nm(x, 1)),
    ], [[`${nm(pct / 100)} × ${g[i]} = ${v}`, `${pct}% of Grade ${9 + i}`], [`${nm(pct / 100)} × ${T} = ${nm((T * pct) / 100)}`, `${pct}% of all ${T} students`]], near(g.reduce((s, x) => s + (x * pct) / 100, 0), (T * pct) / 100))
  },
  'Every how many?': (rng) => {
    const n = 10 * rng.int(2, 10), k = rng.pick([4, 5, 8, 10, 12, 15, 20]), N = n * k, what = rng.pick(['names on a list', 'boxes from an assembly line', 'people entering a museum', 'houses in a town'])
    return Qn(<>You want a systematic random sample of {n} out of {N.toLocaleString('en-CA')} {what}. After a random start, you choose every nth one. Find n.</>, askNum(rng, 'n =', k, [[N - n, 'Divide the population by the sample size.'], [n, 'That is the sample size.'], [k * 2, `That gives only ${n / 2}.`]], (x) => nm(x, 1)), [[`{${N}|${n}} = ${k}`, 'population divided by sample size']], k * n === N)
  },
})

/* =================== 2.3 Variables and scatter plots =================== */
const VARS: [string, string, string][] = [
  ['the time spent studying and the mark on a test', 'the mark on the test', 'the time spent studying'], ['the number of tickets sold and the money raised', 'the money raised', 'the number of tickets sold'], ['the distance driven and the gas used', 'the gas used', 'the distance driven'],
  ['the outdoor temperature and the number of ice cream cones sold', 'the number of cones sold', 'the outdoor temperature'], ['the age of a car and its value', 'the value of the car', 'the age of the car'], ['the height of a ramp and the speed of a toy car at the bottom', 'the speed of the toy car', 'the height of the ramp'],
  ['the hours worked and the pay earned', 'the pay earned', 'the hours worked'], ['the amount of rain and the height of the grass', 'the height of the grass', 'the amount of rain'], ['the number of people sharing a pizza and the size of each piece', 'the size of each piece', 'the number of people'],
]
type Ctx = { t: string; x: string; y: string; m: number; b: number; up: string; down: string; at: (x: number) => string }
const SCAT: Ctx[] = [
  { t: 'Study time and marks', x: 'Study time (h)', y: 'Mark (%)', m: 5, b: 40, up: 'as study time goes up, marks go up', down: 'as study time goes up, marks go down', at: (x) => `the mark (%) after ${x} h of study` }, { t: 'Age and value of cars', x: 'Age (years)', y: 'Value ($1000s)', m: -3, b: 35, up: 'as cars get older, their value goes up', down: 'as cars get older, their value goes down', at: (x) => `the value, in thousands of dollars, of a car that is ${x} years old` },
  { t: 'Temperature and hot drinks', x: 'Temperature (°C)', y: 'Hot drinks sold', m: -4, b: 60, up: 'as it gets warmer, more hot drinks are sold', down: 'as it gets warmer, fewer hot drinks are sold', at: (x) => `the number of hot drinks sold at ${x} °C` }, { t: 'Practice and free throws', x: 'Practice time (h)', y: 'Free throws made', m: 2, b: 5, up: 'more practice goes with more free throws', down: 'more practice goes with fewer free throws', at: (x) => `the number of free throws made after ${x} h of practice` },
  { t: 'Training and race time', x: 'Weeks of training', y: 'Race time (min)', m: -2, b: 45, up: 'more training goes with longer race times', down: 'more training goes with shorter race times', at: (x) => `the race time, in minutes, after ${x} weeks of training` }, { t: 'Ads and sales', x: 'Ads per week', y: 'Sales ($100s)', m: 6, b: 10, up: 'more ads go with more sales', down: 'more ads go with fewer sales', at: (x) => `the sales, in hundreds of dollars, with ${x} ads per week` },
]
/** points scattered around y = mx + b, at x = 1 … n */
const cloud = (rng: Rng, c: Ctx, n = 9): Pt[] => Array.from({ length: n }, (_, i): Pt => [i + 1, Math.round(c.m * (i + 1) + c.b + rng.pick([-1, -0.6, -0.3, 0.3, 0.6, 1]) * Math.min(4, Math.abs(c.m)))])
const Plot = ({ c, pts, best, to = 10 }: { c: Ctx; pts: Pt[]; best?: boolean; to?: number }) => (
  <Real title={c.t} x={c.x} y={c.y} xs={to} ys={Math.max(c.b, c.m * to + c.b, ...pts.map((p) => p[1]))}>
    {(p) => <>{best && seg(p, [0, c.b], [to, c.m * to + c.b])}{dots(p, pts, 'side-a')}</>}
  </Real>
)
export const scatter = lesson('scat9', 'Variables & scatter plots', 'Scatter plots', {
  'Independent and dependent variables': (rng) => {
    const [q, dep, ind] = rng.pick(VARS), dq = rng.chance(0.5)
    return Qn(<>You compare {q}. Which one is the {dq ? 'dependent' : 'independent'} variable?</>, ask(rng, `The ${dq ? 'dependent' : 'independent'} variable:`, dq ? dep : ind, [[dq ? ind : dep, 'The dependent variable changes because of the other one.'], ['both of them', 'One of them depends on the other.'], ['neither of them', 'One of them depends on the other.']]), [[`dependent: ${dep}`, 'it responds to the other one, and goes on the vertical axis'], [`independent: ${ind}`, 'it goes on the horizontal axis']], dep !== ind)
  },
  'Describe the relationship (graph)': (rng) => {
    const f = rng.int(0, 2), c = rng.pick(SCAT.filter((s) => (f === 2 ? true : (s.m > 0) === (f === 0))))
    if (f === 2) {
      const N: Ctx = { t: 'House number and pets', x: 'Last digit of house number', y: 'Number of pets', m: 0, b: 9, up: '', down: '', at: () => '' }, pts = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).map((y, i): Pt => [i + 1, y])
      const r = pts.reduce((s, [x, y]) => s + (x - 5) * (y - 5), 0) / 60
      if (Math.abs(r) > 0.3) return null
      return Qn('Describe the relationship shown by this scatter plot.', ask(rng, 'The relationship:', 'no relationship: the points have no pattern', [['one goes up as the other goes up', 'Look for a trend from left to right.'], ['one goes down as the other goes up', 'Look for a trend from left to right.'], ['a perfect straight line', 'The points aren’t on a line.']]), [['no relationship', 'the points neither rise nor fall from left to right']], true, <Plot c={N} pts={pts} />)
    }
    const pts = cloud(rng, c)
    return Qn('Describe the relationship shown by this scatter plot.', ask(rng, 'The relationship:', f ? c.down : c.up, [[f ? c.up : c.down, 'Read the points from left to right: do they rise or fall?'], ['there is no relationship', 'The points follow a trend.'], ['the vertical variable stays the same', 'Read the points from left to right.']]), [[f ? 'the points fall from left to right' : 'the points rise from left to right', 'look for the trend'], [f ? c.down : c.up]], Math.sign(pts[8][1] - pts[0][1]) === Math.sign(c.m), <Plot c={c} pts={pts} />)
  },
  'Find the outlier (graph)': (rng) => {
    const c = rng.pick(SCAT), pts = cloud(rng, c), i = rng.int(2, 6), away = Math.abs(c.m) * 5 + 4, y0 = pts[i][1], top = Math.max(...pts.map((p) => p[1])), y = y0 + away <= top + 2 ? y0 + away : y0 - away
    if (y < 1) return null
    pts[i] = [i + 1, y]
    const [a, b, d] = rng.shuffle(pts.filter((_, j) => j !== i)), s = (p: Pt) => `(${p[0]}, ${p[1]})`
    return Qn('One point on this scatter plot is an outlier. Estimate its coordinates.', ask(rng, 'The outlier:', s(pts[i]), [a, b, d].map((p): [string, string] => [s(p), 'That point fits the trend of the others.'])), [[s(pts[i]), 'it is far from the trend that the other points follow']], Math.abs(y - (c.m * (i + 1) + c.b)) > 2 * Math.abs(c.m), <Plot c={c} pts={pts} />)
  },
})

/* =================== 2.4–2.5 Lines of best fit =================== */
export const bestFit = lesson('fit9', 'Line of best fit & linear models', 'Line of best fit', {
  'Estimate from the line (graph)': (rng) => {
    const c = rng.pick(SCAT), pts = cloud(rng, c, 7), x = rng.int(2, 6), X = rng.int(9, 10), v = c.m * x + c.b, V = c.m * X + c.b, u = (n: number) => nm(n)
    return Qn('The line of best fit is drawn on this scatter plot. Use the line.', [
      askNum(rng, `Estimate ${c.at(x)}.`, v, [[c.b, 'That is where the line starts, at 0.'], [v + 2 * c.m, 'Go up from the horizontal axis to the line, then across.'], [v - 2 * c.m, 'Go up from the horizontal axis to the line, then across.']], u),
      askNum(rng, `Estimate ${c.at(X)}.`, V, [[v, 'Read the line, past the last point.'], [V - 2 * c.m, 'Follow the line to the right place.'], [pts[6][1] === V ? V + 3 * c.m : pts[6][1], 'Keep going along the line, past the last point.']], u),
      ask(rng, 'Which of the two estimates is an extrapolation?', `the one at ${X}`, [[`the one at ${x}`, 'That one is between the points: an interpolation.'], ['both of them', 'Extrapolation goes past the data.'], ['neither of them', 'Extrapolation goes past the data.']]),
    ], [[`about ${v}`, `go up from ${x} to the line, then across`], [`about ${V}`, `the same, at ${X}`], [`${X} is an extrapolation`, 'the data stops at 7, so it goes past the points']], near((V - v) / (X - x), c.m), <Plot c={c} pts={pts} best />)
  },
  'Interpolate or extrapolate?': (rng) => {
    const lo = rng.int(1, 6), hi = lo + rng.int(8, 20), f = rng.int(0, 2), x = f === 0 ? rng.int(lo + 1, hi - 1) : hi + rng.int(1, 12), [what, unit] = rng.pick([['the height of a plant', 'weeks'], ['the value of a computer', 'months'], ['the distance a cyclist rides', 'hours'], ['the mass of a puppy', 'weeks']])
    return Qn(<>You measure {what} from {lo} to {hi} {unit}. You use the line of best fit to predict it at {x} {unit}. Is this interpolation or extrapolation?</>, ask(rng, 'It is:', f ? 'extrapolation' : 'interpolation', [[f ? 'interpolation' : 'extrapolation', 'Is the value inside the data or past it?'], ['neither one', 'Is the value inside the data or past it?']]), [[f ? 'extrapolation' : 'interpolation', f ? `${x} is past the data, which stops at ${hi}, so the prediction is less certain` : `${x} is between ${lo} and ${hi}`]], (x > hi) === (f > 0))
  },
  'Is a line a good model? (graph)': (rng) => {
    const f = rng.int(0, 1), [t, xl, yl] = rng.pick([['Height of a ball', 'Time (s)', 'Height (m)'], ['Growth of a plant', 'Time (weeks)', 'Height (cm)'], ['Bacteria in a dish', 'Time (h)', 'Area (cm²)'], ['Speed of a car', 'Time (s)', 'Speed (m/s)']])
    const k = rng.int(2, 4), b = rng.int(1, 6), curve = rng.int(0, 2)
    const g = f === 0 ? (x: number) => k * x + b : [(x: number) => 0.5 * x * x + b, (x: number) => 30 - 1.2 * (x - 5) ** 2, (x: number) => 32 / x][curve]
    const pts = Array.from({ length: 9 }, (_, i): Pt => [i + 1, Math.max(0.5, Math.round((g(i + 1) + (f ? 0 : rng.pick([-0.5, 0, 0.5]))) * 2) / 2)])
    return Qn('Is a straight line of best fit a good model for this data?', ask(rng, 'A good model?', f ? 'no: the points follow a curve' : 'yes: the points follow a straight path', [[f ? 'yes: the points follow a straight path' : 'no: the points follow a curve', 'Hold a ruler along the points.'], ['no: the points have no pattern', 'The points follow a pattern.'], ['yes: any data can use a line', 'A line only works for a straight pattern.']]), [[f ? 'non-linear' : 'linear', f ? 'the change isn’t steady: the points bend away from any line' : 'the change is steady, so a line stays close to every point']], true, <Real title={t} x={xl} y={yl} xs={10} ys={Math.max(...pts.map((p) => p[1]))}>{(p) => dots(p, pts, 'side-a')}</Real>)
  },
  'Linear or non-linear from a table': (rng) => {
    const linear = rng.chance(0.5), m = rng.int(3, 12), b = rng.int(0, 30), a = rng.int(1, 3), [x, y] = rng.pick([['Time (s)', 'Distance (m)'], ['Week', 'Height of a plant (cm)'], ['Month', 'Members in a club'], ['Day', 'Videos watched']]), xs = [1, 2, 3, 4, 5], ys = xs.map((t) => (linear ? m * t + b : a * t * t + b)), d = ys.slice(1).map((v, i) => v - ys[i])
    return Qn(<>Is this relation linear or non-linear?<Table rows={[[x, xs.map(String)], [y, ys.map(String)]]} /></>, ask(rng, 'The relation is', linear ? 'linear: it changes by the same amount each time' : 'non-linear: it changes by different amounts', [[linear ? 'non-linear: it changes by different amounts' : 'linear: it changes by the same amount each time', 'Subtract each value from the next one.'], ['linear: the values go up', 'Going up isn’t enough.'], ['non-linear: it doesn’t start at 0', 'A line can start anywhere.']]), [[`changes: ${d.join(', ')}`, 'subtract each value from the next'], [linear ? 'linear' : 'non-linear']], (new Set(d).size === 1) === linear)
  },
})

/* =================== 2.6 Distance–time graphs =================== */
type Trip = { pts: Pt[]; who: string; tu: string; du: string; title: string; from: string }
const LET = 'ABCDEFG'
/** go out, stop, go on, come back: every time and distance on a grid line */
function trip(rng: Rng): Trip {
  const car = rng.chance(0.5), [who] = people(rng, 1), k = car ? 10 : 5, sp = () => k * rng.int(car ? 3 : 2, car ? 9 : 12)
  const { pts } = draw(() => {
    const t1 = rng.int(1, 3), v1 = sp(), s = rng.int(1, 2), t2 = rng.int(1, 2), v2 = sp(), D = t1 * v1 + t2 * v2, t3 = rng.int(2, 4)
    return { v1, v2, D, t3, pts: [[0, 0], [t1, t1 * v1], [t1 + s, t1 * v1], [t1 + s + t2, D], [t1 + s + t2 + t3, 0]] as Pt[] }
  }, ({ v1, v2, D, t3, pts }) => v1 !== v2 && D % t3 === 0 && D / t3 !== v1 && D / t3 !== v2 && D <= (car ? 450 : 200) && pts[4][0] <= 10 && (D / t3) % 5 === 0)
  return { pts, who, tu: car ? 'h' : 'min', du: car ? 'km' : 'm', title: car ? `${who}’s drive` : `${who}’s walk`, from: 'home' }
}
const TripFig = ({ t }: { t: Trip }) => (
  <Real title={t.title} x={`Time (${t.tu})`} y={`Distance from home (${t.du})`} xs={t.pts[4][0]} ys={t.pts[3][1]} room={1}>
    {(p) => <>{t.pts.slice(1).map((b, i) => <g key={i}>{seg(p, t.pts[i], b)}</g>)}{dots(p, t.pts)}{t.pts.map(([x, y], i) => <Tag key={i} p={p} x={i ? x : 0.3} y={y} s={LET[i]} up={i !== 2} />)}</>}
  </Real>
)
const speeds = (t: Trip) => t.pts.slice(1).map(([x, y], i) => Math.abs(y - t.pts[i][1]) / (x - t.pts[i][0]))
const part = (i: number) => `from ${LET[i]} to ${LET[i + 1]}`
export const distanceTime = lesson('dtg9', 'Distance–time graphs', 'Distance–time graphs', {
  'Speed on one part (graph)': (rng) => {
    const t = trip(rng), i = rng.pick([0, 2, 3]), v = speeds(t), [a, b] = [t.pts[i], t.pts[i + 1]], D = Math.abs(b[1] - a[1]), T = b[0] - a[0], u = `${t.du}/${t.tu}`
    return Qn(<>The graph shows {t.who}’s distance from home.</>, [
      askNum(rng, `How far does ${t.who} travel ${part(i)}?`, D, [[b[1] === D ? a[1] || D / 2 : b[1], 'Subtract the two distances.'], [D / T, 'That is the speed.'], [a[1] + b[1] === D ? D + T : a[1] + b[1], 'Subtract; don’t add.']], (x) => `${nm(x)} ${t.du}`),
      askNum(rng, `Find the speed ${part(i)}.`, v[i], [[D / b[0], `Use only the time ${part(i)}.`], [D, 'Divide by the time.'], [D * T, 'Divide by the time.']], (x) => `${nm(x, 1)} ${u}`),
    ], [[`${Math.max(a[1], b[1])} − ${Math.min(a[1], b[1])} = ${D} ${t.du}`, 'change in distance'], [`${b[0]} − ${a[0]} = ${T} ${t.tu}`, 'change in time'], [`speed = {${D}|${T}} = ${nm(v[i])} ${u}`, 'the steepness of that part']], near(v[i] * T, D), <TripFig t={t} />)
  },
  'A stop (graph)': (rng) => {
    const t = trip(rng), [b, c] = [t.pts[1], t.pts[2]]
    return Qn(<>The graph shows {t.who}’s distance from home.</>, [
      ask(rng, `On which part is ${t.who} stopped?`, part(1), [[part(0), 'The distance is changing there.'], [part(2), 'The distance is changing there.'], [part(3), 'A line that falls means coming back.']]),
      askNum(rng, 'How long is the stop?', c[0] - b[0], [[c[0], 'Subtract the two times.'], [b[0] === c[0] - b[0] ? c[0] + 1 : b[0], 'That is when the stop begins.'], [c[0] + b[0], 'Subtract the two times.']], (x) => `${nm(x)} ${t.tu}`),
      askNum(rng, 'How far from home is the stop?', b[1], [[t.pts[3][1], 'That is the farthest point.'], [t.pts[3][1] - b[1], 'Read the height of the flat part.'], [0, 'The flat part isn’t on the time axis.']], (x) => `${nm(x)} ${t.du}`),
    ], [[part(1), 'flat: time passes but the distance stays the same'], [`${c[0]} − ${b[0]} = ${c[0] - b[0]} ${t.tu}`], [`${b[1]} ${t.du}`, 'the height of the flat part']], b[1] === c[1], <TripFig t={t} />)
  },
  'The fastest part (graph)': (rng) => {
    const t = trip(rng), v = speeds(t), m = Math.max(...v), i = v.indexOf(m), u = `${t.du}/${t.tu}`
    return Qn(<>The graph shows {t.who}’s distance from home.</>, [
      ask(rng, `On which part is ${t.who} fastest?`, part(i), [0, 1, 2, 3].filter((j) => j !== i).map((j) => [part(j), 'The fastest part is the steepest one.'])),
      askNum(rng, 'What is that speed?', m, v.filter((x) => x !== m).map((x): [number, string] => [x, 'That is the speed on another part.']), (x) => `${nm(x, 1)} ${u}`),
    ], [[v.map((x, j) => `${LET[j]}${LET[j + 1]}: ${nm(x)}`).join(', '), `the speed of each part, in ${u}`], [`${part(i)}, ${nm(m)} ${u}`, 'the steepest part']], v.filter((x) => x === m).length === 1, <TripFig t={t} />)
  },
  'The whole trip (graph)': (rng) => {
    const t = trip(rng), D = t.pts[3][1], T = t.pts[4][0]
    return Qn(<>The graph shows {t.who}’s distance from home.</>, [
      askNum(rng, `What is the farthest ${t.who} gets from home?`, D, [[t.pts[1][1], 'Find the highest point.'], [2 * D, 'That is the whole distance travelled.'], [T, 'That is a time.']], (x) => `${nm(x)} ${t.du}`),
      askNum(rng, `What is the total distance ${t.who} travels?`, 2 * D, [[D, 'Count the trip back too.'], [0, `${t.who} ends at home but did travel.`], [D + t.pts[1][1] === 2 * D ? 3 * D : D + t.pts[1][1], 'The trip out and the trip back are the same distance.']], (x) => `${nm(x)} ${t.du}`),
      askNum(rng, 'How long is the trip back?', T - t.pts[3][0], [[T, 'That is the time for the whole trip.'], [t.pts[3][0], 'That is when the trip back begins.'], [T + 1, 'Subtract the two times.']], (x) => `${nm(x)} ${t.tu}`),
    ], [[`${D} ${t.du}`, 'the highest point'], [`${D} + ${D} = ${2 * D} ${t.du}`, 'out and back'], [`${T} − ${t.pts[3][0]} = ${T - t.pts[3][0]} ${t.tu}`, 'the last part']], true, <TripFig t={t} />)
  },
  'Match the story (graph)': (rng) => {
    const [A] = people(rng, 1), S: [string, Pt[]][] = [
      [`${A} walks away from home, stops, then walks back home.`, [[0, 0], [3, 6], [6, 6], [9, 0]]], [`${A} walks away from home slowly, then speeds up.`, [[0, 0], [5, 2], [9, 8]]], [`${A} runs away from home, then slows down.`, [[0, 0], [3, 6], [9, 8]]],
      [`${A} starts away from home and walks home without stopping.`, [[0, 8], [9, 0]]], [`${A} walks away from home, turns around and comes straight back.`, [[0, 0], [5, 7], [9, 0]]], [`${A} starts away from home, stands still, then walks home.`, [[0, 6], [4, 6], [9, 0]]], [`${A} starts away from home and walks farther away.`, [[0, 2], [9, 8]]],
    ], [s, ...o] = rng.shuffle(S), k = rng.int(1, 3)
    return Qn('Which of these stories matches the graph?', ask(rng, 'The story:', s[0], o.slice(0, 3).map(([w]): [string, string] => [w, 'Rising means going away, falling means coming back, flat means stopped. Steeper is faster.'])), [[s[0], 'rising: moving away; falling: coming back; flat: stopped; steeper: faster']], true,
      <Real x="Time (min)" y="Distance from home (m)" xs={9 * k} ys={80 * k}>{(p) => s[1].slice(1).map((b, i) => <g key={i}>{seg(p, [s[1][i][0] * k, s[1][i][1] * 10 * k], [b[0] * k, b[1] * 10 * k])}</g>)}</Real>)
  },
})

export const dataKinds9 = [hypothesis, sampling, scatter, bestFit, distanceTime]
