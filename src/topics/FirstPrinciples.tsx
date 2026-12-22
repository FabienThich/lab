import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours (as on the rates of change page): the run is side-a (sky), the rise side-b (amber), the secant hi (pink), the
   tangent and the derivative side-c (green). */

type Names = 'aroc' | 'h'
const f = (x: number) => x * x
const HS = [2, 1.5, 1, 0.5, 0.1, 0.01]

function Secant({ x, h, names }: { x: number; h: number; names: Names }) {
  const x2 = x + h
  const m = (f(x2) - f(x)) / h
  const t = names === 'aroc'
    ? { p: '(x₁, f(x₁))', q: '(x₂, f(x₂))', run: 'x₂ − x₁', rise: 'f(x₂) − f(x₁)' }
    : { p: '(x, f(x))', q: '(x + h, f(x + h))', run: 'h', rise: 'f(x + h) − f(x)' }
  const halo = { paintOrder: 'stroke', stroke: 'var(--color-panel-2)', strokeWidth: 4 } as const
  return (
    <ZoomPlane xMin={-2} xMax={7} yMin={-2} yMax={18} yStep={2} xLabelEvery={1} yLabelEvery={2} box={40}>
      {({ pt, X, Y, path }) => (
        <>
          <path d={path(f)} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
          <path d={path((v) => f(x) + 2 * x * (v - x))} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} strokeDasharray="6 4" />
          <path d={path((v) => f(x) + m * (v - x))} fill="none" stroke="var(--color-hi)" strokeWidth={3} />
          <line x1={X(x)} x2={X(x2)} y1={Y(f(x))} y2={Y(f(x))} stroke="var(--color-side-a)" strokeWidth={4} />
          <line x1={X(x2)} x2={X(x2)} y1={Y(f(x))} y2={Y(f(x2))} stroke="var(--color-side-b)" strokeWidth={4} />
          <circle cx={X(x)} cy={Y(f(x))} r={pt} fill="var(--color-hi)" />
          <circle cx={X(x2)} cy={Y(f(x2))} r={pt} fill="var(--color-hi)" />
          {/* the names: hidden once the points are too close together to label */}
          {h >= 1 && (
            <g fontSize={15} fontWeight={700} {...halo}>
              <text x={X(x) - 10} y={Y(f(x)) - 12} textAnchor="end" fill="var(--color-ink)">{t.p}</text>
              <text x={X(x2) - 12} y={Y(f(x2)) - 10} textAnchor="end" fill="var(--color-ink)">{t.q}</text>
              <text x={X(x + h / 2)} y={Y(f(x)) + 21} textAnchor="middle" fill="var(--color-side-a)">{t.run}</text>
              <text x={X(x2) + 10} y={Y((f(x) + f(x2)) / 2) + 5} fill="var(--color-side-b)">{t.rise}</text>
            </g>
          )}
        </>
      )}
    </ZoomPlane>
  )
}

