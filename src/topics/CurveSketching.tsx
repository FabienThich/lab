import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: rising (f′ > 0) is side-a (sky), falling (f′ < 0) side-b (amber), the derivative f′ side-c (green), the
   tangent and f″ hi (pink). */

/** where f′(x) = 3x² + 2bx + c = 0: the hill and the valley (none when the cubic never levels off) */
const critical = (b: number, c: number) => {
  const disc = 4 * b * b - 12 * c
  return disc > 0 ? [(-2 * b - Math.sqrt(disc)) / 6, (-2 * b + Math.sqrt(disc)) / 6] : []
}

const signed = (v: number, x: string) => (v === 0 ? '' : `${v < 0 ? ' − ' : ' + '}${Math.abs(v) === 1 && x ? '' : num(Math.abs(v))}${x}`)

function Sketch({ b, c, a }: { b: number; c: number; a: number }) {
  const f = (x: number) => x ** 3 + b * x ** 2 + c * x
  const d1 = (x: number) => 3 * x ** 2 + 2 * b * x + c
  const crit = critical(b, c)
  const infl = -b / 3
  return (
    <ZoomPlane xMin={-4} xMax={4} yMin={-8} yMax={8} xLabelEvery={1} yLabelEvery={2} box={24}>
      {({ pt, X, Y, path, xMin, xMax }) => {
        // the sign strip along the bottom: sky where f rises, amber where it falls
        const N = 160
        const strips = Array.from({ length: N }, (_, i) => {
          const x0 = xMin + ((xMax - xMin) * i) / N, x1 = xMin + ((xMax - xMin) * (i + 1)) / N
          const up = d1((x0 + x1) / 2) > 0
          return <rect key={i} x={X(x0)} y={Y(0) - 6} width={X(x1) - X(x0) + 0.5} height={12} fill={up ? 'var(--color-side-a)' : 'var(--color-side-b)'} opacity={0.35} />
        })
        const m = d1(a)
        return (
          <>
            {strips}
            <path d={path(d1)} fill="none" stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="7 4" />
            <path d={path(f)} fill="none" stroke="var(--color-ink)" strokeWidth={3} />
            <path d={path((x) => f(a) + m * (x - a), a - 1.3, a + 1.3)} fill="none" stroke="var(--color-hi)" strokeWidth={2.5} />
            {crit.map((x) => <circle key={x} cx={X(x)} cy={Y(f(x))} r={pt * 1.2} fill="var(--color-side-c)" stroke="var(--color-page)" strokeWidth={1.5} />)}
            <rect x={X(infl) - pt} y={Y(f(infl)) - pt} width={pt * 2} height={pt * 2} fill="var(--color-hi)" transform={`rotate(45 ${X(infl)} ${Y(f(infl))})`} />
            <circle cx={X(a)} cy={Y(f(a))} r={pt} fill="var(--color-hi)" />
          </>
        )
      }}
    </ZoomPlane>
  )
}

