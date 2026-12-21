import { useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, H, Handle, Readout, Row, Step, Stage } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num } from '../lib/math'

/* Colours: points left of the mean side-a (sky), right of the mean side-b (amber), the mean and the average square
   side-c (green, the result), the squared deviations hi (pink). */

const MAX = 12, U = 28, X0 = 26, BASE = 352
const X = (v: number) => X0 + v * U

const PRESETS: Record<string, number[]> = {
  'Close together': [5, 5, 6, 6, 7, 7],
  'Spread out': [1, 2, 6, 6, 10, 11],
  'One outlier': [4, 5, 5, 6, 6, 12],
}

function Picture({ xs, setXs, squares }: { xs: number[]; setXs: (v: number[]) => void; squares: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const active = useRef(0)
  const drag = useSvgDrag(svgRef, (p) => {
    const v = clamp(Math.round((p.x - X0) / U), 0, MAX)
    if (v !== xs[active.current]) setXs(xs.map((x, i) => (i === active.current ? v : x)))
  })
  const n = xs.length
  const mu = xs.reduce((a, b) => a + b, 0) / n
  const variance = xs.reduce((s, x) => s + (x - mu) ** 2, 0) / n
  const sd = Math.sqrt(variance)
  // dots with the same value stack up
  const seen: Record<number, number> = {}
  const ys = xs.map((x) => { seen[x] = (seen[x] ?? 0) + 1; return BASE - (seen[x] - 1) * 18 })
  return (
    <svg ref={svgRef} viewBox="0 0 390 400">
      {Array.from({ length: MAX + 1 }, (_, v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={BASE + 6} y2={20} stroke="var(--color-line)" strokeWidth={0.7} />
          <text x={X(v)} y={BASE + 24} textAnchor="middle" fontSize={12} fill="var(--color-muted)">{v}</text>
        </g>
      ))}
      <line x1={X(0)} x2={X(MAX)} y1={BASE + 6} y2={BASE + 6} stroke="var(--color-muted)" strokeWidth={1.5} />
      {squares && xs.map((x, i) => {
        const d = Math.abs(x - mu) * U
        return d > 0 && <rect key={`s${i}`} x={Math.min(X(x), X(mu))} y={BASE + 6 - d} width={d} height={d} fill="var(--color-hi)" fillOpacity={0.09} stroke="var(--color-hi)" strokeOpacity={0.6} strokeWidth={1} />
      })}
      {squares && sd > 0 && (
        <g>
          <rect x={X(mu) - (sd * U) / 2} y={BASE + 6 - sd * U} width={sd * U} height={sd * U} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} strokeDasharray="6 3" />
          <text x={X(mu)} y={BASE + 6 - sd * U - 6} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-c)" stroke="var(--color-panel-2)" strokeWidth={4} paintOrder="stroke">average square: side σ = {num(sd, 2)}</text>
        </g>
      )}
      <line x1={X(mu)} x2={X(mu)} y1={BASE + 6} y2={squares ? Math.max(24, BASE - 6 - Math.max(...xs.map((x) => Math.abs(x - mu))) * U) : BASE - 80} stroke="var(--color-side-c)" strokeWidth={2.5} />
      <text x={X(mu)} y={BASE + 40} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-side-c)">μ = {num(mu, 2)}</text>
      {xs.map((x, i) => (
        <Handle key={i} x={X(x)} y={ys[i]} size={7} color={x < mu ? 'var(--color-side-a)' : x > mu ? 'var(--color-side-b)' : 'var(--color-side-c)'}
          onPointerDown={(e) => { active.current = i; drag(e) }} />
      ))}
    </svg>
  )
}