export function FirstPrinciples() {
  const [names, setNames] = useState<Names>('aroc')
  const [x, setX] = useState(1)
  const [hi, setHi] = useState(0)
  const h = HS[hi]
  const rise = f(x + h) - f(x)
  const old = names === 'aroc'

  return (
    <TopicPage slug="first-principles">
      <Step kind="hook" title="Where does this formula come from?">
        <p>
          Calculus opens with a formula that looks brand new:{' '}
          <Eq><C>f′(x)</C> = lim<sub>h→0</sub> <Frac n="f(x + h) − f(x)" d="h" /></Eq>. You already know most of it. It is the average rate of change
          from <Link to="/rates-of-change" className="text-accent underline">Advanced Functions</Link> with two of its letters renamed. What changed, and why?
        </p>
      </Step>

      <Step kind="play" title="One picture, two sets of names">
        <Stage visual={<Secant x={x} h={h} names={names} />}>
          <p className="math text-lg">f(x) = x²</p>
          <Segmented value={names} onChange={setNames} options={[{ value: 'aroc', label: 'AROC names' }, { value: 'h', label: 'x and h names' }]} />
          <Slider label={old ? 'first point x₁' : 'first point x'} value={x} min={0} max={2} step={0.5} onChange={setX} display={num(x)} />
          <Slider label={<A>{old ? 'run x₂ − x₁' : 'run h'}</A>} value={hi} min={0} max={HS.length - 1} step={1} onChange={setHi} display={`${h}`} color="var(--color-side-a)" />
          <Readout>
            <Row label={<B>rise</B>} value={<B>{num(f(x + h), 4)} − {num(f(x), 4)} = {num(rise, 4)}</B>} />
            <Row label={<A>run</A>} value={<A>{h}</A>} />
            <Row label={<H>secant slope</H>} value={<H>{num(rise / h, 4)}</H>} />
            <Row label={<C>tangent slope</C>} value={<C>{num(2 * x)}</C>} />
          </Readout>
          <p className="text-base text-muted">
            Switch the names: nothing in the picture moves. Then shrink the run and watch the pink secant turn into the green tangent.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="From AROC to the definition of the derivative">
        <Derivation
          lines={[
            { math: <><H>AROC</H> = <Frac n={<B>f(x₂) − f(x₁)</B>} d={<A>x₂ − x₁</A>} /></>, note: 'rise over run between two points: the slope of the secant' },
            { math: <>x₁ = x</>, note: 'rename the first point. It is the one we care about: we want the slope there, so it stays put' },
            { math: <>x₂ − x₁ = <A>h</A>, so x₂ = x + <A>h</A></>, note: 'give the run its own letter. The second point is h to the right of the first' },
            { math: <><H>AROC</H> = <Frac n={<B>f(x + h) − f(x)</B>} d={<A>(x + h) − x</A>} /></>, note: 'put the new names into the AROC formula' },
            { math: <>= <Frac n={<B>f(x + h) − f(x)</B>} d={<A>h</A>} /></>, note: 'the x’s cancel on the bottom. This is the difference quotient: still an average rate of change, still a secant slope' },
            { math: <><C>f′(x)</C> = lim<sub>h→0</sub> <Frac n={<B>f(x + h) − f(x)</B>} d={<A>h</A>} /></>, note: <>slide the second point into the first: the <Link to="/limits" className="text-accent underline">limit</Link> of the secant slopes is the tangent slope. That is the definition of the derivative</> },
          ]}
        />
        <Callout>
          <p className="mb-2 font-semibold">Why bother with h?</p>
          <p>
            With x₁ and x₂, shrinking the gap means moving one point toward another. With h, the whole gap is one letter, so “bring the points together”
            becomes h → 0. The answer also comes out as a formula in x, which gives the slope at <em>every</em> point at once.
          </p>
        </Callout>
        <h3 className="pt-2 text-lg font-semibold">Use it on f(x) = x²</h3>
        <Derivation
          lines={[
            { math: <><Frac n="(x + h)² − x²" d="h" /></>, note: 'put f into the difference quotient. Setting h = 0 now would give 0 over 0, so simplify first' },
            { math: <>= <Frac n="x² + 2xh + h² − x²" d="h" /> = <Frac n="2xh + h²" d="h" /></>, note: 'expand: the terms without an h always cancel' },
            { math: <>= <Frac n="h(2x + h)" d="h" /> = 2x + h</>, note: 'factor out h and cancel it: allowed, because h gets close to 0 but never equals 0' },
            { math: <><C>f′(x)</C> = lim<sub>h→0</sub> (2x + h) = <C>2x</C></>, note: 'now let h → 0. Check the picture: at x = 1 the tangent slope is 2' },
          ]}
        />
        <Callout>
          <p className="mb-2 font-semibold">The other version is the same idea</p>
          <p>
            Some books write <Eq>f′(a) = lim<sub>x→a</sub> <Frac n="f(x) − f(a)" d="x − a" /></Eq>. That is AROC again, with x₁ = a and x₂ = x: the second point
            slides toward a instead of being h away from it.
          </p>
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: <>In <Frac n="f(x + h) − f(x)" d="h" />, what is h on the graph?</>, choices: ['the rise between the two points', 'the slope of the tangent', 'the run between the two points', 'the height of the curve at x'], answer: 2, explain: 'h = x₂ − x₁: how far apart the two points are, left to right.', hint: 'It replaced x₂ − x₁.' },
            { q: 'Before the limit is taken, the difference quotient is…', choices: ['the slope of a secant', 'the slope of the tangent', 'the y-value at x', 'always 0'], answer: 0, explain: 'It is the average rate of change between x and x + h. The limit turns it into the tangent slope.' },
            { q: 'What is the difference quotient of f(x) = 3x + 1, simplified?', choices: ['3x', '3 + h', '3h', '3'], answer: 3, explain: <><Frac n="3(x + h) + 1 − (3x + 1)" d="h" /> = <Frac n="3h" d="h" /> = 3: a line has the same slope everywhere.</>, hint: 'f(x + h) = 3(x + h) + 1.' },
            { q: 'For some f, the difference quotient simplifies to 6x − 2 + 3h. What is f′(x)?', choices: ['6x − 2 + 3h', '6x − 2', '6x + 1', '3h'], answer: 1, explain: 'Let h → 0: 3h vanishes and 6x − 2 is left.', hint: 'What happens to 3h as h → 0?' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
