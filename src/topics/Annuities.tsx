import { useState } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'

const money = (v: number) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const COLORS = ['var(--color-side-a)', 'var(--color-side-b)', 'var(--color-side-c)', 'var(--color-hi)']

function Timeline({ R, i, n, hover, setHover }: { R: number; i: number; n: number; hover: number | null; setHover: (k: number | null) => void }) {
  const values = Array.from({ length: n }, (_, k) => R * (1 + i) ** (n - 1 - k)) // deposit k+1 grows for n-1-k periods
  const FV = values.reduce((x, y) => x + y, 0)
  const towerH = 300
  const scale = towerH / FV
  const tlW = 360
  const step = tlW / n
  const towerX = 440
  let acc = 0
  return (
    <svg viewBox="0 0 560 380">
      <line x1={20} y1={340} x2={20 + tlW + 10} y2={340} stroke="var(--color-muted)" strokeWidth={2} />
      {values.map((v, k) => {
        const x = 20 + (k + 1) * step
        const h = R * scale
        const segY = 340 - acc - v * scale
        acc += v * scale
        const on = hover === null || hover === k
        const color = COLORS[k % 4]
        return (
          <g key={k} opacity={on ? 1 : 0.25} onPointerEnter={() => setHover(k)} onPointerLeave={() => setHover(null)}>
            <rect x={x - step * 0.35} y={340 - h} width={step * 0.6} height={h} fill={color} />
            <path
              d={`M${x},${340 - h} C${x},${segY - 30} ${towerX - 60},${segY + (v * scale) / 2} ${towerX},${segY + (v * scale) / 2}`}
              fill="none"
              stroke={color}
              strokeWidth={1.2}
              strokeDasharray="3 4"
            />
            <rect x={towerX} y={segY} width={70} height={v * scale} fill={color} stroke="var(--color-panel-2)" />
            <text x={x - step * 0.05} y={358} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{k + 1}</text>
          </g>
        )
      })}
      <text x={20 + tlW / 2} y={376} textAnchor="middle" fontSize={12} fill="var(--color-muted)">deposit at the end of year…</text>
      <text x={towerX + 35} y={340 - towerH - 10} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-ink)">{money(FV)}</text>
      <text x={towerX + 35} y={358} textAnchor="middle" fontSize={11} fill="var(--color-muted)">value at the end</text>
    </svg>
  )
}

export function Annuities() {
  const [R, setR] = useState(1000)
  const [rate, setRate] = useState(6)
  const [n, setN] = useState(10)
  const [hover, setHover] = useState<number | null>(null)
  const i = rate / 100
  const FV = (R * ((1 + i) ** n - 1)) / i

  return (
    <TopicPage slug="annuities">
      <Step kind="hook" title="Saving a little, every year">
        <p>
          You put $1000 into savings at the end of every year for 10 years, at 6% interest. You deposited $10,000 in total. How much do you have?
          Each deposit has been growing for a <strong>different</strong> number of years, so it's not one compound interest problem. It's ten of them, added up.
        </p>
      </Step>

      <Step kind="play" title="Every deposit grows on its own">
        <Stage visual={<Timeline R={R} i={i} n={n} hover={hover} setHover={setHover} />}>
          <Slider label={<A>deposit R (each year)</A>} value={R} min={100} max={3000} step={100} onChange={setR} display={money(R)} color="var(--color-side-a)" />
          <Slider label="interest rate i" value={rate} min={1} max={12} step={0.5} onChange={setRate} display={`${rate}%`} />
          <Slider label="number of deposits n" value={n} min={2} max={15} onChange={setN} />
          <Readout>
            <Row label="total deposited" value={money(R * n)} />
            <Row label={<C>value at the end (FV)</C>} value={money(FV)} />
            <Row label="interest earned" value={money(FV - R * n)} />
          </Readout>
          {hover !== null ? (
            <Callout>
              Deposit #{hover + 1} grows for {n - 1 - hover} year{n - 1 - hover === 1 ? '' : 's'}: <Eq>{R}(1 + {i})<sup>{n - 1 - hover}</sup> = {money(R * (1 + i) ** (n - 1 - hover))}</Eq>
            </Callout>
          ) : (
            <Hint>Hover over (or tap) a deposit to see how long it grows. The first deposit grows the longest; the last one earns nothing.</Hint>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="It's a geometric series!">
        <p>Write the tower from the top down, starting with the last deposit (no growth):</p>
        <Derivation
          lines={[
            { math: <>FV = <B>R</B> + R(1 + i) + R(1 + i)² + … + R(1 + i)ⁿ⁻¹</>, note: 'last deposit, …, first deposit' },
            { math: <>a = R, r = 1 + i, n terms</>, note: 'each term is the previous one times (1 + i): geometric!' },
            { math: <>FV = <Frac n={<>R[(1 + i)ⁿ − 1]</>} d="(1 + i) − 1" /></>, note: <>use <Frac n={<>a(rⁿ − 1)</>} d="r − 1" /></> },
            { math: <>FV = <Frac n={<>R[(1 + i)ⁿ − 1]</>} d="i" /></>, note: 'the future value of an annuity' },
          ]}
        />
        <p className="text-sm text-muted">
          See where the geometric series formula comes from on the <Link to="/geometric-series" className="text-accent underline">Geometric Series</Link> page.
        </p>
        <h3 className="pt-3 font-semibold">Present value: what is a stream of payments worth today?</h3>
        <p>
          Run the same idea backwards. A payment of R in k years is worth <Eq>R(1 + i)<sup>−k</sup></Eq> today (it's the amount that would grow into R).
          Add them up, and it's geometric again with <Eq>r = (1 + i)<sup>−1</sup></Eq>:
        </p>
        <Eq big>
          PV = <Frac n={<>R[1 − (1 + i)<sup>−n</sup>]</>} d="i" />
        </Eq>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'Why is an annuity a geometric series?', choices: ['Every deposit is the same', 'Each deposit has grown one more period than the next, so the values multiply by (1 + i)', 'The interest rate is constant'], answer: 1, explain: 'Neighbouring deposits differ by one period of growth: a factor of (1 + i).' },
            { q: '$200 at the end of each year for 5 years at 5%. Which is FV?', choices: [<Frac n="200(1.05⁵ − 1)" d="0.05" />, '200(1.05)⁵', <Frac n="200(1.05⁵)" d="0.05" />], answer: 0, explain: 'R = 200, i = 0.05, n = 5.' },
            { q: 'In the timeline, which deposit earns the most interest?', choices: ['The first', 'The last', 'They all earn the same'], answer: 0, explain: 'The first deposit sits in the account the longest.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
