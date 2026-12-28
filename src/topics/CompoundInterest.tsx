import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'

const money = (v: number) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function Bars({ P, rate, years, simple }: { P: number; rate: number; years: number; simple: boolean }) {
  const r = rate / 100
  const comp = (n: number) => P * (1 + r) ** n
  const simp = (n: number) => P * (1 + r * n)
  const max = comp(years)
  const H = 300
  const bw = 520 / (years + 1)
  return (
    <svg viewBox="0 0 560 360">
      {Array.from({ length: years + 1 }, (_, n) => {
        const total = comp(n)
        const hP = (P / max) * H
        const hS = ((simp(n) - P) / max) * H
        const hC = ((total - simp(n)) / max) * H
        const x = 30 + n * bw
        return (
          <g key={n}>
            <rect x={x} y={320 - hP} width={bw * 0.78} height={hP} fill="var(--color-side-a)" />
            <rect x={x} y={320 - hP - hS} width={bw * 0.78} height={hS} fill="var(--color-side-b)" />
            {!simple && <rect x={x} y={320 - hP - hS - hC} width={bw * 0.78} height={hC} fill="var(--color-side-c)" />}
            {(n % 5 === 0 || years <= 12) && (
              <text x={x + bw * 0.39} y={338} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{n}</text>
            )}
          </g>
        )
      })}
      <line x1={28} y1={320} x2={550} y2={320} stroke="var(--color-muted)" />
      <text x={290} y={356} textAnchor="middle" fontSize={12} fill="var(--color-muted)">years</text>
    </svg>
  )
}

const FREQ = [
  { id: '1', label: 'yearly', n: 1 },
  { id: '2', label: 'semi-annual', n: 2 },
  { id: '12', label: 'monthly', n: 12 },
  { id: '365', label: 'daily', n: 365 },
]

export function CompoundInterest() {
  const [P, setP] = useState(1000)
  const [rate, setRate] = useState(8)
  const [years, setYears] = useState(20)
  const [mode, setMode] = useState<'both' | 'simple'>('both')
  const [freq, setFreq] = useState('1')
  const r = rate / 100
  const n = FREQ.find((f) => f.id === freq)!.n
  const simpleTotal = P * (1 + r * years)
  const compTotal = P * (1 + r / n) ** (n * years)

  return (
    <TopicPage slug="compound-interest">
      <Step kind="hook" title="Money that makes money">
        <p>
          Put $1000 in an account that pays 8% a year. With <strong>simple</strong> interest you earn $80 every year, forever. With{' '}
          <strong>compound</strong> interest, next year you earn 8% of $1080, then 8% of even more… Interest starts earning interest. How big is the
          difference after 20 years?
        </p>
      </Step>

      <Step kind="play" title="Watch the interest pile up">
        <Stage visual={<Bars P={P} rate={rate} years={years} simple={mode === 'simple'} />}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'both', label: 'Compound' },
              { value: 'simple', label: 'Simple only' },
            ]}
          />
          <Slider label={<A>principal P</A>} value={P} min={100} max={5000} step={100} onChange={setP} display={money(P)} color="var(--color-side-a)" />
          <Slider label="interest rate" value={rate} min={1} max={15} step={0.5} onChange={setRate} display={`${rate}%`} />
          <Slider label="years" value={years} min={1} max={40} onChange={setYears} />
          <Readout>
            <Row label={<A>what you put in</A>} value={money(P)} />
            <Row label={<span className="text-side-b">simple interest earned</span>} value={money(simpleTotal - P)} />
            {mode === 'both' && <Row label={<C>extra from compounding</C>} value={money(P * (1 + r) ** years - simpleTotal)} />}
          </Readout>
          <Hint>The orange part grows in a straight line. The green part is interest earned on interest, and it curves upward.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Building the formula, one year at a time">
        <p>
          Write the yearly rate r as a decimal, so 8% is <Eq>r = 0.08</Eq>. Each year, you keep what you had and add r of it. That's the same as
          multiplying by (1 + r):
        </p>
        <Derivation
          lines={[
            { math: <>after 1 year: P + Pr = P(1 + r)</>, note: 'factor out P' },
            { math: <>after 2 years: P(1 + r) × (1 + r) = P(1 + r)²</>, note: 'the whole new balance earns interest' },
            { math: <>after 3 years: P(1 + r)² × (1 + r) = P(1 + r)³</>, note: 'multiply again' },
            { math: <>after t years: A = P(1 + r)<sup>t</sup></>, note: 'one factor of (1 + r) per year' },
          ]}
        />
        <Callout>
          Simple interest <strong>adds</strong> Pr each year (linear: <Eq>A = P(1 + rt)</Eq>). Compound interest <strong>multiplies</strong> by (1 + r) each
          year (exponential). It's the linear-vs-exponential race again.
        </Callout>
        <h3 className="pt-3 font-semibold">Compounding n times a year</h3>
        <p>Most banks add interest more often than once a year. The idea is the same, with a smaller rate and more steps:</p>
        <Derivation
          lines={[
            { math: <>rate each time = <Frac n="r" d="n" /></>, note: 'the yearly rate is shared equally between the n times' },
            { math: <>number of times = n × t = nt</>, note: 'n times a year, for t years' },
            { math: <>A = P(1 + <Frac n="r" d="n" />)<sup>nt</sup></>, note: <>one factor of (1 + <Frac n="r" d="n" />) each time interest is added</> },
          ]}
        />
        <Eq big>
          <C>A</C> = <A>P</A>(1 + <Frac n="r" d="n" />)<sup>nt</sup>
        </Eq>
        <p className="text-muted">
          <Eq>A</Eq> is the amount at the end, <Eq>P</Eq> is the principal, <Eq>r</Eq> is the yearly interest rate as a decimal, <Eq>n</Eq> is the number of times
          interest is compounded per year, and <Eq>t</Eq> is the time in years.
        </p>
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Segmented value={freq} onChange={setFreq} options={FREQ.map((f) => ({ value: f.id, label: f.label }))} />
          <Readout>
            <Row label={`${money(P)} at ${rate}% for ${years} years`} value={<C>{money(compTotal)}</C>} />
          </Readout>
        </div>
        <Callout tone="warn">
          Compounding more often helps, but less and less. Even compounding every instant has a limit, and that limit involves a famous number,{' '}
          <H>e ≈ 2.718</H>. You'll meet it in Grade 12.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: '$500 is invested at 6% compounded yearly. Which expression gives the value after 10 years?', choices: ['500(1.06)¹⁰', '500(1 + 0.6)¹⁰', '500 + 0.06(10)', '500(0.06)¹⁰'], answer: 0, explain: 'P = 500, r = 0.06, n = 1, t = 10.' },
            { q: '12% per year compounded monthly. What is the rate each month?', choices: ['12%', '1%', '0.12%', '144%'], answer: 1, explain: <><Frac n="r" d="n" /> = <Frac n="12%" d={12} /> = 1% each month.</> },
            { q: '$1000 at 10% simple interest for 3 years earns…', choices: ['$300', '$331', '$1300', '$1331'], answer: 0, explain: 'Simple: $100 each year for 3 years. (Compound would earn $331.)' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
