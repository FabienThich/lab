import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { useTween } from '../lib/hooks'
import { clamp } from '../lib/math'

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']
const pow = (i: number) => (i === 0 ? '' : i === 1 ? 'r' : `r${SUP[i]}`)

/* ---------------- Multiply, shift, subtract ---------------- */
function ShiftCancel({ a, r, n, p }: { a: number; r: number; n: number; p: number }) {
  const cw = Math.min(74, 520 / (n + 1))
  const x0 = 20
  const showR = clamp(p, 0, 1) // rS slides in
  const cancel = clamp(p - 1, 0, 1) // matching columns fade
  const box = (col: number, y: number, value: number, label: string, color: string, fade: number, key: string, dx = 0) => (
    <g key={key} opacity={1 - 0.85 * fade} transform={`translate(${dx},0)`}>
      <rect x={x0 + col * cw} y={y} width={cw - 6} height={54} rx={8} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2} />
      <text x={x0 + col * cw + (cw - 6) / 2} y={y + 25} textAnchor="middle" fontSize={cw > 60 ? 17 : 13} fontWeight={700} fill="var(--color-ink)">{value}</text>
      <text x={x0 + col * cw + (cw - 6) / 2} y={y + 44} textAnchor="middle" fontSize={12} fill={color} className="math">a{label}</text>
      {fade > 0.5 && <line x1={x0 + col * cw + 4} y1={y + 50} x2={x0 + col * cw + cw - 10} y2={y + 4} stroke="var(--color-bad)" strokeWidth={2.5} />}
    </g>
  )
  return (
    <svg viewBox="0 0 560 230">
      <text x={4} y={20} fontSize={14} fontWeight={700} fill="var(--color-side-a)">Sₙ</text>
      {Array.from({ length: n }, (_, i) => box(i, 28, a * r ** i, pow(i), 'var(--color-side-a)', i === 0 ? 0 : cancel, `s${i}`))}
      <g opacity={showR}>
        <text x={4} y={118} fontSize={14} fontWeight={700} fill="var(--color-side-b)">rSₙ</text>
        {Array.from({ length: n }, (_, i) =>
          box(i + 1, 126, a * r ** (i + 1), pow(i + 1), 'var(--color-side-b)', i === n - 1 ? 0 : cancel, `r${i}`, -cw * (1 - showR)),
        )}
      </g>
      {cancel > 0.9 && (
        <text x={280} y={214} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-side-c)">
          rSₙ − Sₙ = {a * r ** n} − {a} = {a * r ** n - a}
        </text>
      )}
    </svg>
  )
}

