import { useState } from 'react'
import { Link } from 'react-router'
import { Plane } from '../components/Plane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, H, Readout, Row, Slider, Stage, Step, Par, Up } from '../components/ui'
import { num } from '../lib/math'

/* Colours: a success is side-a (sky), a failure side-b (amber), the theoretical probability side-c (green), the chosen
   number of successes k hi (pink). */

const NMAX = 12
function choose(n: number, k: number) {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return Math.round(r)
}
const prob = (n: number, p: number, k: number) => choose(n, k) * p ** k * (1 - p) ** (n - k)

function Bars({ n, p, k, counts, trials }: { n: number; p: number; k: number; counts: number[]; trials: number }) {
  const top = Math.max(...Array.from({ length: n + 1 }, (_, j) => prob(n, p, j)), trials ? Math.max(...counts) / trials : 0)
  const yMax = Math.min(1, Math.ceil(top * 10 + 0.5) / 10)
  return (
    // bar k sits at x = k + 1, so the y-axis stays clear of the k = 0 bar
    <Plane xMin={0} xMax={Math.max(n + 2, 8)} yMin={0} yMax={yMax} xStep={1} yStep={yMax / 6} xLabelEvery={1} yLabelEvery={3} box={24}
      xLabel={(v) => (v >= 1 && v <= n + 1 ? String(v - 1) : '')} yLabel={(v) => String(Math.round(v * 100) / 100)}>
      {({ pt, X, Y }) => (
        <>
          {Array.from({ length: n + 1 }, (_, j) => {
            const v = prob(n, p, j)
            return (
              <rect key={j} x={X(j + 1 - 0.35)} y={Y(v)} width={X(0.7) - X(0)} height={Y(0) - Y(v)} rx={2}
                fill={j === k ? 'var(--color-hi)' : 'var(--color-side-c)'} fillOpacity={j === k ? 0.9 : 0.55} />
            )
          })}
          {trials > 0 && counts.slice(0, n + 1).map((c, j) => <circle key={j} cx={X(j + 1)} cy={Y(Math.min(yMax, c / trials))} r={pt} fill="var(--color-side-b)" />)}
        </>
      )}
    </Plane>
  )
}

