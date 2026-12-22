import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: f is side-a (sky), g side-b (amber), the combined function side-c (green), the mirror line y = x hi (pink). */

const f = (x: number) => x + 2
const g = (x: number) => x * x - 4

type Op = 'sum' | 'diff' | 'prod' | 'fog' | 'gof'
const OPS: Record<Op, { label: string; name: ReactNode; h: (x: number) => number; rule: ReactNode }> = {
  sum: { label: 'f + g', name: <>(f + g)(x)</>, h: (x) => f(x) + g(x), rule: <>x² + x − 2</> },
  diff: { label: 'f − g', name: <>(f − g)(x)</>, h: (x) => f(x) - g(x), rule: <>−x² + x + 6</> },
  prod: { label: 'f × g', name: <>(f × g)(x)</>, h: (x) => f(x) * g(x), rule: <>(x + 2)(x² − 4)</> },
  fog: { label: 'f(g(x))', name: <>f(g(x))</>, h: (x) => f(g(x)), rule: <>x² − 2</> },
  gof: { label: 'g(f(x))', name: <>g(f(x))</>, h: (x) => g(f(x)), rule: <>x² + 4x</> },
}
const Y0 = -8, Y1 = 12
const clip = (y: number) => Math.max(Y0 - 1, Math.min(Y1 + 1, y))

function Picture({ op, x }: { op: Op; x: number }) {
  const h = OPS[op].h
  const compose = op === 'fog' || op === 'gof'
  const inner = op === 'fog' ? g : f
  const innerCol = op === 'fog' ? 'var(--color-side-b)' : 'var(--color-side-a)'
  const outerCol = op === 'fog' ? 'var(--color-side-a)' : 'var(--color-side-b)'
  return (
    <ZoomPlane xMin={-5} xMax={5} yMin={Y0} yMax={Y1} yStep={2} xLabelEvery={1} yLabelEvery={2} box={19}>
      {({ pt, X, Y, path, xMin, xMax }) => {
        const u = inner(x), v = h(x)
        const inView = (yy: number) => yy >= Y0 && yy <= Y1
        return (
          <>
            {compose && <line x1={X(xMin)} y1={Y(xMin)} x2={X(xMax)} y2={Y(xMax)} stroke="var(--color-hi)" strokeDasharray="6 4" />}
            <path d={path(f)} fill="none" stroke="var(--color-side-a)" strokeWidth={2} strokeOpacity={0.85} />
            <path d={path(g)} fill="none" stroke="var(--color-side-b)" strokeWidth={2} strokeOpacity={0.85} />
            <path d={path(h)} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />
            {!compose && op !== 'prod' && (
              <>
                {/* stack the heights: f first, then g on top of it */}
                <line x1={X(x) - 4} x2={X(x) - 4} y1={Y(0)} y2={Y(clip(f(x)))} stroke="var(--color-side-a)" strokeWidth={4} />
                <line x1={X(x) + 4} x2={X(x) + 4} y1={Y(clip(f(x)))} y2={Y(clip(v))} stroke="var(--color-side-b)" strokeWidth={4} />
              </>
            )}
            {op === 'prod' && (
              <>
                <circle cx={X(x)} cy={Y(clip(f(x)))} r={pt} fill="var(--color-side-a)" />
                <circle cx={X(x)} cy={Y(clip(g(x)))} r={pt} fill="var(--color-side-b)" />
              </>
            )}
            {compose && (
              <>
                {/* x → inner(x), across to y = x so the output becomes the new input, then up to outer, then back to x */}
                <line x1={X(x)} y1={Y(0)} x2={X(x)} y2={Y(clip(u))} stroke={innerCol} strokeWidth={2} strokeDasharray="3 3" />
                {u >= -5 && u <= 5 && (
                  <>
                    <line x1={X(x)} y1={Y(u)} x2={X(u)} y2={Y(u)} stroke="var(--color-hi)" strokeWidth={1.6} strokeDasharray="3 3" />
                    <line x1={X(u)} y1={Y(u)} x2={X(u)} y2={Y(clip(v))} stroke={outerCol} strokeWidth={2} strokeDasharray="3 3" />
                    <line x1={X(u)} y1={Y(clip(v))} x2={X(x)} y2={Y(clip(v))} stroke="var(--color-side-c)" strokeWidth={1.6} strokeDasharray="3 3" />
                    {inView(u) && <circle cx={X(u)} cy={Y(u)} r={pt} fill="var(--color-hi)" />}
                  </>
                )}
                {inView(u) && <circle cx={X(x)} cy={Y(u)} r={pt} fill={innerCol} />}
              </>
            )}
            {inView(v) && <circle cx={X(x)} cy={Y(v)} r={pt} fill="var(--color-side-c)" />}
          </>
        )
      }}
    </ZoomPlane>
  )
}

