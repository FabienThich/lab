import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the run Δx is side-a (sky), the rise Δy side-b (amber), the secant hi (pink), the tangent (the answer: the
   instantaneous rate) side-c (green). */

const f = (x: number) => x ** 3 / 6 // distance in km after x minutes, say
const df = (x: number) => (x * x) / 2 // its tangent slope (proved below)
const HS = [2, 1.5, 1, 0.5, 0.1, 0.01]

/** The secant is centred on a: it runs from a − h to a + h, so the gap opens and closes on both sides at once. */
function Secant({ a, h }: { a: number; h: number }) {
  const l = a - h, r = a + h
  const m = (f(r) - f(l)) / (2 * h)
  return (
    <ZoomPlane xMin={-2} xMax={6} yMin={-4} yMax={22} yStep={2} xLabelEvery={1} yLabelEvery={2} box={26}>
      {({ pt, X, Y, path }) => (
        <>
          <path d={path(f)} fill="none" stroke="var(--color-ink)" strokeWidth={2.2} />
          {/* tangent: where the secant is heading */}
          <path d={path((x) => f(a) + df(a) * (x - a))} fill="none" stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="6 4" />
          {/* secant through both points */}
          <path d={path((x) => f(l) + m * (x - l))} fill="none" stroke="var(--color-hi)" strokeWidth={2.5} />
          <circle cx={X(l)} cy={Y(f(l))} r={pt} fill="var(--color-hi)" />
          <circle cx={X(r)} cy={Y(f(r))} r={pt} fill="var(--color-hi)" />
          <circle cx={X(a)} cy={Y(f(a))} r={pt} fill="var(--color-side-c)" />
        </>
      )}
    </ZoomPlane>
  )
}

export function RatesOfChange() {
  const [a, setA] = useState(2)
  const [hi, setHi] = useState(1)
  const h = HS[hi]
  const aroc = (f(a + h) - f(a - h)) / (2 * h)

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
            f(x) = <Frac n="x³" d="6" />
          </p>
          <Slider label="point x = a" value={a} min={0} max={3} step={0.5} onChange={setA} display={num(a)} />
          <Slider label={<A>gap h on each side of a</A>} value={hi} min={0} max={HS.length - 1} onChange={setHi} display={`h = ${h}`} color="var(--color-side-a)" />
          <Readout>
            <Row label={<A>run Δx = 2h</A>} value={num(2 * h, 2)} />
            <Row label={<B>rise Δy</B>} value={num(f(a + h) - f(a - h), 4)} />
            <Row label={<H>AROC (secant slope)</H>} value={num(aroc, 4)} />
            <Row label={<C>IROC (tangent slope)</C>} value={num(df(a), 4)} />
          </Readout>
          <p className="text-base text-muted">The pink points sit h on either side of the green point. As h shrinks they squeeze in, and the secant’s slope closes in on the tangent’s.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="From average to instant">
        <Derivation
          lines={[
            { math: <><H>AROC</H> = <Frac n={<B>Δy</B>} d={<A>Δx</A>} /> = <Frac n="f(a + h) − f(a − h)" d="2h" /></>, note: 'the slope of the secant from h before a to h after a: the run is 2h' },
            { math: <>= <Frac n={<><Frac n="(a + h)³" d="6" /> − <Frac n="(a − h)³" d="6" /></>} d="2h" /> = <Frac n="(a + h)³ − (a − h)³" d="12h" /></>, note: <>put in f(x) = <Frac n="x³" d="6" />, then put everything over 12h</> },
            { math: <>(a ± h)³ = a³ ± 3a²h + 3ah² ± h³</>, note: 'expand both cubes: the a³ and the 3ah² terms are the same in both, so they cancel when you subtract' },
            { math: <>= <Frac n="6a²h + 2h³" d="12h" /> = <Frac n="h(6a² + 2h²)" d="12h" /> = <Frac n="a²" d="2" /> + <Frac n="h²" d="6" /></>, note: 'factor out h and cancel it: allowed, because h is never exactly 0' },
            { math: <><C>IROC</C> = lim<sub>h→0</sub> (<Frac n="a²" d="2" /> + <Frac n="h²" d="6" />) = <C><Frac n="a²" d="2" /></C></>, note: <>let the gap shrink to nothing (the <Link to="/limits" className="text-accent underline">limits</Link> page): the error <Frac n="h²" d="6" /> vanishes</> },
          ]}
        />
        <Callout>
          Check it against the readout: at a = 2 with h = 1, AROC = 2 + <Eq><Frac n="1" d="6" /></Eq> ≈ 2.17, and the IROC is <Eq><Frac n="4" d="2" /></Eq> = 2.
          Halve h and the error drops to a quarter. The instant has no time in it, but the averages around it close in on one number, and that number is
          the rate at that instant.
        </Callout>
        <Callout>
          In calculus, the secant starts at x and ends at x + h, and its slope <Eq><Frac n="f(x + h) − f(x)" d="h" /></Eq> is called the difference
          quotient. See it come out of the AROC formula on{' '}
          <Link to="/first-principles" className="text-accent underline">the definition of the derivative</Link>.
        </Callout>
        <Callout>
          Why a cubic and not a parabola? On a parabola, a secant centred on a is <em>always</em> parallel to the tangent, whatever h is: the
          estimate is exact straight away, so there would be nothing to watch.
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
