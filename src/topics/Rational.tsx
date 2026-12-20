import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Callout, Derivation, Eq, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the numerator's zero (x-intercept) is side-b (amber), the denominator's zero (vertical asymptote) hi (pink),
   the horizontal asymptote side-a (sky), the curve side-c (green). */

const lin = (r: number) => (r === 0 ? 'x' : `x ${r > 0 ? '−' : '+'} ${Math.abs(r)}`)
const fmt = (v: number) => {
  if (!Number.isFinite(v)) return 'undefined'
  if (Math.abs(v) >= 1000) return `${v < 0 ? '−' : ''}${Math.round(Math.abs(v)).toLocaleString()}`
  return num(v, 2)
}

function RationalGraph({ k, z, p }: { k: number; z: number; p: number }) {
  const f = (x: number) => (k * (x - z)) / (x - p)
  const hole = z === p
  return (
    <ZoomPlane xMin={-8} xMax={8} yMin={-8} yMax={8} xLabelEvery={2} yLabelEvery={2} box={19}>
      {({ pt, X, Y, path, xMin, xMax, yMin, yMax }) => (
        <>
          <line x1={X(xMin)} x2={X(xMax)} y1={Y(k)} y2={Y(k)} stroke="var(--color-side-a)" strokeWidth={1.6} strokeDasharray="6 4" />
          {!hole && <line x1={X(p)} x2={X(p)} y1={Y(yMax)} y2={Y(yMin)} stroke="var(--color-hi)" strokeWidth={1.6} strokeDasharray="6 4" />}
          <path d={path(f)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
          {hole ? (
            <circle cx={X(p)} cy={Y(k)} r={pt * 1.15} fill="var(--color-panel-2)" stroke="var(--color-hi)" strokeWidth={2} />
          ) : (
            <>
              <circle cx={X(z)} cy={Y(0)} r={pt} fill="var(--color-side-b)" />
              {p !== 0 && Math.abs(f(0)) < 8 && <circle cx={X(0)} cy={Y(f(0))} r={pt} fill="var(--color-ink)" />}
            </>
          )}
          <text x={X(xMax) - 4} y={Y(k) - 5} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--color-side-a)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>
            y = {num(k)}
          </text>
          {!hole && (
            <text x={X(p) + 5} y={Y(yMax) + 14} fontSize={11} fontWeight={700} fill="var(--color-hi)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>
              x = {num(p)}
            </text>
          )}
        </>
      )}
    </ZoomPlane>
  )
}

