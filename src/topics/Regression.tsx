import { useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, H, Handle, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num } from '../lib/math'

/* Colours: the mean point, the line of best fit and r are side-c (green, the result). In correlation mode a point's
   rectangle is side-a (sky) when (x − x̄)(y − ȳ) is positive and side-b (amber) when it is negative. Residuals and
   their squares, and "your line", are hi (pink). */

type Mode = 'r' | 'fit'
type P = { x: number; y: number }
const N = 10, U = 30, L = 34, T = 14
const X = (v: number) => L + v * U
const Y = (v: number) => T + (N - v) * U

const PRESETS: Record<string, P[]> = {
  'Study time vs mark': [{ x: 1, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 5 }, { x: 5, y: 4 }, { x: 6, y: 6 }, { x: 7, y: 7 }, { x: 8, y: 7 }],
  'Screen time vs sleep': [{ x: 1, y: 9 }, { x: 2, y: 8 }, { x: 3, y: 8 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 6, y: 5 }, { x: 8, y: 3 }, { x: 9, y: 3 }],
  'Shoe size vs mark': [{ x: 1, y: 6 }, { x: 2, y: 2 }, { x: 3, y: 8 }, { x: 4, y: 4 }, { x: 6, y: 7 }, { x: 7, y: 3 }, { x: 8, y: 6 }, { x: 9, y: 4 }],
}

function stats(ps: P[]) {
  const n = ps.length
  const mx = ps.reduce((s, p) => s + p.x, 0) / n, my = ps.reduce((s, p) => s + p.y, 0) / n
  let sxy = 0, sxx = 0, syy = 0
  for (const p of ps) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2 }
  const m = sxx ? sxy / sxx : 0
  const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0
  const sse = (k: number) => ps.reduce((s, p) => s + (p.y - my - k * (p.x - mx)) ** 2, 0)
  return { mx, my, sxy, sxx, syy, m, b: my - m * mx, r, sse }
}

