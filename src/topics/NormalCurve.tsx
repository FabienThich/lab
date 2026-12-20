import { useState } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { B, Button, C, Callout, Derivation, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: a bounce to the left is side-a (sky), to the right side-b (amber), the normal curve (the result) side-c
   (green), the band within k standard deviations and the last ball's path hi (pink). */

const ROWS = 12
const MU = ROWS / 2
const SIGMA = Math.sqrt(ROWS / 4) // each peg adds a variance of one quarter
const pdf = (x: number) => Math.exp(-((x - MU) ** 2) / (2 * SIGMA * SIGMA)) / (SIGMA * Math.sqrt(2 * Math.PI))

/** error function (Abramowitz and Stegun 7.1.26), accurate to about 1e-7: enough for 68 / 95 / 99.7 */
function erf(x: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x))
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return x < 0 ? -y : y
}
const within = (k: number) => erf(k / Math.SQRT2)

function Board({ counts, path, k }: { counts: number[]; path: boolean[]; k: number }) {
  const gap = 26, top = 24, dy = 19, ox = 180
  const peg = (r: number, i: number) => ({ x: ox + (i - r / 2) * gap, y: top + r * dy })
  const binY = top + ROWS * dy + 8, binH = 150
  const total = counts.reduce((a, b) => a + b, 0)
  const peak = Math.max(1, ...counts, total * pdf(MU))
  const bx = (j: number) => ox + (j - ROWS / 2) * gap
  const h = (c: number) => (c / peak) * binH
  // the last ball's route: it starts above the top peg and moves half a gap left or right at each row
  let x = ox
  const route = [`${ox},${top - 16}`]
  path.forEach((right, r) => {
    route.push(`${x},${top + r * dy - 5}`)
    x += right ? gap / 2 : -gap / 2
  })
  route.push(`${x},${binY + binH - 6}`)
  const lo = MU - k * SIGMA, hi = MU + k * SIGMA
  return (
    <svg viewBox="0 0 360 460">
      <rect x={bx(lo)} y={binY} width={bx(hi) - bx(lo)} height={binH} fill="var(--color-hi)" fillOpacity={0.1} />
      {Array.from({ length: ROWS }, (_, r) => Array.from({ length: r + 1 }, (_, i) => {
        const p = peg(r, i)
        return <circle key={`${r}-${i}`} cx={p.x} cy={p.y} r={3} fill="var(--color-muted)" />
      }))}
      {Array.from({ length: ROWS + 1 }, (_, j) => (
        <g key={j}>
          <rect x={bx(j) - gap / 2 + 2} y={binY + binH - h(counts[j])} width={gap - 4} height={h(counts[j])} rx={2}
            fill={j >= lo && j <= hi ? 'var(--color-hi)' : 'var(--color-side-a)'} fillOpacity={0.55} />
          <text x={bx(j)} y={binY + binH + 14} textAnchor="middle" fontSize={10} fill="var(--color-muted)">{j}</text>
        </g>
      ))}
      <line x1={bx(-0.5)} x2={bx(ROWS + 0.5)} y1={binY + binH} y2={binY + binH} stroke="var(--color-muted)" strokeWidth={1.2} />
      {total > 0 && (
        <polyline fill="none" stroke="var(--color-side-c)" strokeWidth={2.5}
          points={Array.from({ length: 121 }, (_, i) => -0.5 + (i * (ROWS + 1)) / 120).map((v) => `${bx(v)},${binY + binH - h(total * pdf(v))}`).join(' ')} />
      )}
      {path.length > 0 && <polyline points={route.join(' ')} fill="none" stroke="var(--color-hi)" strokeWidth={2} strokeLinejoin="round" />}
      <text x={bx(lo)} y={binY - 4} textAnchor="middle" fontSize={10} fill="var(--color-hi)">μ − {num(k)}σ</text>
      <text x={bx(hi)} y={binY - 4} textAnchor="middle" fontSize={10} fill="var(--color-hi)">μ + {num(k)}σ</text>
      <text x={bx(MU)} y={binY + binH + 30} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-side-c)">μ = 6</text>
    </svg>
  )
}

