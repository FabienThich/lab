import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the original x (the square's side) is side-a (sky), the small change h side-b (amber), the derivative (the
   answer) side-c (green), the tangent hi (pink). */

const SUP = ['', '', '²', '³', '⁴']
const pow = (n: number) => (n === 1 ? 'x' : `x${SUP[n]}`)
const deriv = (n: number) => (n === 1 ? '1' : n === 2 ? '2x' : `${n}x${SUP[n - 1]}`)

function Graphs({ n, a }: { n: number; a: number }) {
  const f = (x: number) => x ** n
  const d = (x: number) => n * x ** (n - 1)
  const m = d(a)
  return (
    <ZoomPlane xMin={-3} xMax={3} yMin={-4} yMax={8} xLabelEvery={1} yLabelEvery={2} box={24}>
      {({ pt, X, Y, path }) => (
        <>
          <path d={path(d)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} strokeDasharray="7 4" />
          <path d={path(f)} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
          <path d={path((x) => f(a) + m * (x - a), a - 1.4, a + 1.4)} fill="none" stroke="var(--color-hi)" strokeWidth={2.5} />
          <line x1={X(a)} x2={X(a)} y1={Y(Math.max(-4, Math.min(8, f(a))))} y2={Y(Math.max(-4, Math.min(8, m)))} stroke="var(--color-muted)" strokeDasharray="3 3" />
          {f(a) >= -4 && f(a) <= 8 && <circle cx={X(a)} cy={Y(f(a))} r={pt} fill="var(--color-hi)" />}
          {m >= -4 && m <= 8 && <circle cx={X(a)} cy={Y(m)} r={pt} fill="var(--color-side-c)" />}
        </>
      )}
    </ZoomPlane>
  )
}

/** a square of side x grows by h: the new area is two thin strips plus a tiny corner */
function GrowingSquare() {
  const s = 120, h = 28, o = 20
  return (
    <svg viewBox="0 0 190 190" className="mx-auto w-full max-w-[220px]">
      <rect x={o} y={o + h} width={s} height={s} fill="var(--color-side-a)" fillOpacity={0.25} stroke="var(--color-side-a)" strokeWidth={2} />
      <rect x={o + s} y={o + h} width={h} height={s} fill="var(--color-side-b)" fillOpacity={0.35} stroke="var(--color-side-b)" strokeWidth={2} />
      <rect x={o} y={o} width={s} height={h} fill="var(--color-side-b)" fillOpacity={0.35} stroke="var(--color-side-b)" strokeWidth={2} />
      <rect x={o + s} y={o} width={h} height={h} fill="var(--color-hi)" fillOpacity={0.35} stroke="var(--color-hi)" strokeWidth={2} />
      <text x={o + s / 2} y={o + h + s / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--color-side-a)">x²</text>
      <text x={o + s / 2} y={o + h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-b)">xh</text>
      <text x={o + s + h / 2} y={o + h + s / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-b)">xh</text>
      <text x={o + s + h / 2} y={o + h / 2 + 5} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-hi)">h²</text>
      <text x={o + s / 2} y={o + h + s + 18} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-a)">x</text>
      <text x={o + s + h / 2} y={o + h + s + 18} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-b)">h</text>
    </svg>
  )
}

export function PowerRule() {
  const [n, setN] = useState(2)
  const [a, setA] = useState(1)
  const m = n * a ** (n - 1)

  return (
    <TopicPage slug="power-rule">
      <Step kind="hook" title="A shortcut for every slope">
        <p>
          On the <Link to="/rates-of-change" className="text-accent underline">rates of change</Link> page, each tangent slope took a page of algebra.
          Calculus students find slopes in one line: the slope of x³ is 3x². Where does that shortcut come from, and why does the power drop by one?
        </p>
      </Step>

      <Step kind="play" title="Turn slopes into a graph">
        <Stage visual={<Graphs n={n} a={a} />}>
          <Segmented value={String(n)} onChange={(v) => setN(Number(v))} options={[1, 2, 3, 4].map((k) => ({ value: String(k), label: pow(k) }))} />
          <Slider label={<H>point x = a</H>} value={a} min={-2} max={2} step={0.25} onChange={setA} display={num(a)} color="var(--color-hi)" />
          <Readout>
            <Row label="f(a)" value={num(a ** n, 3)} />
            <Row label={<H>slope of the tangent</H>} value={num(m, 3)} />
            <Row label={<C>f′(x)</C>} value={<span className="math">{deriv(n)}</span>} />
          </Readout>
          <p className="text-base text-muted">
            Move the point. The tangent’s slope becomes the height of the green dot, and the green dots trace the graph of f′(x) = {deriv(n)}.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why the power comes down">
        <div className="grid items-center gap-4 md:grid-cols-[1fr_220px]">
          <Derivation
            lines={[
              { math: <>(<A>x</A> + <B>h</B>)² = <A>x²</A> + 2<A>x</A><B>h</B> + <H>h²</H></>, note: 'the square grows by two strips and a tiny corner (the picture)' },
              { math: <><Frac n="(x + h)² − x²" d="h" /> = <Frac n="2xh + h²" d="h" /> = 2x + h</>, note: 'the slope of the secant: the growth divided by the change' },
              { math: <><C>f′(x)</C> = lim<sub>h→0</sub> (2x + h) = <C>2x</C></>, note: 'the corner h² shrinks away much faster than the strips' },
              { math: <>(x + h)<sup>n</sup> = x<sup>n</sup> + <strong>n</strong>x<sup>n−1</sup>h + (terms with h², h³, …)</>, note: <>the second row of <Link to="/pascals-triangle" className="text-accent underline">Pascal’s triangle</Link> is always n</> },
              { math: <><Frac n={<>(x + h)<sup>n</sup> − x<sup>n</sup></>} d="h" /> = nx<sup>n−1</sup> + (terms with h, h², …)</>, note: 'subtract xⁿ, then divide by h' },
              { math: <><C>f′(x) = nx<sup>n−1</sup></C></>, note: 'let h → 0: every term that still has an h vanishes' },
            ]}
          />
          <GrowingSquare />
        </div>
        <Callout>
          The same picture works in 3D: a cube of side x grows by three thin slabs of area x², so the slope of x³ is <Eq>3x²</Eq>. The power drops by
          one because you lose one dimension: volume grows by area, area grows by length.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'What is the derivative of x⁵?', choices: ['5x⁴', 'x⁴', '5x⁵', '4x⁵'], answer: 0, explain: 'Bring the 5 down and lower the power by one: 5x⁴.', hint: 'f′(x) = nxⁿ⁻¹.' },
            { q: 'What is the slope of y = x³ at x = 2?', choices: ['8', '6', '12', '3'], answer: 2, explain: 'f′(x) = 3x², so f′(2) = 3(4) = 12.', hint: 'Find f′(x) first, then put in x = 2.' },
            { q: 'In (x + h)² = x² + 2xh + h², which term disappears when you take the limit?', choices: ['x²', '2xh', 'h²', 'none'], answer: 2, explain: 'Divided by h, the corner h² becomes h, which goes to 0. The strips 2xh become 2x, which stays.', hint: 'Which piece is the tiny corner?' },
            { q: <>What is the derivative of <Frac n="x⁴" d="2" />?</>, choices: ['2x³', '4x³', <Frac key="a" n="x³" d="2" />, '2x⁴'], answer: 0, explain: <><Frac n="1" d="2" /> × 4x³ = 2x³: a constant multiple just comes along.</>, hint: 'Differentiate x⁴, then halve it.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
