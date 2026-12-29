import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Frac, H, Handle, Par, Readout, Row, Segmented, Sqrt, Stage, Step, Up } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num } from '../lib/math'

/* Colours: f is side-a (sky), g side-b (amber), the composite and the inputs that work side-c (green), the place an input
   gets stuck hi (pink). */

type FnId = 'shift' | 'line' | 'square' | 'root' | 'recip'
type Needs = 'all' | 'nonneg' | 'nonzero'
type Fn = {
  label: ReactNode
  f: (u: number) => number
  /** the rule with `u` put in; `whole` is true when u is a single letter, so it needs no brackets */
  rule: (u: ReactNode, whole: boolean) => ReactNode
  needs: Needs
}
const br = (u: ReactNode, whole: boolean) => (whole ? u : <Par>{u}</Par>)
const FNS: Record<FnId, Fn> = {
  shift: { label: 'x − 3', f: (u) => u - 3, rule: (u) => <>{u} − 3</>, needs: 'all' },
  line: { label: '2x + 4', f: (u) => 2 * u + 4, rule: (u, w) => <>2{br(u, w)} + 4</>, needs: 'all' },
  square: { label: 'x²', f: (u) => u * u, rule: (u, w) => <>{br(u, w)}{w ? '²' : <Up>2</Up>}</>, needs: 'all' },
  root: { label: '√x', f: (u) => (u < 0 ? NaN : Math.sqrt(u)), rule: (u) => <Sqrt>{u}</Sqrt>, needs: 'nonneg' },
  recip: { label: <Frac n="1" d="x" />, f: (u) => (u === 0 ? NaN : 1 / u), rule: (u) => <Frac n="1" d={u} />, needs: 'nonzero' },
}
const IDS = Object.keys(FNS) as FnId[]
const OPTIONS = IDS.map((id) => ({ value: id, label: FNS[id].label }))

/** the x-values that make it through both machines: from `min` on (open = min itself fails), or everything but `hole` */
type Domain = { min?: number; open?: boolean; hole?: number }
const DOMAIN: Record<FnId, Record<Needs, Domain>> = {
  shift: { all: {}, nonneg: { min: 3 }, nonzero: { hole: 3 } },
  line: { all: {}, nonneg: { min: -2 }, nonzero: { hole: -2 } },
  square: { all: {}, nonneg: {}, nonzero: { hole: 0 } },
  root: { all: { min: 0 }, nonneg: { min: 0 }, nonzero: { min: 0, open: true } },
  recip: { all: { hole: 0 }, nonneg: { min: 0, open: true }, nonzero: { hole: 0 } },
}
const domainText = (d: Domain) =>
  d.min !== undefined ? `x ${d.open ? '>' : '≥'} ${num(d.min)}` : d.hole !== undefined ? `x ≠ ${num(d.hole)}` : 'all real numbers'
const NEED_TEXT: Record<Needs, string> = { all: '', nonneg: 'a square root needs 0 or more', nonzero: 'you can’t divide by 0' }

type Machine = { name: string; id: FnId; col: string }