export function StandardDeviation() {
  const [xs, setXs] = useState(PRESETS['Spread out'])
  const [squares, setSquares] = useState(true)
  const n = xs.length
  const mu = xs.reduce((a, b) => a + b, 0) / n
  const devSum = xs.reduce((s, x) => s + (x - mu), 0)
  const ss = xs.reduce((s, x) => s + (x - mu) ** 2, 0)
  const variance = ss / n

  return (
    <TopicPage slug="standard-deviation">
      <Step kind="hook" title="Same average, different story">
        <p>
          Two classes both average 70% on a test. In one, everyone got between 65 and 75. In the other, half the class failed and half got over 90.
          The average hides the difference. We need a number for <H>how spread out</H> the marks are.
        </p>
      </Step>

      <Step kind="play" title="Drag the points, watch the squares">
        <Stage visual={<Picture xs={xs} setXs={setXs} squares={squares} />}>
          <div className="flex flex-wrap gap-2">
            {Object.keys(PRESETS).map((k) => (
              <Button key={k} variant="secondary" onClick={() => setXs(PRESETS[k])}>{k}</Button>
            ))}
          </div>
          <Button variant="secondary" onClick={() => setSquares(!squares)}>{squares ? 'Hide' : 'Show'} the squares</Button>
          <Readout>
            <Row label={<C>mean μ</C>} value={<C>{num(mu, 2)}</C>} />
            <Row label="sum of the distances x − μ" value={num(Math.abs(devSum) < 1e-9 ? 0 : devSum, 2)} />
            <Row label={<H>sum of the squares</H>} value={<H>{num(ss, 2)}</H>} />
            <Row label="variance σ² (average square)" value={num(variance, 2)} />
            <Row label={<C>standard deviation σ</C>} value={<C>{num(Math.sqrt(variance), 2)}</C>} />
          </Readout>
          <p className="text-base text-muted">
            Drag any point. The sum of the distances from the mean is <strong>always 0</strong>. Pull one point far away and watch its square grow.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why square, then square root?">
        <Derivation
          lines={[
            { math: <><C>μ</C> = <Frac n="Σx" d="n" /></>, note: 'the mean: the balance point of the dots' },
            { math: <>Σ(x − <C>μ</C>) = Σx − n<C>μ</C> = Σx − Σx = 0</>, note: <>the <A>left</A> distances cancel the <B>right</B> ones every time, so the average distance is always 0: useless</> },
            { math: <><H>(x − μ)²</H> ≥ 0</>, note: 'squaring makes every distance count, and far-away points count much more: each one is a pink square' },
            { math: <>σ² = <Frac n={<H>Σ(x − μ)²</H>} d="n" /></>, note: 'the variance is the average area of the pink squares' },
            { math: <><C>σ</C> = √<span className="inline-flex items-center">(<Frac n="Σ(x − μ)²" d="n" />)</span></>, note: 'the side of that average square: back in the same units as the data (marks, cm, $)' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Callout>Population (all of the data): divide by <strong>n</strong>, write σ.</Callout>
          <Callout>Sample (part of a population): divide by <strong>n − 1</strong>, write s. A sample’s points sit a little closer to their own mean, so n − 1 corrects for that.</Callout>
        </div>
        <p>Small σ: the data huddle near the mean. Large σ: they are spread out. One outlier can make σ jump, because its square is huge.</p>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'Data: 2, 4, 6, 8. What is the population variance?', choices: ['5', '20', '√5', '4'], answer: 0, explain: <>μ = 5; squares 9, 1, 1, 9 sum to 20; <Frac n="20" d="4" /> = 5.</>, hint: 'Find the mean, then average the squared distances.' },
            { q: 'Same data: what is σ?', choices: ['√5 ≈ 2.24', '5', '2.5', '20'], answer: 0, explain: 'σ is the square root of the variance.' },
            { q: 'Why not just average the distances x − μ?', choices: ['They always add to 0', 'They are too big', 'They have no units', 'They are always negative'], answer: 0, explain: 'The distances on the left of the mean cancel the ones on the right.' },
            { q: 'Every mark in a class goes up by 5. What happens to σ?', choices: ['It stays the same', 'It goes up by 5', 'It doubles', 'It goes up by 25'], answer: 0, explain: 'The mean goes up by 5 too, so every distance from the mean stays the same.', hint: 'Drag all the points one step right.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