/* ---------------- Infinite series in a square ---------------- */
function SquarePieces({ ratio, k }: { ratio: '1/2' | '1/4'; k: number }) {
  const S = 300
  const rects: { x: number; y: number; w: number; h: number; color: string }[] = []
  const ghosts: typeof rects = []
  if (ratio === '1/2') {
    let x = 0, y = 0, w = S, h = S
    const colors = ['var(--color-side-a)', 'var(--color-side-b)', 'var(--color-side-c)', 'var(--color-hi)']
    for (let i = 0; i < k; i++) {
      if (i % 2 === 0) {
        rects.push({ x, y, w: w / 2, h, color: colors[i % 4] })
        x += w / 2
        w /= 2
      } else {
        rects.push({ x, y, w, h: h / 2, color: colors[i % 4] })
        y += h / 2
        h /= 2
      }
    }
  } else {
    let x = 0, y = 0, w = S
    for (let i = 0; i < k; i++) {
      const hw = w / 2
      rects.push({ x, y, w: hw, h: hw, color: 'var(--color-side-a)' })
      ghosts.push({ x: x + hw, y, w: hw, h: hw, color: 'var(--color-side-b)' })
      ghosts.push({ x, y: y + hw, w: hw, h: hw, color: 'var(--color-side-c)' })
      x += hw
      y += hw
      w = hw
    }
  }
  return (
    <svg viewBox="0 0 340 340">
      <g transform="translate(20,20)">
        <rect width={S} height={S} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
        {ghosts.map((r, i) => (
          <rect key={`g${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.color} fillOpacity={0.35} stroke="var(--color-panel-2)" />
        ))}
        {rects.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.color} fillOpacity={0.9} stroke="var(--color-panel-2)" />
        ))}
      </g>
    </svg>
  )
}

export function GeometricSeries() {
  const [a, setA] = useState(3)
  const [r, setR] = useState(2)
  const [n, setN] = useState(5)
  const [phase, setPhase] = useState(0)
  const p = useTween(phase, 1200)
  const [ratio, setRatio] = useState<'1/2' | '1/4'>('1/2')
  const [k, setK] = useState(4)
  const sum = Array.from({ length: n }, (_, i) => a * r ** i).reduce((x, y) => x + y, 0)
  const reset = (f: (v: number) => void) => (v: number) => {
    f(v)
    setPhase(0)
  }
  const captions = [
    <>Here is the sum <A>Sₙ</A>: start at a = {a} and multiply by r = {r} each time.</>,
    <>Now multiply <strong>everything</strong> by r. Each term becomes the <em>next</em> term, so <B>rSₙ</B> is the same row shifted one place right.</>,
    <>Subtract: every column that lines up cancels! Only <B>arⁿ</B> and <A>a</A> survive.</>,
  ]
  // partial sum of the infinite series, as a fraction
  const q = ratio === '1/2' ? 2 : 4
  const den = q ** k
  const top = ratio === '1/2' ? den - 1 : (den - 1) / 3

  return (
    <TopicPage slug="geometric-series">
      <Step kind="hook" title="Rice on a chessboard">
        <p>
          A king offers a reward. The inventor of chess asks for 1 grain of rice on the first square, 2 on the next, 4, then 8, doubling across all
          64 squares. Adding 64 numbers by hand would take forever. But a geometric series has a trick where <strong>almost every term cancels</strong>.
        </p>
      </Step>

      <Step kind="play" title="Multiply, shift, subtract">
        <Stage visual={<ShiftCancel a={a} r={r} n={n} p={p} />}>
          <Slider label={<A>a: first term</A>} value={a} min={1} max={5} onChange={reset(setA)} color="var(--color-side-a)" />
          <Slider label="r: common ratio" value={r} min={2} max={4} onChange={reset(setR)} />
          <Slider label="n: number of terms" value={n} min={3} max={7} onChange={reset(setN)} />
          <div className="rounded-xl bg-page/70 p-3">
            <div className="mb-1 text-xs font-bold tracking-wider text-muted uppercase">Step {phase + 1} of 3</div>
            <p>{captions[phase]}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPhase(Math.max(0, phase - 1))} disabled={phase === 0}>← Back</Button>
            {phase < 2 ? <Button onClick={() => setPhase(phase + 1)}>Next step →</Button> : <Button onClick={() => setPhase(0)}>↺ Again</Button>}
          </div>
          <Readout>
            <Row label="sum, added the long way" value={sum} />
            <Row label={<C>formula</C>} value={<><Frac n={<>{a}({r}{SUP[n]} − 1)</>} d={<>{r} − 1</>} /> = {sum}</>} />
          </Readout>
        </Stage>
      </Step>

      <Step kind="play" title="Adding forever, and still finishing">
        <Stage visual={<SquarePieces ratio={ratio} k={k} />}>
          <Segmented
            value={ratio}
            onChange={setRatio}
            options={[
              { value: '1/2', label: <>r = <Frac n={1} d={2} /></> },
              { value: '1/4', label: <>r = <Frac n={1} d={4} /></> },
            ]}
          />
          <Slider label="pieces" value={k} min={1} max={12} onChange={setK} />
          <div className="rounded-xl bg-page/70 p-3 text-center">
            {ratio === '1/2' ? (
              <Eq>
                <Frac n={1} d={2} /> + <Frac n={1} d={4} /> + <Frac n={1} d={8} /> + … = <Frac n={top} d={den} />
              </Eq>
            ) : (
              <Eq>
                <Frac n={1} d={4} /> + <Frac n={1} d={16} /> + <Frac n={1} d={64} /> + … = <Frac n={top} d={den} />
              </Eq>
            )}
          </div>
          <Readout>
            <Row label="sum so far" value={(top / den).toFixed(6)} />
            <Row label={<C>where it's heading</C>} value={ratio === '1/2' ? '1' : <Frac n={1} d={3} />} />
          </Readout>
          <Hint>
            {ratio === '1/2'
              ? 'Each piece is half of what is left. The pieces never overflow the square, and the gap shrinks to nothing.'
              : 'Each step splits the leftover corner into 4: one blue, one orange, one green. The three colours always match, so blue is heading for one third.'}
          </Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="The formulas">
        <Derivation
          lines={[
            { math: <><A>Sₙ</A> = a + ar + ar² + … + arⁿ⁻¹</>, note: 'the sum' },
            { math: <><B>rSₙ</B> = ar + ar² + … + arⁿ⁻¹ + arⁿ</>, note: 'multiply every term by r' },
            { math: <><B>rSₙ</B> − <A>Sₙ</A> = arⁿ − a</>, note: 'subtract: everything in the middle cancels' },
            { math: <>Sₙ(r − 1) = a(rⁿ − 1)</>, note: 'factor both sides' },
            { math: <>Sₙ = <Frac n={<>a(rⁿ − 1)</>} d="r − 1" /></>, note: 'divide by r − 1 (r ≠ 1)' },
          ]}
        />
        <h3 className="pt-3 font-semibold">When the series goes on forever</h3>
        <p>
          If r is between −1 and 1, then rⁿ gets closer and closer to 0 as n grows (half of a half of a half…). Put 0 in for rⁿ:
        </p>
        <Eq big>
          S<sub>∞</sub> = <Frac n="a(0 − 1)" d="r − 1" /> = <Frac n="a" d="1 − r" />
        </Eq>
        <Callout>
          Check with the squares: <Eq>a = <Frac n={1} d={2} />, r = <Frac n={1} d={2} /></Eq> gives <Frac n={<Frac n={1} d={2} />} d={<Frac n={1} d={2} />} /> = <C>1</C>, the whole square. And{' '}
          <Eq>a = <Frac n={1} d={4} />, r = <Frac n={1} d={4} /></Eq> gives <Frac n={<Frac n={1} d={4} />} d={<Frac n={3} d={4} />} /> = <C><Frac n={1} d={3} /></C>, the blue third.
        </Callout>
        <p>
          The chessboard: <Eq>S₆₄ = <Frac n="1(2⁶⁴ − 1)" d="2 − 1" /> = 2⁶⁴ − 1 ≈ <H>18 quintillion</H></Eq> grains. That's more rice than the whole world grows in a thousand years.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'Find the sum 2 + 6 + 18 + 54 + 162.', choices: ['242', '240', '486', '364'], answer: 0, explain: <>a = 2, r = 3, n = 5: <Frac n="2(3⁵ − 1)" d="3 − 1" /> = 242.</> },
            { q: <>Find <Eq>8 + 4 + 2 + 1 + …</Eq> (forever).</>, choices: ['15', '16', '∞', '24'], answer: 1, explain: <>a = 8, r = <Frac n={1} d={2} />: <Frac n={8} d={<>1 − <Frac n={1} d={2} /></>} /> = 16.</> },
            { q: 'Why does the infinite formula need −1 < r < 1?', choices: ['So rⁿ shrinks to 0', 'So the terms are positive', 'To avoid dividing by zero only'], answer: 0, explain: 'If |r| ≥ 1, the terms do not shrink, and the sum grows without limit.' },
            { q: 'In the "multiply and shift" trick, which two terms survive the subtraction?', choices: ['a and ar', 'arⁿ and a', 'arⁿ⁻¹ and arⁿ'], answer: 1, explain: 'The last term of rSₙ and the first term of Sₙ have no partner to cancel.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
