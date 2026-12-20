import { useState, type ReactNode } from 'react'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'

/* Colours: approaching from the left is side-a (sky), from the right side-b (amber), the limit side-c (green), the hole hi (pink). */

type CaseId = 'hole' | 'jump' | 'blow'
type Case = {
  name: string
  formula: ReactNode
  f: (x: number) => number
  /** the y-value each side heads for (Infinity when it grows without bound) */
  left: number
  right: number
  verdict: ReactNode
}
const A0 = 2 // every case is about x → 2

const CASES: Record<CaseId, Case> = {
  hole: {
    name: 'A hole',
    formula: <>f(x) = <Frac n="x² − 4" d="x − 2" /></>,
    f: (x) => x + 2, // (x² − 4)/(x − 2) is x + 2 everywhere except x = 2
    left: 4,
    right: 4,
    verdict: <>Both sides head for <C>4</C>, so the limit is <C>4</C>, even though f(2) doesn’t exist.</>,
  },
  jump: {
    name: 'A jump',
    formula: <>f(x) = x + 1 for x &lt; 2, and x − 2 for x ≥ 2</>,
    f: (x) => (x < A0 ? x + 1 : x - 2),
    left: 3,
    right: 0,
    verdict: <>The left heads for <A>3</A> and the right for <B>0</B>. They disagree, so the limit does not exist.</>,
  },
  blow: {
    name: 'Blows up',
    formula: <>f(x) = <Frac n="1" d="(x − 2)²" /></>,
    f: (x) => 1 / (x - A0) ** 2,
    left: Infinity,
    right: Infinity,
    verdict: <>Both sides grow without bound. No number is being approached, so the limit does not exist (we write ∞ to say how it fails).</>,
  },
}

const HS = [2, 1, 0.5, 0.1, 0.01, 0.001]
const fmt = (v: number) => {
  if (!Number.isFinite(v)) return '∞'
  if (Math.abs(v) >= 10000) return Math.round(v).toLocaleString()
  const t = Math.abs(v).toFixed(4).replace(/\.?0+$/, '')
  return t === '0' ? '0' : `${v < 0 ? '−' : ''}${t}`
}