export function NormalCurve() {
  const [counts, setCounts] = useState<number[]>(() => Array(ROWS + 1).fill(0))
  const [path, setPath] = useState<boolean[]>([])
  const [k, setK] = useState(1)
  const total = counts.reduce((a, b) => a + b, 0)
  const inBand = counts.reduce((s, c, j) => (Math.abs(j - MU) <= k * SIGMA ? s + c : s), 0)

  const drop = (m: number) => {
    const c = [...counts]
    let last: boolean[] = []
    for (let i = 0; i < m; i++) {
      last = Array.from({ length: ROWS }, () => Math.random() < 0.5)
      c[last.filter(Boolean).length]++
    }
    setCounts(c)
    setPath(last)
  }

  return (
    <TopicPage slug="normal-curve">
      <Step kind="hook" title="Where does the bell curve come from?">
        <p>
          Heights, test scores, the weight of cereal boxes: plot lots of them and you get the same hill shape, high in the middle and thin at the edges.
          Drop balls through rows of pegs, each one bouncing left or right at random, and the hill builds itself.
        </p>
      </Step>

      <Step kind="play" title="Drop balls through the pegs">
        <Stage visual={<Board counts={counts} path={path} k={k} />}>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => drop(1)}>Drop 1</Button>
            <Button variant="secondary" onClick={() => drop(100)}>Drop 100</Button>
            <Button variant="secondary" onClick={() => drop(1000)}>Drop 1000</Button>
            <Button variant="secondary" onClick={() => (setCounts(Array(ROWS + 1).fill(0)), setPath([]))}>Reset</Button>
          </div>
          <Slider label={<H>band: within k standard deviations</H>} value={k} min={0.5} max={3} step={0.5} onChange={setK} display={`k = ${num(k)}`} color="var(--color-hi)" />
          <Readout>
            <Row label="balls" value={total.toLocaleString()} />
            <Row label={<H>in the band</H>} value={total ? <H>{num((100 * inBand) / total, 1)}%</H> : '–'} />
            <Row label={<C>normal curve says</C>} value={<C>{num(100 * within(k), 1)}%</C>} />
            <Row label="standard deviation σ" value={num(SIGMA, 2)} />
          </Readout>
          <p className="text-base text-muted">The bins only come in whole numbers, so the pink count jumps a little. Drop 1000 and set k = 1, 2, 3.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="From bounces to the bell">
        <Derivation
          lines={[
            { math: <>bin = number of bounces to the <B>right</B> out of 12</>, note: <>a ball with r right bounces lands in bin r: a <Link to="/binomial-distribution" className="text-accent underline">binomial</Link> count with n = 12, p = <Frac n="1" d="2" /></> },
            { math: <><C>μ</C> = np = 12 × <Frac n="1" d="2" /> = 6</>, note: 'the expected number of right bounces is the middle bin' },
            { math: <>one peg: σ² = <Frac n="1" d="2" />(1 − <Frac n="1" d="2" />)² + <Frac n="1" d="2" />(0 − <Frac n="1" d="2" />)² = <Frac n="1" d="4" /></>, note: 'variance = the expected squared distance from the mean, for a single bounce worth 1 or 0' },
            { math: <>12 pegs: σ² = 12 × <Frac n="1" d="4" /> = 3, so σ = √3 ≈ 1.73</>, note: 'the bounces are independent, so their variances add: in general σ = √(np(1 − p))' },
            { math: <>68% within 1σ, 95% within 2σ, 99.7% within 3σ</>, note: 'the areas under the normal curve: check them against your balls with the slider' },
            { math: <><H>z</H> = <Frac n="x − μ" d="σ" /></>, note: <>a z-score counts how many standard deviations x is from the mean: bin 9 has z = <Frac n="9 − 6" d="1.73" /> ≈ 1.73</> },
          ]}
        />
        <Callout>
          Why the same shape everywhere? Anything that is the total of many small, independent nudges (genes adding to a height, small errors adding to
          a measurement) behaves like a ball bouncing through pegs. Add up enough of them and the result is always close to the normal curve.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'Test scores have mean 70 and standard deviation 8. About what percent score between 62 and 78?', choices: ['50%', '68%', '95%', '99.7%'], answer: 1, explain: '62 and 78 are one standard deviation below and above the mean.', hint: 'How many σ from 70 is 78?' },
            { q: 'Same test: what is the z-score of a mark of 86?', choices: ['1', '2', '16', '−2'], answer: 1, explain: <><Frac n="86 − 70" d="8" /> = 2.</>, hint: <>z = <Frac n="x − μ" d="σ" />.</> },
            { q: 'A Galton board has 16 rows (p = 0.5). What is σ?', choices: ['4', '8', '2', '16'], answer: 2, explain: <>σ = √(16 × <Frac n="1" d="2" /> × <Frac n="1" d="2" />) = √4 = 2.</>, hint: 'σ = √(np(1 − p)).' },
            { q: 'Why do variances add, rather than standard deviations?', choices: ['Variances of independent bounces add; σ is the square root of the total', 'They don’t: σ adds', 'Because the mean is 6', 'Because p = 0.5'], answer: 0, explain: 'For independent parts, the variance of the total is the sum of the variances. That is why σ grows like √n, not n.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