export function CurveSketching() {
  const [b, setB] = useState(0)
  const [c, setC] = useState(-3)
  const [a, setA] = useState(-1.5)
  const d1 = 3 * a * a + 2 * b * a + c, d2 = 6 * a + 2 * b
  const crit = critical(b, c)
  const shape = `${Math.abs(d1) < 0.05 ? 'flat (a critical point)' : d1 > 0 ? 'rising' : 'falling'}, ${Math.abs(d2) < 0.05 ? 'changing concavity' : d2 > 0 ? 'concave up' : 'concave down'}`

  return (
    <TopicPage slug="curve-sketching">
      <Step kind="hook" title="Where are the hills and valleys?">
        <p>
          A roller-coaster designer needs the exact top of every hill and bottom of every valley, and where the track switches from curving up to
          curving down. Plotting hundreds of points is slow and can miss a bump. The <Link to="/power-rule" className="text-accent underline">derivative</Link> finds
          them all at once.
        </p>
      </Step>

      <Step kind="play" title="Read the slope, read the shape">
        <Stage visual={<Sketch b={b} c={c} a={a} />}>
          <p className="math text-lg">f(x) = x³{signed(b, 'x²')}{signed(c, 'x')}</p>
          <Slider label="b (the x² term)" value={b} min={-3} max={3} step={0.5} onChange={setB} display={num(b)} color="var(--color-muted)" />
          <Slider label="c (the x term)" value={c} min={-6} max={4} step={0.5} onChange={setC} display={num(c)} color="var(--color-muted)" />
          <Slider label={<H>point x = a</H>} value={a} min={-3.5} max={3.5} step={0.05} onChange={setA} display={num(a, 2)} color="var(--color-hi)" />
          <Readout>
            <Row label={<C>f′(a), the slope</C>} value={<C>{num(d1, 2)}</C>} />
            <Row label={<H>f″(a), the bend</H>} value={<H>{num(d2, 2)}</H>} />
            <Row label="the curve here is" value={shape} />
            <Row label={<C>critical points</C>} value={crit.length ? crit.map((x) => `x = ${num(x, 2)}`).join(', ') : 'none'} />
            <Row label={<H>inflection point</H>} value={`x = ${num(-b / 3, 2)}`} />
          </Readout>
          <p className="text-base text-muted">
            The strip on the x-axis is <A>sky</A> where the green f′ is above the axis and <B>amber</B> where it is below. Green dots: f′ = 0. Pink
            diamond: where the bend flips.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why the derivative tells the shape">
        <Derivation
          lines={[
            { math: <>f(x + h) ≈ f(x) + f′(x)·h</>, note: 'near a point the curve is almost its tangent line' },
            { math: <><C>f′(x) &gt; 0</C> ⇒ f(x + h) &gt; f(x)</>, note: <>a small step right goes <A>up</A>: the function is increasing (and f′ &lt; 0 means <B>falling</B>)</> },
            { math: <><C>f′(x) = 0</C>: a critical point</>, note: 'the tangent is flat: a hill top, a valley bottom, or a flat step' },
            { math: <>f′ changes + to −: local max; − to +: local min</>, note: 'the first derivative test: rising then falling makes a hill' },
            { math: <><H>f″(x)</H> = the slope of f′</>, note: 'f″ > 0: the slope keeps growing, so the curve bends up (concave up, like a cup); f″ < 0: concave down' },
            { math: <><H>f″ = 0</H> and changes sign: inflection point</>, note: <>for a cubic, f″ = 6x + 2b = 0 at x = −<Frac n="b" d="3" />, exactly halfway between the hill and the valley</> },
          ]}
        />
        <Callout>
          The recipe for a sketch: find where f′ = 0 and where f′ is undefined, test the sign of f′ on each interval (rising or falling), find where f″ =
          0 (the bends), then add the intercepts and the end behaviour.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'f′(x) = (x − 1)(x − 4). On which interval is f decreasing?', choices: ['x < 1', 'x > 4', '1 < x < 4', 'nowhere'], answer: 2, explain: 'Between 1 and 4, one bracket is positive and the other negative, so f′ < 0.', hint: 'Test x = 2 in f′.' },
            { q: 'f′ changes from positive to negative at x = 3. What is at x = 3?', choices: ['a local minimum', 'a local maximum', 'an inflection point', 'a vertical asymptote'], answer: 1, explain: 'Rising, then falling: the top of a hill.' },
            { q: 'f″(2) = −5. Near x = 2 the graph is…', choices: ['concave up', 'increasing', 'decreasing', 'concave down'], answer: 3, explain: 'A negative second derivative means the slope is shrinking: the curve bends down. It says nothing about rising or falling.' },
            { q: 'Where is the inflection point of f(x) = x³ − 6x²?', choices: ['x = 2', 'x = 0', 'x = 4', 'x = 6'], answer: 0, explain: 'f″(x) = 6x − 12 = 0 at x = 2, and it changes sign there.', hint: 'Differentiate twice.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