function Approach({ c, h }: { c: Case; h: number }) {
  const xl = A0 - h, xr = A0 + h
  const yl = c.f(xl), yr = c.f(xr)
  const clampY = (y: number) => Math.max(-2.6, Math.min(8.6, y))
  return (
    <ZoomPlane xMin={-2} xMax={6} yMin={-2} yMax={8} box={30}>
      {({ pt, X, Y, path, xMin, yMin, yMax }) => (
        <>
          {c === CASES.blow && <line x1={X(A0)} x2={X(A0)} y1={Y(yMax)} y2={Y(yMin)} stroke="var(--color-muted)" strokeDasharray="4 4" />}
          {c === CASES.jump ? (
            <>
              <path d={path(c.f, -2, A0 - 0.001)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
              <path d={path(c.f, A0, 6)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
              <circle cx={X(A0)} cy={Y(3)} r={pt * 1.15} fill="var(--color-panel-2)" stroke="var(--color-side-c)" strokeWidth={2} />
              <circle cx={X(A0)} cy={Y(0)} r={pt} fill="var(--color-side-c)" />
            </>
          ) : (
            <path d={path(c.f)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
          )}
          {c === CASES.hole && <circle cx={X(A0)} cy={Y(4)} r={pt * 1.15} fill="var(--color-panel-2)" stroke="var(--color-hi)" strokeWidth={2.2} />}
          {/* the two points closing in */}
          {[
            { x: xl, y: yl, col: 'var(--color-side-a)' },
            { x: xr, y: yr, col: 'var(--color-side-b)' },
          ].map((p, i) => (
            <g key={i}>
              <line x1={X(p.x)} x2={X(p.x)} y1={Y(0)} y2={Y(clampY(p.y))} stroke={p.col} strokeDasharray="3 3" />
              <line x1={X(xMin)} x2={X(p.x)} y1={Y(clampY(p.y))} y2={Y(clampY(p.y))} stroke={p.col} strokeDasharray="3 3" strokeOpacity={0.6} />
              {p.y < 8.6 && <circle cx={X(p.x)} cy={Y(p.y)} r={pt} fill={p.col} />}
            </g>
          ))}
        </>
      )}
    </ZoomPlane>
  )
}

export function Limits() {
  const [id, setId] = useState<CaseId>('hole')
  const [hi, setHi] = useState(1)
  const c = CASES[id]
  const h = HS[hi]

  return (
    <TopicPage slug="limits">
      <Step kind="hook" title="What is 0 divided by 0?">
        <p>
          Put x = 2 into <Eq><Frac n="x² − 4" d="x − 2" /></Eq> and you get <Eq><Frac n="0" d="0" /></Eq>, which means nothing. But the graph clearly goes
          somewhere near x = 2. A <strong>limit</strong> asks a different question: not “what is f(2)?” but “what is f(x) heading for as x gets close to 2?”
        </p>
      </Step>

      <Step kind="play" title="Close in from both sides">
        <Stage visual={<Approach c={c} h={h} />}>
          <Segmented value={id} onChange={(v) => setId(v as CaseId)} options={(Object.keys(CASES) as CaseId[]).map((k) => ({ value: k, label: CASES[k].name }))} />
          <p className="math text-lg">{c.formula}</p>
          <Slider label={<>distance from 2: <H>h</H></>} value={hi} min={0} max={HS.length - 1} onChange={setHi} display={`h = ${h}`} color="var(--color-hi)" />
          <Readout>
            <Row label={<A>left: x = {fmt(A0 - h)}</A>} value={<A>f = {fmt(c.f(A0 - h))}</A>} />
            <Row label={<B>right: x = {fmt(A0 + h)}</B>} value={<B>f = {fmt(c.f(A0 + h))}</B>} />
          </Readout>
          <p className="text-base">{hi >= 3 ? c.verdict : 'Slide h smaller and watch where both points are heading.'}</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why the hole has a limit, and why it matters">
        <Derivation
          lines={[
            { math: <><Frac n="x² − 4" d="x − 2" /> = <Frac n="(x − 2)(x + 2)" d="x − 2" /></>, note: 'factor the top: a difference of squares' },
            { math: <>= x + 2, for every x ≠ 2</>, note: 'cancel (x − 2): allowed because x is never exactly 2, only close to it' },
            { math: <>lim<sub>x→2</sub> <Frac n="x² − 4" d="x − 2" /> = 2 + 2 = <C>4</C></>, note: 'the graph is the line y = x + 2 with one point missing: the pink hole' },
            { math: <>lim<sub>x→a</sub> f(x) = L only if <A>lim<sub>x→a⁻</sub></A> = <B>lim<sub>x→a⁺</sub></B> = L</>, note: 'the left and right must agree on one number: the jump fails this, and so does blowing up' },
          ]}
        />
        <Callout>
          <p className="mb-2 font-semibold">Why calculus needs this: every slope is a 0 over 0</p>
          <p>
            The slope of a secant from x = 3 to x = 3 + h on y = x² is <Eq><Frac n="(3 + h)² − 9" d="h" /></Eq>. Set h = 0 and you get <Eq><Frac n="0" d="0" /></Eq>.
            Expand instead: <Eq><Frac n="9 + 6h + h² − 9" d="h" /> = <Frac n="h(6 + h)" d="h" /> = 6 + h</Eq>, which heads for <C>6</C> as h → 0. That limit is
            the slope of the tangent at x = 3: the derivative.
          </p>
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: <>What is lim<sub>x→3</sub> <Frac n="x² − 9" d="x − 3" />?</>, choices: ['0', '3', '6', 'It does not exist'], answer: 2, explain: '(x² − 9) = (x − 3)(x + 3). Cancel (x − 3) to get x + 3, which is 6 at x = 3.', hint: 'Factor the top as a difference of squares.' },
            { q: 'From the left f(x) → 5 and from the right f(x) → 5, but f(1) = 2. What is the limit as x → 1?', choices: ['2', '5', 'It does not exist', '7'], answer: 1, explain: 'A limit only cares about where f(x) is heading near x = 1, not the value at x = 1. Both sides agree on 5.', hint: 'Does the value exactly at x = 1 matter?' },
            { q: 'Left side → 1, right side → 4. The limit is…', choices: ['1', '2.5', '4', 'does not exist'], answer: 3, explain: 'The two sides disagree, so there is no single number to head for.', hint: 'Both sides have to agree.' },
            { q: 'For y = x², the secant slope from 3 to 3 + h simplifies to 6 + h. What is the slope of the tangent at x = 3?', choices: ['6 + h', '6', '9', '0'], answer: 1, explain: 'Let h → 0: 6 + h heads for 6.', hint: 'Take the limit as h → 0.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