export function Binomial() {
  const [n, setN] = useState(5)
  const [p, setP] = useState(0.5)
  const [k, setK] = useState(2)
  const [counts, setCounts] = useState<number[]>(() => Array(NMAX + 1).fill(0))
  const [trials, setTrials] = useState(0)
  const [sample, setSample] = useState<boolean[]>([])

  const reset = () => (setCounts(Array(NMAX + 1).fill(0)), setTrials(0), setSample([]))
  const run = (m: number) => {
    const c = [...counts]
    let last: boolean[] = []
    for (let i = 0; i < m; i++) {
      last = Array.from({ length: n }, () => Math.random() < p)
      c[last.filter(Boolean).length]++
    }
    setCounts(c)
    setTrials(trials + m)
    setSample(last)
  }
  const kk = Math.min(k, n)
  const ways = choose(n, kk)

  return (
    <TopicPage slug="binomial-distribution">
      <Step kind="hook" title="Guessing on a multiple-choice quiz">
        <p>
          A 5-question quiz, and you guess every answer. What are the chances you get exactly 2 right? Exactly 5? Every question is the same small
          experiment repeated: right or wrong, with the same chance each time. That pattern has its own formula, and it comes from <Link to="/pascals-triangle" className="text-accent underline">Pascal’s triangle</Link>.
        </p>
      </Step>

      <Step kind="play" title="Repeat a yes-or-no experiment n times">
        <Stage visual={<Bars n={n} p={p} k={kk} counts={counts} trials={trials} />}>
          <Slider label="trials n" value={n} min={1} max={NMAX} onChange={(v) => (setN(v), setK(Math.min(k, v)), reset())} display={String(n)} />
          <Slider label={<A>chance of success p</A>} value={p} min={0.05} max={0.95} step={0.05} onChange={(v) => (setP(Math.round(v * 100) / 100), reset())} display={num(p, 2)} color="var(--color-side-a)" />
          <Slider label={<H>successes k</H>} value={kk} min={0} max={n} onChange={setK} display={String(kk)} color="var(--color-hi)" />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => run(1)}>Run once</Button>
            <Button variant="secondary" onClick={() => run(500)}>Run 500 times</Button>
          </div>
          {sample.length > 0 && (
            <p className="text-lg font-bold tracking-widest">
              {sample.map((s, i) => (s ? <A key={i}>S</A> : <B key={i}>F</B>))}
            </p>
          )}
          <Readout>
            <Row label={<H>P(X = {kk})</H>} value={<C>{num(prob(n, p, kk), 4)}</C>} />
            <Row label={<>orders with {kk} successes</>} value={ways.toLocaleString()} />
            <Row label={<B>experiments run</B>} value={trials ? <B>{trials} (got {kk}: {num((100 * counts[kk]) / trials, 1)}%)</B> : '–'} />
          </Readout>
          <p className="text-base text-muted">Green bars: theory. Amber dots: what actually happened in your experiments.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="One order, times the number of orders">
        <Derivation
          lines={[
            { math: <><A>S</A><A>S</A><B>F</B><B>F</B><B>F</B>: p × p × (1 − p) × (1 − p) × (1 − p) = p²(1 − p)³</>, note: 'one particular order with 2 successes in 5 trials: independent trials multiply' },
            { math: <><B>F</B><A>S</A><B>F</B><A>S</A><B>F</B> also has probability p²(1 − p)³</>, note: 'every order with 2 successes uses the same factors, just shuffled' },
            { math: <>number of orders = <sub>5</sub>C<sub>2</sub> = 10</>, note: 'choose which 2 of the 5 trials are the successes: row 5 of Pascal’s triangle' },
            { math: <><C>P(X = k) = <sub>n</sub>C<sub>k</sub> p<sup>k</sup>(1 − p)<sup>n − k</sup></C></>, note: 'add up all the equally likely orders' },
            { math: <>quiz with 4 choices: P(X = 2) = 10 × <Par><Frac n="1" d="4" /></Par><Up>2</Up> × <Par><Frac n="3" d="4" /></Par><Up>3</Up> ≈ 0.264</>, note: 'n = 5 questions, p = one in four' },
          ]}
        />
        <Callout>
          The bars always add up to 1: one of the outcomes 0, 1, …, n must happen. That’s the binomial theorem: (p + (1 − p))<sup>n</sup> = 1<sup>n</sup> = 1,
          and expanding the left side gives exactly the bars. The tallest bar sits near <strong>np</strong>, the expected number of successes.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'A fair coin is flipped 4 times. What is P(exactly 2 heads)?', choices: [<Frac key="a" n="6" d="16" />, <Frac key="b" n="1" d="4" />, <Frac key="c" n="1" d="2" />, <Frac key="d" n="4" d="16" />], answer: 0, explain: <><sub>4</sub>C<sub>2</sub> × <Par><Frac n="1" d="2" /></Par><Up>4</Up> = 6 × <Frac n="1" d="16" /> = <Frac n="6" d="16" />.</>, hint: 'Count the orders, then multiply by the chance of one order.' },
            { q: 'Why do we multiply by ₙCₖ?', choices: ['To make the answer bigger', 'It counts the different orders with k successes', 'Because trials are dependent', 'It is the chance of one success'], answer: 1, explain: 'Each order has the same probability; ₙCₖ says how many orders there are.' },
            { q: 'Which is NOT needed for a binomial experiment?', choices: ['A fixed number of trials', 'Two outcomes per trial', 'The same p every trial', 'p must be 0.5'], answer: 3, explain: 'p can be anything from 0 to 1, as long as it stays the same each trial.' },
            { q: '10 trials with p = 0.3. Where is the tallest bar likely to be?', choices: ['k = 0', 'k = 3', 'k = 5', 'k = 10'], answer: 1, explain: 'Near np = 10 × 0.3 = 3.', hint: 'Expected successes = np.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
