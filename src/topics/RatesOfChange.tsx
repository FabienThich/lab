import { useState } from 'react'
import { Link } from 'react-router'
import { Plane } from '../components/Plane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the run Δx is side-a (sky), the rise Δy side-b (amber), the secant hi (pink), the tangent (the answer: the
   instantaneous rate) side-c (green). */

const f = (x: number) => (x * x) / 2 // distance in km after x minutes, say
const HS = [3, 2, 1, 0.5, 0.1, 0.01]

function Secant({ a, h }: { a: number; h: number }) {
  const b = a + h
  const m = (f(b) - f(a)) / h
  return (
    <Plane xMin={-1} xMax={8} yMin={-2} yMax={22} yStep={2} xLabelEvery={1} yLabelEvery={2} box={26}>
      {({ X, Y, path }) => (
        <>
          <path d={path(f)} fill="none" stroke="var(--color-ink)" strokeWidth={2.2} />
          {/* tangent: where the secant is heading */}
          <path d={path((x) => f(a) + a * (x - a))} fill="none" stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="6 4" />
          {/* secant through both points */}
          <path d={path((x) => f(a) + m * (x - a))} fill="none" stroke="var(--color-hi)" strokeWidth={2.5} />
          {h >= 0.5 && (
            <>
              <line x1={X(a)} y1={Y(f(a))} x2={X(b)} y2={Y(f(a))} stroke="var(--color-side-a)" strokeWidth={3} />
              <line x1={X(b)} y1={Y(f(a))} x2={X(b)} y2={Y(f(b))} stroke="var(--color-side-b)" strokeWidth={3} />
            </>
          )}
          <circle cx={X(a)} cy={Y(f(a))} r={5} fill="var(--color-ink)" />
          <circle cx={X(b)} cy={Y(f(b))} r={5} fill="var(--color-hi)" />
        </>
      )}
    </Plane>
  )
}

export function RatesOfChange() {
  const [a, setA] = useState(2)
  const [hi, setHi] = useState(1)
  const h = HS[hi]
  const aroc = (f(a + h) - f(a)) / h

  return (
    <TopicPage slug="rates-of-change">
      <Step kind="hook" title="Average speed vs. the speedometer">
        <p>
          You drive 120 km in 2 hours: your average speed is 60 km/h. But the speedometer showed 80 at one moment and 0 at a red light. How can a speed
          exist <em>at one instant</em>, when speed is distance over time and an instant has no time in it?
        </p>
      </Step>

      <Step kind="play" title="Shrink the gap">
        <Stage visual={<Secant a={a} h={h} />}>
          <p className="math text-lg">
            f(x) = <Frac n="x²" d="2" />
          </p>
          <Slider label="point x = a" value={a} min={0} max={4} step={0.5} onChange={setA} display={num(a)} />
          <Slider label={<A>gap h (the run)</A>} value={hi} min={0} max={HS.length - 1} onChange={setHi} display={`h = ${h}`} color="var(--color-side-a)" />
          <Readout>
            <Row label={<A>run Δx</A>} value={num(h, 2)} />
            <Row label={<B>rise Δy</B>} value={num(f(a + h) - f(a), 4)} />
            <Row label={<H>AROC (secant slope)</H>} value={num(aroc, 4)} />
            <Row label={<C>IROC (tangent slope)</C>} value={num(a, 4)} />
          </Readout>
          <p className="text-base text-muted">The pink secant swings onto the green tangent as h shrinks. Its slope closes in on a.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="From average to instant">
        <Derivation
          lines={[
            { math: <><H>AROC</H> = <Frac n={<B>Δy</B>} d={<A>Δx</A>} /> = <Frac n="f(a + h) − f(a)" d="h" /></>, note: 'the slope of the secant: rise over run between two points' },
            { math: <>= <Frac n={<><Frac n="(a + h)²" d="2" /> − <Frac n="a²" d="2" /></>} d="h" /></>, note: <>put in f(x) = <Frac n="x²" d="2" /></> },
            { math: <>= <Frac n="a² + 2ah + h² − a²" d="2h" /> = <Frac n="2ah + h²" d="2h" /></>, note: 'expand (a + h)² and put everything over 2h' },
            { math: <>= <Frac n="h(2a + h)" d="2h" /> = a + <Frac n="h" d="2" /></>, note: 'factor out h and cancel it: allowed, because h is never exactly 0' },
            { math: <><C>IROC</C> = lim<sub>h→0</sub> (a + <Frac n="h" d="2" />) = <C>a</C></>, note: <>let the gap shrink to nothing (the <Link to="/limits" className="text-accent underline">limits</Link> page)</> },
          ]}
        />
        <Callout>
          Check it against the readout: at a = 2 with h = 1, AROC = 2 + <Eq><Frac n="1" d="2" /></Eq> = 2.5. The instant has no time in it, but the
          averages around it close in on one number, and that number is the speed at that instant.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'f(1) = 3 and f(5) = 11. What is the average rate of change from x = 1 to x = 5?', choices: ['2', '8', '4', '14'], answer: 0, explain: <><Frac n="11 − 3" d="5 − 1" /> = <Frac n="8" d="4" /> = 2.</>, hint: 'Rise over run between the two points.' },
            { q: 'For f(x) = x², the secant slope from 3 to 3 + h is 6 + h. What is the IROC at x = 3?', choices: ['6 + h', '9', '6', '3'], answer: 2, explain: 'Let h → 0: 6 + h heads for 6.', hint: 'Shrink h to nothing.' },
            { q: 'Which line has the instantaneous rate of change as its slope?', choices: ['A secant through two points', 'The tangent at the point', 'The x-axis', 'A vertical line'], answer: 1, explain: 'As the second point slides onto the first, the secant becomes the tangent.' },
            { q: 'Why can’t you find the IROC by putting h = 0 straight into the secant formula?', choices: ['You get 0 over 0', 'You get a negative', 'h must be 1', 'You can'], answer: 0, explain: 'With h = 0 both the rise and the run are 0. Simplify first, then let h → 0.', hint: 'What are the rise and run when h = 0?' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