function Scatter({ ps, setPs, mode, k }: { ps: P[]; setPs: (p: P[]) => void; mode: Mode; k: number }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const active = useRef(0)
  const drag = useSvgDrag(svgRef, (p) => {
    const v = { x: clamp(Math.round((p.x - L) / U), 0, N), y: clamp(Math.round(N - (p.y - T) / U), 0, N) }
    const cur = ps[active.current]
    if (v.x !== cur.x || v.y !== cur.y) setPs(ps.map((q, i) => (i === active.current ? v : q)))
  })
  const s = stats(ps)
  const line = (slope: number) => ({ x1: X(0), y1: Y(s.my - slope * s.mx), x2: X(N), y2: Y(s.my + slope * (N - s.mx)) })
  return (
    <svg ref={svgRef} viewBox="0 0 360 360">
      <defs><clipPath id="reg-clip"><rect x={X(0)} y={Y(N)} width={N * U} height={N * U} /></clipPath></defs>
      {Array.from({ length: N + 1 }, (_, v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={Y(0)} y2={Y(N)} stroke="var(--color-line)" strokeWidth={0.7} />
          <line x1={X(0)} x2={X(N)} y1={Y(v)} y2={Y(v)} stroke="var(--color-line)" strokeWidth={0.7} />
          {v > 0 && v % 2 === 0 && <text x={X(v)} y={Y(0) + 16} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{v}</text>}
          {v > 0 && v % 2 === 0 && <text x={X(0) - 6} y={Y(v) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">{v}</text>}
        </g>
      ))}
      <line x1={X(0)} x2={X(N)} y1={Y(0)} y2={Y(0)} stroke="var(--color-muted)" strokeWidth={1.5} />
      <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(N)} stroke="var(--color-muted)" strokeWidth={1.5} />
      <text x={X(N)} y={Y(0) + 32} textAnchor="end" fontSize={12} fill="var(--color-muted)">x</text>
      <text x={X(0) + 6} y={Y(N) + 14} fontSize={12} fill="var(--color-muted)">y</text>
      <g clipPath="url(#reg-clip)">
        {mode === 'r' && (
          <>
            {ps.map((p, i) => {
              const pos = (p.x - s.mx) * (p.y - s.my) > 0
              const zero = (p.x - s.mx) * (p.y - s.my) === 0
              return !zero && <rect key={i} x={Math.min(X(p.x), X(s.mx))} y={Math.min(Y(p.y), Y(s.my))} width={Math.abs(p.x - s.mx) * U} height={Math.abs(p.y - s.my) * U}
                fill={pos ? 'var(--color-side-a)' : 'var(--color-side-b)'} fillOpacity={0.14} stroke={pos ? 'var(--color-side-a)' : 'var(--color-side-b)'} strokeOpacity={0.7} />
            })}
            <line x1={X(s.mx)} x2={X(s.mx)} y1={Y(0)} y2={Y(N)} stroke="var(--color-side-c)" strokeDasharray="5 4" />
            <line x1={X(0)} x2={X(N)} y1={Y(s.my)} y2={Y(s.my)} stroke="var(--color-side-c)" strokeDasharray="5 4" />
          </>
        )}
        {mode === 'fit' && (
          <>
            {ps.map((p, i) => {
              const e = p.y - (s.my + k * (p.x - s.mx))
              const d = Math.abs(e) * U
              return d > 0.5 && <rect key={`q${i}`} x={X(p.x)} y={Math.min(Y(p.y), Y(p.y - e))} width={d} height={d} fill="var(--color-hi)" fillOpacity={0.1} stroke="var(--color-hi)" strokeOpacity={0.5} />
            })}
            {ps.map((p, i) => <line key={`e${i}`} x1={X(p.x)} x2={X(p.x)} y1={Y(p.y)} y2={Y(s.my + k * (p.x - s.mx))} stroke="var(--color-hi)" strokeWidth={2} />)}
            <line {...line(s.m)} stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="6 4" opacity={0.8} />
            <line {...line(k)} stroke="var(--color-hi)" strokeWidth={2.5} />
          </>
        )}
      </g>
      <circle cx={X(s.mx)} cy={Y(s.my)} r={6} fill="var(--color-side-c)" stroke="var(--color-page)" strokeWidth={1.5} />
      {ps.map((p, i) => (
        <Handle key={i} x={X(p.x)} y={Y(p.y)} size={6} color="var(--color-ink)" onPointerDown={(e) => { active.current = i; drag(e) }} />
      ))}
    </svg>
  )
}

/** the total of the squares as the line turns: a parabola in the slope, lowest at the line of best fit */
function SsePlot({ ps, k }: { ps: P[]; k: number }) {
  const s = stats(ps)
  const lo = -2, hi = 2, W = 300, H = 120
  const top = Math.max(s.sse(lo), s.sse(hi), 1)
  const px = (m: number) => 30 + ((m - lo) / (hi - lo)) * (W - 40)
  const py = (v: number) => 10 + (1 - Math.min(v, top) / top) * (H - 30)
  const pts = Array.from({ length: 81 }, (_, i) => lo + (i * (hi - lo)) / 80).map((m) => `${px(m)},${py(s.sse(m))}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="border-t border-line">
      <line x1={px(lo)} x2={px(hi)} y1={py(0)} y2={py(0)} stroke="var(--color-muted)" />
      {[-2, -1, 0, 1, 2].map((m) => <text key={m} x={px(m)} y={py(0) + 13} textAnchor="middle" fontSize={10} fill="var(--color-muted)">{m < 0 ? `−${-m}` : m}</text>)}
      <text x={px(hi)} y={py(0) - 4} textAnchor="end" fontSize={10} fill="var(--color-muted)">slope</text>
      <text x={W - 8} y={18} textAnchor="end" fontSize={10} fill="var(--color-hi)">total of the squares</text>
      <polyline points={pts} fill="none" stroke="var(--color-hi)" strokeWidth={2} />
      <circle cx={px(s.m)} cy={py(s.sse(s.m))} r={4.5} fill="var(--color-side-c)" />
      <circle cx={px(k)} cy={py(s.sse(k))} r={5} fill="var(--color-hi)" stroke="var(--color-page)" strokeWidth={1.5} />
    </svg>
  )
}

export function Regression() {
  const [ps, setPs] = useState(PRESETS['Study time vs mark'])
  const [mode, setMode] = useState<Mode>('r')
  const [k, setK] = useState(0)
  const s = stats(ps)
  const pos = ps.filter((p) => (p.x - s.mx) * (p.y - s.my) > 0).length
  const neg = ps.filter((p) => (p.x - s.mx) * (p.y - s.my) < 0).length
  const word = Math.abs(s.r) >= 0.9 ? 'strong' : Math.abs(s.r) >= 0.5 ? 'moderate' : Math.abs(s.r) >= 0.2 ? 'weak' : 'little or no'
  const sign = Math.abs(s.r) < 0.2 ? '' : s.r > 0 ? ' positive' : ' negative'

  return (
    <TopicPage slug="correlation-regression">
      <Step kind="hook" title="Does more studying mean better marks?">
        <p>
          Plot each student as a dot: hours studied across, mark up. If the dots climb, the two go together. But how strongly? And which line through
          the dots is the <C>best</C> one, the one you would use to predict a mark? You can see both answers in the picture.
        </p>
      </Step>

      <Step kind="play" title="Drag the dots">
        <Stage visual={<div><Scatter ps={ps} setPs={setPs} mode={mode} k={k} />{mode === 'fit' && <SsePlot ps={ps} k={k} />}</div>}>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'r', label: 'Correlation r' }, { value: 'fit', label: 'Line of best fit' }]} />
          <div className="flex flex-wrap gap-2">
            {Object.keys(PRESETS).map((name) => <Button key={name} variant="secondary" onClick={() => setPs(PRESETS[name])}>{name}</Button>)}
          </div>
          {mode === 'r' ? (
            <>
              <Readout>
                <Row label={<C>mean point (x̄, ȳ)</C>} value={<C>({num(s.mx, 2)}, {num(s.my, 2)})</C>} />
                <Row label={<A>positive rectangles</A>} value={<A>{pos}</A>} />
                <Row label={<B>negative rectangles</B>} value={<B>{neg}</B>} />
                <Row label={<C>correlation r</C>} value={<C>{num(s.r, 2)}</C>} />
              </Readout>
              <p className="text-base text-muted">
                {word[0].toUpperCase() + word.slice(1)}{sign} correlation. Each dot makes a rectangle with the green mean point. Up-and-right or
                down-and-left gives a <A>sky</A> rectangle; the other two corners give <B>amber</B>.
              </p>
            </>
          ) : (
            <>
              <Slider label={<H>your line’s slope</H>} value={k} min={-2} max={2} step={0.05} onChange={setK} display={num(k, 2)} color="var(--color-hi)" />
              <Button variant="secondary" onClick={() => setK(Math.round(s.m * 100) / 100)}>Snap to the best line</Button>
              <Readout>
                <Row label={<H>your total of the squares</H>} value={<H>{num(s.sse(k), 2)}</H>} />
                <Row label={<C>best possible</C>} value={<C>{num(s.sse(s.m), 2)}</C>} />
                <Row label={<C>line of best fit</C>} value={<C>y = {num(s.m, 2)}x {s.b < 0 ? '−' : '+'} {num(Math.abs(s.b), 2)}</C>} />
              </Readout>
              <p className="text-base text-muted">
                Your <H>pink line</H> pivots on the green mean point. The pink bars are the residuals (actual − predicted). Turn the line until
                the pink squares are as small as they can get: you land on the bottom of the parabola.
              </p>
            </>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Where r and the best line come from">
        <Derivation
          lines={[
            { math: <>(x − x̄)(y − ȳ)</>, note: <>a dot’s rectangle with the mean point: <A>positive</A> if it is up-right or down-left, <B>negative</B> otherwise</> },
            { math: <>S<sub>xy</sub> = Σ(x − x̄)(y − ȳ)</>, note: 'add the rectangles: mostly sky means the dots climb, mostly amber means they fall, a mix cancels out' },
            { math: <><C>r</C> = <Frac n={<>S<sub>xy</sub></>} d={<>√(S<sub>xx</sub>S<sub>yy</sub>)</>} /></>, note: <>divide by the spreads (S<sub>xx</sub> = Σ(x − x̄)², S<sub>yy</sub> = Σ(y − ȳ)²) so units cancel and −1 ≤ r ≤ 1</> },
            { math: <>residual = y − (ȳ + m(x − x̄))</>, note: 'a line through the mean point with slope m: the pink bars' },
            { math: <><H>Σ(residual)²</H> = S<sub>yy</sub> − 2mS<sub>xy</sub> + m²S<sub>xx</sub></>, note: 'expand each square and add: a quadratic in m, opening up' },
            { math: <><C>m</C> = <Frac n={<>−(−2S<sub>xy</sub>)</>} d={<>2S<sub>xx</sub></>} /> = <Frac n={<>S<sub>xy</sub></>} d={<>S<sub>xx</sub></>} /></>, note: <>the vertex of the parabola, x = <Frac n="−b" d="2a" />: the slope with the smallest squares</> },
            { math: <><C>b</C> = ȳ − <C>m</C>x̄</>, note: 'the same vertex trick on the intercept shows the best line always passes through the mean point' },
          ]}
        />
        <Callout>
          <strong>Correlation is not causation.</strong> Ice-cream sales and drownings rise together, but both are caused by hot weather (a hidden
          variable). A strong r only says the dots line up.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'Most dots sit up-right and down-left of the mean point. What sign is r?', choices: ['positive', 'negative', 'zero', 'it can’t be told'], answer: 0, explain: 'Those rectangles are all positive, so S_xy and r are positive.', hint: 'Look at the sky rectangles.' },
            { q: 'Which r shows the strongest relationship?', choices: ['−0.92', '0.75', '0.10', '0'], answer: 0, explain: 'Strength is how close |r| is to 1; the sign only gives the direction.' },
            { q: 'Why does the line of best fit minimize the SQUARED residuals?', choices: ['The residuals alone always add to 0 for a line through the mean point', 'Squares are easier to draw', 'Residuals are always positive', 'It makes the slope 1'], answer: 0, explain: 'Like deviations from a mean, the plus and minus residuals cancel, so squaring is needed to measure the misses.' },
            { q: 'The line of best fit always passes through…', choices: ['the mean point (x̄, ȳ)', 'the origin', 'the first data point', 'the highest data point'], answer: 0, explain: 'b = ȳ − mx̄ puts (x̄, ȳ) on the line.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
