import { useRef, useState } from 'react'
import type { PlaneApi } from '../components/Plane'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Handle, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp } from '../lib/math'

/* Colours: the zeros are side-b (amber), the leading coefficient side-a (sky), the curve side-c (green), behaviour notes hi. */
type Zero = { r: number; m: 0 | 1 | 2 | 3 }
const sup = (m: number) => (m === 1 ? '' : m === 2 ? '²' : m === 3 ? '³' : '')
const factorText = (r: number, m: number) => `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})${sup(m)}`.replace('(x − 0)', 'x').replace('(x + 0)', 'x')
const behaviour = (m: number) => (m === 1 ? 'crosses straight through' : m === 2 ? 'touches and bounces back' : 'flattens out, then crosses')
const aText = (a: number) => (a === 1 ? '' : a === -1 ? '−' : a < 0 ? `−${-a}` : `${a}`)

function endWords(a: number, n: number) {
  const right = a > 0 ? 'up' : 'down'
  const left = n % 2 === 0 ? right : a > 0 ? 'down' : 'up'
  return { left, right }
}

function Builder({ a, zeros, setZero }: { a: number; zeros: Zero[]; setZero: (i: number, r: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const f = (x: number) => zeros.reduce((p, z) => p * (z.m ? (x - z.r) ** z.m : 1), a)
  // drag positions go through the plane's current view (it can be zoomed or moved), kept here on every draw
  const view = useRef<PlaneApi | null>(null)
  const fromX = (px: number) => clamp(Math.round(view.current ? view.current.fromPx(px, 0).x : 0), -5, 5)
  // scale y so the bumps between the zeros fit: 6 boxes above and below, each a friendly number (1, 2, 5, 10, …)
  const rs = zeros.filter((z) => z.m).map((z) => z.r)
  const spread = Math.max(...rs) - Math.min(...rs)
  const lo = Math.min(...rs) - (spread >= 1 ? 0 : 1.5), hi = Math.max(...rs) + (spread >= 1 ? 0 : 1.5)
  let peak = 1
  for (let i = 0; i <= 200; i++) peak = Math.max(peak, Math.abs(f(lo + ((hi - lo) * i) / 200)))
  const raw = (peak * 1.25) / 6
  const mag = 10 ** Math.floor(Math.log10(raw))
  const yStep = [1, 2, 5, 10].map((k) => k * mag).find((v) => v >= raw) ?? 10 * mag
  // one drag handler per zero, created at the top level (hooks can't go in a loop)
  const drag0 = useSvgDrag(svgRef, (p) => setZero(0, fromX(p.x)))
  const drag1 = useSvgDrag(svgRef, (p) => setZero(1, fromX(p.x)))
  const drag2 = useSvgDrag(svgRef, (p) => setZero(2, fromX(p.x)))
  const drags = [drag0, drag1, drag2]
  return (
    <ZoomPlane xMin={-6} xMax={6} yMin={-6 * yStep} yMax={6 * yStep} yStep={yStep} yLabelEvery={2} box={26} svgRef={svgRef}>
      {(api) => {
        view.current = api
        const { pt, X, Y, path } = api
        return (
        <>
          <path d={path(f)} fill="none" stroke="var(--color-side-c)" strokeWidth={3.5} />
          {zeros.map((z, i) =>
            z.m ? (
              <g key={i}>
                <Handle x={X(z.r)} y={Y(0)} size={pt} color="var(--color-side-b)" onPointerDown={drags[i]} />
                <text x={X(z.r)} y={Y(0) - pt * 2.8} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-b)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>
                  {z.r < 0 ? `−${-z.r}` : z.r}
                </text>
              </g>
            ) : null,
          )}
        </>
        )
      }}
    </ZoomPlane>
  )
}

export function Polynomials() {
  const [a, setA] = useState(0.2)
  const [zeros, setZeros] = useState<Zero[]>([
    { r: -3, m: 1 },
    { r: 1, m: 2 },
    { r: 4, m: 1 },
  ])
  const setZero = (i: number, r: number) => setZeros((zs) => zs.map((z, j) => (j === i ? { ...z, r } : z)))
  const setMult = (i: number, m: Zero['m']) => {
    const next = zeros.map((z, j) => (j === i ? { ...z, m } : z))
    if (next.every((z) => z.m === 0)) return // keep at least one zero
    setZeros(next)
  }
  const n = zeros.reduce((s, z) => s + z.m, 0)
  const on = zeros.filter((z) => z.m > 0)
  const ends = endWords(a, n)
  const equation = `y = ${aText(a)}${on.map((z) => factorText(z.r, z.m)).join('')}`

  return (
    <TopicPage slug="polynomials">
      <Step kind="hook" title="Read a graph from its factors">
        <p>
          Here's a polynomial written in <strong>factored form</strong>: <Eq>y = (x + 3)(x − 1)²(x − 4)</Eq>. Without plotting a single point, can you say
          where it touches the x-axis, what it does there, and which way its two ends point? By the end of this page you can, every time.
        </p>
      </Step>

      <Step kind="play" title="Build a polynomial">
        <Stage visual={<Builder a={a} zeros={zeros} setZero={setZero} />}>
          <Hint>Drag the amber dots along the x-axis to move the zeros. Change each zero's power (its multiplicity), and the leading coefficient.</Hint>
          <div className="math rounded-lg bg-panel-2 px-3 py-2 text-center text-xl">{equation}</div>
          {zeros.map((z, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="w-24 text-sm font-semibold text-side-b">zero {i + 1}: power</span>
              <Segmented value={String(z.m)} onChange={(v) => setMult(i, Number(v) as Zero['m'])} options={['0', '1', '2', '3'].map((v) => ({ value: v, label: v === '0' ? 'off' : v }))} />
            </div>
          ))}
          <Slider label={<A>leading coefficient a</A>} value={a} min={-1} max={1} step={0.1} onChange={(v) => setA(Math.abs(v) < 0.05 ? (a > 0 ? -0.1 : 0.1) : Math.round(v * 10) / 10)} color="var(--color-side-a)" />
          <Readout>
            <Row label="degree (add the powers)" value={n} />
            <Row label={<A>leading term</A>} value={<span className="math">{aText(a)}x{n > 1 ? sup(n) || <sup>{n}</sup> : ''}</span>} />
            <Row label="left end / right end" value={`${ends.left} / ${ends.right}`} />
            {on.map((z, i) => (
              <Row key={i} label={<B>at x = {z.r < 0 ? `−${-z.r}` : z.r}</B>} value={<span className="text-sm">{behaviour(z.m)}</span>} />
            ))}
          </Readout>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why the factors tell you everything">
        <h3 className="font-semibold">1. What happens at a zero</h3>
        <p>
          Zoom in close to one zero, say x = <B>r</B> with power <B>m</B>. Every other factor is roughly a fixed number there (it isn't zero, and it barely
          changes), so the polynomial behaves like k(x − r)<sup>m</sup>:
        </p>
        <Derivation
          lines={[
            { math: <>near x = <B>r</B>: &nbsp;y ≈ k(x − <B>r</B>)<sup>m</sup></>, note: 'the other factors are almost constant this close to r' },
            { math: <>m = 1: &nbsp;(x − r) is negative on the left, positive on the right</>, note: <><H>the sign changes</H>: the graph crosses, like a straight line</> },
            { math: <>m = 2: &nbsp;(x − r)² is never negative</>, note: <><H>the sign stays the same</H> on both sides: the graph touches and bounces back, like a parabola</> },
            { math: <>m = 3: &nbsp;(x − r)³ changes sign, but is tiny near r</>, note: <>it crosses, but <H>flattens out</H> first, like y = x³</> },
          ]}
        />
        <Callout>
          <strong>Odd power: crosses. Even power: bounces.</strong> The bigger the power, the flatter the graph is at the zero.
        </Callout>

        <h3 className="pt-3 font-semibold">2. What happens at the ends</h3>
        <p>Far from the origin, x is huge. Expand the polynomial and factor out its biggest power of x:</p>
        <Derivation
          lines={[
            { math: <>y = <A>a</A>xⁿ + bxⁿ⁻¹ + … + k</>, note: 'any polynomial of degree n, expanded' },
            { math: <>y = <A>a</A>xⁿ(1 + <Frac n="b" d={<>ax</>} /> + … + <Frac n="k" d={<>axⁿ</>} />)</>, note: 'factor out the leading term' },
            { math: <>x → ±∞: &nbsp;every fraction → 0, so the bracket → 1</>, note: 'a fixed number divided by a huge one is almost 0' },
            { math: <>y ≈ <A>a</A>xⁿ</>, note: <>far away, <strong>the leading term wins</strong>: the other terms don't matter</> },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Readout>
            <Row label={<>even degree, <A>a &gt; 0</A></>} value="up / up (like x²)" />
            <Row label={<>even degree, <A>a &lt; 0</A></>} value="down / down (like −x²)" />
          </Readout>
          <Readout>
            <Row label={<>odd degree, <A>a &gt; 0</A></>} value="down / up (like x³)" />
            <Row label={<>odd degree, <A>a &lt; 0</A></>} value="up / down (like −x³)" />
          </Readout>
        </div>
        <Callout tone="warn">
          The degree is the sum of the powers in factored form: (x + 3)(x − 1)²(x − 4) has degree 1 + 2 + 1 = <C>4</C>. Even degree with a positive leading
          coefficient, so both ends point up. It crosses at −3 and 4 and bounces at 1.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'What does y = (x − 2)²(x + 1) do at x = 2?', choices: ['Crosses', 'Bounces', 'Flattens and crosses', 'Nothing: 2 isn’t a zero'], answer: 1, explain: 'The power on (x − 2) is 2, which is even, so the graph touches the x-axis and turns back.', hint: 'Look at the power on (x − 2).' },
            { q: 'What is the degree of y = −2x(x − 3)³(x + 5)²?', choices: ['3', '5', '6', '7'], answer: 2, explain: 'Add the powers: 1 + 3 + 2 = 6.', hint: 'x on its own has power 1.' },
            { q: 'Which way do the ends of y = −x⁵ + 4x² − 1 point?', choices: ['up / up', 'down / down', 'down / up', 'up / down'], answer: 3, explain: 'Far away y ≈ −x⁵: odd degree, negative leading coefficient, so it starts up on the left and ends down on the right.', hint: 'Only the leading term −x⁵ matters far away.' },
            { q: 'Why does an even power make the graph bounce?', choices: ['(x − r) raised to an even power is never negative, so y keeps the same sign on both sides of r', 'Even numbers are always positive', 'The graph is symmetric'], answer: 0, explain: 'Near the zero y ≈ k(x − r)ᵐ. With m even that never changes sign, so the graph can’t get to the other side of the axis.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
