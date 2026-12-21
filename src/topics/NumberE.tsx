import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Frac, H, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the base b is side-a (sky), the step size h side-b (amber), e (the answer) side-c (green), the tangent hi
   (pink). */

type Mode = 'slope' | 'interest'
const NS = [1, 2, 4, 12, 52, 365, 8760, 525600]
const NAMES = ['once a year', 'twice a year', 'quarterly', 'monthly', 'weekly', 'daily', 'hourly', 'every minute']
const slope0 = (b: number) => Math.log(b)

function SlopeGraph({ b }: { b: number }) {
  const k = slope0(b)
  return (
    <ZoomPlane xMin={-3} xMax={3} yMin={-1} yMax={7} box={28}>
      {({ pt, X, Y, path }) => (
        <>
          <path d={path((x) => Math.E ** x)} fill="none" stroke="var(--color-side-c)" strokeWidth={1.8} strokeDasharray="6 4" opacity={0.7} />
          <path d={path((x) => b ** x)} fill="none" stroke="var(--color-side-a)" strokeWidth={3} />
          <path d={path((x) => 1 + k * x)} fill="none" stroke="var(--color-hi)" strokeWidth={2.5} />
          <path d={path((x) => b ** x * k)} fill="none" stroke="var(--color-hi)" strokeWidth={1.5} strokeDasharray="2 4" />
          <circle cx={X(0)} cy={Y(1)} r={pt} fill="var(--color-hi)" />
        </>
      )}
    </ZoomPlane>
  )
}

function InterestChart({ i }: { i: number }) {
  const W = 420, H = 300, L = 40, B = 260, top = 30
  const y = (v: number) => B - ((v - 1.8) / (2.9 - 1.8)) * (B - top)
  const bw = (W - L - 20) / NS.length
  return (
    <svg viewBox={`0 0 ${W} ${H}`}>
      {[2, 2.2, 2.4, 2.6, 2.8].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - 10} y1={y(v)} y2={y(v)} stroke="var(--color-line)" />
          <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">${v.toFixed(2)}</text>
        </g>
      ))}
      <line x1={L} x2={W - 10} y1={y(Math.E)} y2={y(Math.E)} stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="6 4" />
      <text x={W - 12} y={y(Math.E) - 6} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--color-side-c)">e ≈ $2.72</text>
      {NS.slice(0, i + 1).map((n, j) => {
        const v = (1 + 1 / n) ** n
        return (
          <g key={n}>
            <rect x={L + j * bw + 4} y={y(v)} width={bw - 8} height={B - y(v)} rx={2} fill={j === i ? 'var(--color-side-a)' : 'var(--color-side-a)'} opacity={j === i ? 0.9 : 0.4} />
            <text x={L + j * bw + bw / 2} y={B + 16} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{n >= 1000 ? `${n / 1000}k` : n}</text>
          </g>
        )
      })}
      <text x={L} y={H - 4} fontSize={11} fill="var(--color-muted)">times compounded per year (n)</text>
    </svg>
  )
}