function Machines({ first, second, x, setX }: { first: Machine; second: Machine; x: number; setX: (x: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const L = 40, unit = 40, axis = 236
  const X = (v: number) => L + (v + 6) * unit
  const drag = useSvgDrag(svgRef, (p) => setX(clamp(Math.round((((p.x - L) / unit) - 6) * 2) / 2, -6, 6)))
  const u = FNS[first.id].f(x)
  const y = FNS[second.id].f(u)
  const stuck = Number.isNaN(u) ? 0 : Number.isNaN(y) ? 1 : -1
  const dom = DOMAIN[first.id][FNS[second.id].needs]

  const box = (bx: number, m: Machine, i: number) => (
    <g>
      <rect x={bx} y={52} width={120} height={84} rx={12} fill={m.col} fillOpacity={0.12} stroke={stuck === i ? 'var(--color-hi)' : m.col} strokeWidth={stuck === i ? 4 : 2.5} />
      <text x={bx + 60} y={80} textAnchor="middle" fontSize={20} fontWeight={700} fill={m.col}>{m.name}</text>
      <foreignObject x={bx} y={86} width={120} height={48}>
        <div className="math flex h-full items-center justify-center text-lg text-ink">{FNS[m.id].rule('x', true)}</div>
      </foreignObject>
    </g>
  )
  const arrow = (x1: number, x2: number, on: boolean) => (
    <path d={`M${x1},94 H${x2} M${x2 - 7},88 L${x2},94 L${x2 - 7},100`} fill="none" stroke="var(--color-muted)" strokeWidth={2} strokeOpacity={on ? 1 : 0.25} />
  )
  const value = (cx: number, v: number, col: string, on: boolean) => (
    <text x={cx} y={101} textAnchor="middle" fontSize={20} fontWeight={700} fill={col}>{on ? num(v, 2) : '✕'}</text>
  )

  return (
    <svg ref={svgRef} viewBox="0 0 560 290">
      {value(28, x, 'var(--color-ink)', true)}
      {arrow(52, 78, true)}
      {box(84, first, 0)}
      {arrow(208, 232, stuck !== 0)}
      {value(268, u, stuck === 0 ? 'var(--color-hi)' : first.col, stuck !== 0)}
      {arrow(302, 326, stuck !== 0)}
      {box(332, second, 1)}
      {arrow(456, 480, stuck < 0)}
      {value(518, y, stuck < 0 ? 'var(--color-side-c)' : 'var(--color-hi)', stuck < 0)}
      <text x={28} y={34} textAnchor="middle" fontSize={13} fill="var(--color-muted)">in</text>
      <text x={268} y={34} textAnchor="middle" fontSize={13} fill="var(--color-muted)">out, then in again</text>
      <text x={518} y={34} textAnchor="middle" fontSize={13} fill="var(--color-muted)">out</text>
      {stuck >= 0 && (
        <text x={stuck === 0 ? 144 : 392} y={158} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-hi)">
          stuck: {NEED_TEXT[FNS[stuck === 0 ? first.id : second.id].needs]}
        </text>
      )}

      {/* the number line: green where x makes it all the way through */}
      <text x={280} y={196} textAnchor="middle" fontSize={13} fill="var(--color-muted)">green: every x that makes it through both machines (the domain)</text>
      <line x1={L - 14} x2={X(6) + 14} y1={axis} y2={axis} stroke="var(--color-line)" strokeWidth={3} />
      <line x1={dom.min !== undefined ? X(dom.min) : L - 14} x2={X(6) + 14} y1={axis} y2={axis} stroke="var(--color-side-c)" strokeWidth={6} />
      {Array.from({ length: 13 }, (_, i) => i - 6).map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={axis - 7} y2={axis + 7} stroke="var(--color-muted)" />
          <text x={X(v)} y={axis + 28} textAnchor="middle" fontSize={13} fill="var(--color-muted)">{num(v)}</text>
        </g>
      ))}
      {dom.min !== undefined && <circle cx={X(dom.min)} cy={axis} r={7} fill={dom.open ? 'var(--color-panel-2)' : 'var(--color-side-c)'} stroke="var(--color-side-c)" strokeWidth={2.5} />}
      {dom.hole !== undefined && <circle cx={X(dom.hole)} cy={axis} r={7} fill="var(--color-panel-2)" stroke="var(--color-hi)" strokeWidth={2.5} />}
      <Handle x={X(x)} y={axis} color={stuck < 0 ? 'var(--color-ink)' : 'var(--color-hi)'} onPointerDown={drag} label="x" />
    </svg>
  )
}