export function CombiningFunctions() {
  const [op, setOp] = useState<Op>('sum')
  const [x, setX] = useState(1)
  const o = OPS[op]
  const fx = f(x), gx = g(x)

  const work: Record<Op, ReactNode> = {
    sum: <>{num(fx)} + ({num(gx)}) = {num(fx + gx)}</>,
    diff: <>{num(fx)} − ({num(gx)}) = {num(fx - gx)}</>,
    prod: <>{num(fx)} × ({num(gx)}) = {num(fx * gx)}</>,
    fog: <>g({num(x)}) = {num(gx)}, then f({num(gx)}) = {num(f(gx))}</>,
    gof: <>f({num(x)}) = {num(fx)}, then g({num(fx)}) = {num(g(fx))}</>,
  }

  return (
    <TopicPage slug="combining-functions">
      <Step kind="hook" title="Two functions, one result">
        <p>
          A phone plan charges a monthly fee plus data. A coupon takes $10 off and a sale takes 20% off. Real costs are built from smaller functions: added
          together, multiplied, or fed one into the next. Does the order you do them in matter?
        </p>
      </Step>

      <Step kind="play" title="Combine f and g">
        <Stage visual={<Picture op={op} x={x} />}>
          <p className="math text-lg">
            <A>f(x) = x + 2</A>, <B>g(x) = x² − 4</B>
          </p>
          <Segmented value={op} onChange={(v) => setOp(v as Op)} options={(Object.keys(OPS) as Op[]).map((k) => ({ value: k, label: OPS[k].label }))} />
          <Slider label="x" value={x} min={-4} max={4} step={0.5} onChange={setX} display={num(x)} />
          <Readout>
            <Row label={<A>f({num(x)})</A>} value={num(fx)} />
            <Row label={<B>g({num(x)})</B>} value={num(gx)} />
            <Row label={<C>{o.name}</C>} value={<span>{work[op]}</span>} />
            <Row label={<C>rule</C>} value={<span className="math">{o.rule}</span>} />
          </Readout>
          <p className="text-base text-muted">
            {op === 'fog' || op === 'gof'
              ? 'Follow the dashes: the first output slides across to the pink line y = x, which turns it into the next input.'
              : 'Adding or subtracting works one x at a time: stack the heights.'}
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why each rule works">
        <Derivation
          lines={[
            { math: <>(f + g)(x) = <A>f(x)</A> + <B>g(x)</B></>, note: 'at each x, add the two heights: that is all a sum of functions means' },
            { math: <>= (x + 2) + (x² − 4) = <C>x² + x − 2</C></>, note: 'collect like terms' },
            { math: <>domain of f + g = (domain of f) ∩ (domain of g)</>, note: 'you need both heights to exist, so x must be allowed in both' },
            { math: <>f(g(x)) = <A>f</A>(<B>x² − 4</B>) = (x² − 4) + 2 = <C>x² − 2</C></>, note: 'g goes first: its whole output is the input of f' },
            { math: <>g(f(x)) = <B>g</B>(<A>x + 2</A>) = (x + 2)² − 4 = <C>x² + 4x</C></>, note: 'f goes first this time' },
            { math: <>x² − 2 ≠ x² + 4x, so f(g(x)) ≠ g(f(x))</>, note: 'order matters: on a $50 item, $10 off then 20% off costs $32, but 20% off then $10 off costs $30' },
          ]}
        />
        <Callout>
          A composition undoes itself only for inverses: f(f⁻¹(x)) = x. That’s why the pink line y = x shows up here and on the{' '}
          <Link to="/inverse-functions" className="text-accent underline">inverse functions</Link> page.
        </Callout>
      </Step>

      <p className="mb-6 text-base text-muted">
        Next: <Link to="/composite-functions" className="text-accent underline">composite functions</Link>, where some inputs get stuck between the two.
      </p>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'f(x) = 2x and g(x) = x + 5. What is f(g(1))?', choices: ['7', '12', '10', '6'], answer: 1, explain: 'g(1) = 6 first, then f(6) = 12.', hint: 'Work from the inside out.' },
            { q: 'Same f and g. What is g(f(1))?', choices: ['7', '12', '10', '6'], answer: 0, explain: 'f(1) = 2 first, then g(2) = 7. Different from f(g(1)): order matters.', hint: 'This time f goes first.' },
            { q: 'f(3) = 4 and g(3) = −1. What is (f × g)(3)?', choices: ['3', '−4', '5', '12'], answer: 1, explain: '4 × (−1) = −4. Multiply the heights at the same x.' },
            { q: 'f has domain x ≥ 0 and g has domain x ≠ 2. What is the domain of f + g?', choices: ['all real numbers', 'x ≥ 0', 'x ≥ 0 and x ≠ 2', 'x ≠ 2'], answer: 2, explain: 'Both heights must exist, so x has to be in both domains.', hint: 'You need f(x) and g(x) at the same time.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