export function Rational() {
  const [k, setK] = useState(2)
  const [z, setZ] = useState(-1)
  const [p, setP] = useState(3)
  const f = (x: number) => (k * (x - z)) / (x - p)
  const hole = z === p
  const top = <>{k === 1 ? '' : k === -1 ? '−' : num(k)}({lin(z)})</>

  return (
    <TopicPage slug="rational-functions">
      <Step kind="hook" title="Dividing by almost nothing">
        <p>
          What is 1 divided by 0.001? It’s 1000. Divided by 0.000001? A million. When the bottom of a fraction gets close to zero, the answer explodes.
          That one fact explains the strangest feature of rational functions: lines the graph rushes toward but never touches.
        </p>
      </Step>

      <Step kind="play" title="Build a rational function">
        <Stage visual={<RationalGraph k={k} z={z} p={p} />}>
          <p className="math text-xl">
            f(x) = <Frac n={<>{top}</>} d={<>{lin(p)}</>} />
          </p>
          <Slider label={<B>zero of the top (x-intercept)</B>} value={z} min={-6} max={6} onChange={setZ} display={num(z)} color="var(--color-side-b)" />
          <Slider label={<H>zero of the bottom (asymptote)</H>} value={p} min={-6} max={6} onChange={setP} display={num(p)} color="var(--color-hi)" />
          <Slider label={<A>leading coefficient k</A>} value={k} min={-4} max={4} step={0.5} onChange={(v) => setK(v === 0 ? 0.5 : v)} display={num(k)} color="var(--color-side-a)" />
          <Readout>
            {hole ? (
              <Row label={<H>hole at</H>} value={`(${num(p)}, ${num(k)})`} />
            ) : (
              <>
                <Row label={<H>vertical asymptote</H>} value={`x = ${num(p)}`} />
                <Row label={<A>horizontal asymptote</A>} value={`y = ${num(k)}`} />
                <Row label={<B>x-intercept</B>} value={num(z)} />
                <Row label={<H>x = {num(p - 0.01, 2)}</H>} value={fmt(f(p - 0.01))} />
                <Row label={<H>x = {num(p + 0.01, 2)}</H>} value={fmt(f(p + 0.01))} />
                <Row label={<A>x = 1000</A>} value={fmt(f(1000))} />
              </>
            )}
          </Readout>
          <p className="text-base text-muted">
            {hole ? 'The top and bottom share a factor: it cancels, leaving a flat line with one point missing.' : 'Try making the two zeros equal.'}
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Where the asymptotes come from">
        <Derivation
          lines={[
            { math: <>f(x) = <Frac n={<>k(x − <B>z</B>)</>} d={<>x − <H>p</H></>} /></>, note: 'a linear over a linear' },
            { math: <>x → <H>p</H>: bottom → 0, top → k(<H>p</H> − <B>z</B>) ≠ 0</>, note: 'a number divided by almost nothing: f(x) shoots off to +∞ or −∞' },
            { math: <>so x = <H>p</H> is a <H>vertical asymptote</H></>, note: 'the sign of the top and bottom on each side says up or down (check the readout)' },
            { math: <>f(x) = <Frac n={<>k(1 − <Frac n={<B>z</B>} d="x" />)</>} d={<>1 − <Frac n={<H>p</H>} d="x" /></>} /></>, note: 'for x far away, divide the top and bottom by x' },
            { math: <>x → ±∞: <Frac n={<B>z</B>} d="x" /> → 0 and <Frac n={<H>p</H>} d="x" /> → 0, so f(x) → <A>k</A></>, note: 'a fixed number divided by a huge one is almost 0' },
            { math: <>so y = <A>k</A> is the <A>horizontal asymptote</A>: the ratio of the leading coefficients</>, note: 'for (ax + b) over (cx + d) it is y = a over c' },
            { math: <><B>z</B> = <H>p</H>: f(x) = <Frac n={<>k(x − p)</>} d="x − p" /> = k, x ≠ p</>, note: <>a common factor cancels and leaves a hole, exactly like the <Link to="/limits" className="text-accent underline">limits</Link> page</> },
          ]}
        />
        <Callout>
          The y-intercept comes from x = 0: <Eq>f(0) = <Frac n={<>k(0 − <B>z</B>)</>} d={<>0 − <H>p</H></>} /> = <Frac n={<>k<B>z</B></>} d={<H>p</H>} /></Eq>. With the two
          asymptotes and both intercepts you can sketch any linear-over-linear function without a calculator.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: <>Where is the vertical asymptote of f(x) = <Frac n="2x + 1" d="x − 4" />?</>, choices: ['x = 4', 'x = −4', 'x = 2', <>x = −<Frac n="1" d="2" /></>], answer: 0, explain: 'The bottom is 0 at x = 4, and the top is 9 there, not 0.', hint: 'Set the bottom equal to 0.' },
            { q: <>What is the horizontal asymptote of f(x) = <Frac n="6x − 1" d="2x + 5" />?</>, choices: ['y = 6', 'y = 3', <>y = −<Frac n="1" d="5" /></>, 'y = 0'], answer: 1, explain: 'Far away f(x) ≈ 6x over 2x = 3.', hint: 'Compare the leading coefficients.' },
            { q: <>What does f(x) = <Frac n="x − 3" d="x − 3" /> look like?</>, choices: ['A vertical asymptote at x = 3', 'The line y = 1 with a hole at x = 3', 'The line y = 1 everywhere', 'Nothing: it is undefined'], answer: 1, explain: 'The factor cancels to 1 everywhere except x = 3, where it is undefined: a hole.', hint: 'What happens when the top and bottom share a factor?' },
            { q: <>Why does f(x) shoot up near a vertical asymptote?</>, choices: ['The top gets huge', 'The bottom gets close to 0 while the top does not', 'The graph is reflected', 'x gets huge'], answer: 1, explain: 'A number that isn’t 0 divided by something tiny is enormous.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