export function CompositeFunctions() {
  const [fId, setF] = useState<FnId>('root')
  const [gId, setG] = useState<FnId>('shift')
  const [order, setOrder] = useState<'fg' | 'gf'>('fg')
  const [x, setX] = useState(4)
  const f: Machine = { name: 'f', id: fId, col: 'var(--color-side-a)' }
  const g: Machine = { name: 'g', id: gId, col: 'var(--color-side-b)' }
  const [first, second] = order === 'fg' ? [g, f] : [f, g]
  const inner = FNS[first.id].rule('x', true)

  return (
    <TopicPage slug="composite-functions">
      <Step kind="hook" title="The coupon and the sale">
        <p>
          A jacket costs $50. You have a $10-off coupon, and the store is taking 20% off. Coupon first, you pay $32. Sale first, you pay $30. Same
          two steps, different price. A <strong>composite function</strong> feeds the output of one function into another. So which one goes first,
          and can every number make it through both?
        </p>
      </Step>

      <Step kind="play" title="Send x through two machines">
        <Stage visual={<Machines first={first} second={second} x={x} setX={setX} />}>
          <Segmented value={order} onChange={setOrder} options={[{ value: 'fg', label: 'f(g(x)): g first' }, { value: 'gf', label: 'g(f(x)): f first' }]} />
          <div>
            <p className="mb-1 text-sm font-semibold"><A>f(x) =</A></p>
            <Segmented value={fId} onChange={setF} options={OPTIONS} />
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold"><B>g(x) =</B></p>
            <Segmented value={gId} onChange={setG} options={OPTIONS} />
          </div>
          <Readout>
            <Row label={<C>{order === 'fg' ? 'f(g(x))' : 'g(f(x))'}</C>} value={<C><span className="math">{FNS[second.id].rule(inner, false)}</span></C>} />
            <Row label={<C>domain</C>} value={<C>{domainText(DOMAIN[first.id][FNS[second.id].needs])}</C>} />
          </Readout>
          <p className="text-base text-muted">
            Drag x along the number line. An input can get stuck in the first machine, or come out of the first and get stuck in the second. Then
            switch the order.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="The rule, and where its domain comes from">
        <Derivation
          lines={[
            { math: <>(f ∘ g)(x) = <A>f</A>(<B>g(x)</B>)</>, note: 'read it from the inside out: x goes into g, and all of g(x) goes into f' },
            { math: <><A>f(x) = √x</A>, <B>g(x) = x − 3</B></>, note: 'the two machines the picture starts with' },
            { math: <>f(g(x)) = <C>√(x − 3)</C></>, note: 'replace every x in f with the whole of g(x)' },
            { math: <>x − 3 ≥ 0, so <C>x ≥ 3</C></>, note: 'domain: x must be allowed into g, and the output g(x) must be allowed into f' },
            { math: <>g(f(x)) = <C>√x − 3</C>, with <C>x ≥ 0</C></>, note: 'the other order gives a different rule and a different domain' },
          ]}
        />
        <Callout>
          <p className="mb-2 font-semibold">The hidden domain</p>
          <p>
            Let f(x) = x² and g(x) = √x. Then f(g(x)) = (√x)² = x, which looks as if it accepts every number. It doesn’t: −4 gets stuck in the square
            root before f ever sees it. The domain is <H>x ≥ 0</H>. Find the domain <em>before</em> you simplify.
          </p>
        </Callout>
        <h3 className="pt-2 text-lg font-semibold">Run the second machine backwards</h3>
        <Derivation
          lines={[
            { math: <><A>f(x) = 2x + 4</A>, <B>f⁻¹(x) = <Frac n="x − 4" d="2" /></B></>, note: <>the <Link to="/inverse-functions" className="text-accent underline">inverse</Link> undoes the steps in reverse order: subtract 4, then divide by 2</> },
            { math: <>f(f⁻¹(x)) = 2<Par><Frac n="x − 4" d="2" /></Par> + 4</>, note: 'put the inverse into f' },
            { math: <>= (x − 4) + 4 = <C>x</C></>, note: 'every step is undone, so x comes out unchanged. This is how you check that two functions are inverses' },
          ]}
        />
        <h3 className="pt-2 text-lg font-semibold">Undo both machines</h3>
        <Derivation
          lines={[
            { math: <>y = <A>f</A>(<B>g(x)</B>)</>, note: 'g goes first, f goes last. To get x back, undo them one at a time' },
            { math: <><A>f⁻¹</A>(y) = <B>g(x)</B></>, note: 'undo f first: it is on the outside' },
            { math: <><B>g⁻¹</B>(<A>f⁻¹</A>(y)) = x</>, note: 'then undo g, and x is on its own' },
            { math: <>(f ∘ g)⁻¹(x) = <C>g⁻¹(f⁻¹(x))</C></>, note: 'so the inverse of a composite uses both inverses in the opposite order, like shoes and socks: last on, first off' },
          ]}
        />
        <Callout>
          <p className="mb-2 font-semibold">Taking a composite apart</p>
          <p>
            To split h(x) = (3x + 1)⁵, ask what you would do <em>first</em> with a calculator: work out 3x + 1. That is the inside, <B>g(x) = 3x + 1</B>.
            What you do last is the outside, <A>f(x) = x⁵</A>. In calculus, the chain rule starts with this step.
          </p>
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'f(x) = x² + 1 and g(x) = x − 2. What is f(g(x))?', choices: ['x² − 1', 'x² − 4x + 5', 'x² + 5', '(x² + 1)(x − 2)'], answer: 1, explain: '(x − 2)² + 1 = x² − 4x + 4 + 1.', hint: 'Replace x in f with all of x − 2, in brackets.' },
            { q: 'f(x) = √x and g(x) = x + 5. What is the domain of f(g(x))?', choices: ['x ≥ 0', 'x ≥ 5', 'x ≥ −5', 'all real numbers'], answer: 2, explain: 'f(g(x)) = √(x + 5), so x + 5 ≥ 0.', hint: 'What has to be 0 or more?' },
            { q: 'f(x) = x² and g(x) = √x. What is the domain of f(g(x))?', choices: ['x ≥ 0', 'all real numbers', 'x > 0', 'x ≠ 0'], answer: 0, explain: 'The rule simplifies to x, but x has to go through the square root first.', hint: 'Can −4 get through the first machine?' },
            { q: 'h(x) = √(2x − 7) and h(x) = f(g(x)). Which pair works?', choices: ['f(x) = 2x − 7, g(x) = √x', 'f(x) = √(2x), g(x) = 7', 'f(x) = x − 7, g(x) = √(2x)', 'f(x) = √x, g(x) = 2x − 7'], answer: 3, explain: 'You work out 2x − 7 first, so it is the inside function g.', hint: 'Which step would you do first?' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