export function NumberE() {
  const [mode, setMode] = useState<Mode>('slope')
  const [b, setB] = useState(2)
  const [i, setI] = useState(3)
  const n = NS[i], v = (1 + 1 / n) ** n
  const k = slope0(b)

  return (
    <TopicPage slug="number-e">
      <Step kind="hook" title="The most natural number">
        <p>
          A bank pays 100% interest a year on $1. Paid once, you get $2. Paid twice (50% each half), you get $2.25. Pay it every second and you
          still don’t get rich: the total gets stuck near $2.72. That same number, <C>e ≈ 2.718</C>, is the only base whose exponential graph is its own
          slope. Two very different questions, one answer.
        </p>
      </Step>

      <Step kind="play" title="Find the base that is its own slope">
        <Stage visual={mode === 'slope' ? <SlopeGraph b={b} /> : <InterestChart i={i} />}>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'slope', label: 'Slope at x = 0' }, { value: 'interest', label: 'Compound more often' }]} />
          {mode === 'slope' ? (
            <>
              <Slider label={<A>base b</A>} value={b} min={1.5} max={4} step={0.01} onChange={setB} display={num(b, 2)} color="var(--color-side-a)" />
              <Readout>
                <Row label={<H>slope of the tangent at x = 0</H>} value={<H>{num(k, 3)}</H>} />
                <Row label="so the slope of bˣ is" value={<span className="math">{num(k, 3)} × {num(b, 2)}ˣ</span>} />
              </Readout>
              <p className="text-base text-muted">
                Slide b until the pink tangent at (0, 1) has slope exactly 1. Then the dotted slope curve lands on top of the graph itself, and b sits on
                the green dashed curve: that base is <C>e</C>.
              </p>
            </>
          ) : (
            <>
              <Slider label={<B>compound {NAMES[i]}</B>} value={i} min={0} max={NS.length - 1} step={1} onChange={setI} display={`n = ${n.toLocaleString('en-CA')}`} color="var(--color-side-b)" />
              <Readout>
                <Row label="each payment" value={<span className="math"><Frac n="100%" d={n.toLocaleString('en-CA')} /></span>} />
                <Row label={<A>$1 after a year</A>} value={<A>${v.toFixed(6)}</A>} />
                <Row label={<C>e</C>} value={<C>2.718282…</C>} />
              </Readout>
              <p className="text-base text-muted">More payments help less and less. The bars creep up to e but never pass it.</p>
            </>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Why one number answers both questions">
        <Derivation
          lines={[
            { math: <><Frac n={<>b<sup>x + h</sup> − b<sup>x</sup></>} d="h" /> = b<sup>x</sup> · <Frac n={<>b<sup>h</sup> − 1</>} d="h" /></>, note: <>the slope of bˣ from <Link to="/limits" className="text-accent underline">first principles</Link>: bˣ factors out</> },
            { math: <>(bˣ)′ = bˣ × (the slope at x = 0)</>, note: <>as h → 0 the second factor is the tangent slope at x = 0: the pink line. So every exponential’s slope is a multiple of itself</> },
            { math: <><C>e</C> is the base where that slope is 1</>, note: 'then (eˣ)′ = eˣ: the graph is its own slope, the dotted curve sits on the graph' },
            { math: <>slope 1 at 0 ⇒ e<sup>h</sup> ≈ 1 + h for tiny h</>, note: 'the curve hugs its tangent y = 1 + x near 0' },
            { math: <>e ≈ (1 + h)<sup><Frac n="1" d="h" /></sup> = <span className="inline-flex items-center">(1 + <Frac n="1" d="n" />)</span><sup>n</sup> with h = <Frac n="1" d="n" /></>, note: 'take the 1 over h power of both sides: exactly the bank paying 100% split into n payments' },
            { math: <><C>e</C> = lim<sub>n→∞</sub> <span className="inline-flex items-center">(1 + <Frac n="1" d="n" />)</span><sup>n</sup> ≈ 2.71828</>, note: 'so the compounding limit and the own-slope base are the same number' },
          ]}
        />
        <Callout>
          Because (eˣ)′ = eˣ, growth that is proportional to the amount (money, bacteria, radioactive decay) is written with e: A = Pe<sup>rt</sup> is
          interest compounded continuously, and the slope of bˣ is ln(b) × bˣ, where ln b is the pink slope you measured.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'What is the derivative of eˣ?', choices: ['xeˣ⁻¹', 'eˣ', 'e', '1'], answer: 1, explain: 'e is the one base whose exponential is its own slope.' },
            { q: '$1 at 100% a year compounded monthly grows to about…', choices: ['$2.00', '$2.72', '$12.00', '$2.61'], answer: 3, explain: <>(1 + <Frac n="1" d="12" />)<sup>12</sup> ≈ 2.613: close to e but below it.</>, hint: 'Use the Compound more often mode with n = 12.' },
            { q: 'The slope of 2ˣ at x = 0 is about 0.693. What is the derivative of 2ˣ?', choices: ['0.693 × 2ˣ', 'x · 2ˣ⁻¹', '2ˣ', '0.693'], answer: 0, explain: 'Every exponential’s slope is its slope at 0 times itself; 0.693 is ln 2.' },
            { q: 'Why does compounding every second not make you rich?', choices: ['banks round down', 'interest stops after a year', '(1 + 1 over n)ⁿ approaches e ≈ 2.72', 'it does: the amount has no limit'], answer: 2, explain: 'Each payment gets smaller as n grows, and the total levels off at e.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
