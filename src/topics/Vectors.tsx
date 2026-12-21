import { useRef, useState } from 'react'
import { Plane, type PlaneApi } from '../components/Plane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Frac, H, Handle, Readout, Row, Segmented, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num } from '../lib/math'

/* Colours: u is side-a (sky), v side-b (amber), the result (u + v, the projection, the area) side-c (green), the angle
   θ hi (pink). */

type Mode = 'add' | 'dot' | 'cross'
type V = { x: number; y: number }
const fmt = (v: V) => `[${num(v.x)}, ${num(v.y)}]`
const len = (v: V) => Math.hypot(v.x, v.y)

function Arrow({ from, to, col, w = 3, api }: { from: V; to: V; col: string; w?: number; api: PlaneApi }) {
  const { X, Y } = api
  const x1 = X(from.x), y1 = Y(from.y), x2 = X(to.x), y2 = Y(to.y)
  const a = Math.atan2(y2 - y1, x2 - x1), s = 11
  if (Math.hypot(x2 - x1, y2 - y1) < 2) return null
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * s * 0.8} y2={y2 - Math.sin(a) * s * 0.8} stroke={col} strokeWidth={w} />
      <path d={`M${x2},${y2} L${x2 - s * Math.cos(a - 0.4)},${y2 - s * Math.sin(a - 0.4)} L${x2 - s * Math.cos(a + 0.4)},${y2 - s * Math.sin(a + 0.4)} Z`} fill={col} />
    </g>
  )
}

function Picture({ u, v, setU, setV, mode }: { u: V; v: V; setU: (p: V) => void; setV: (p: V) => void; mode: Mode }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const view = useRef<PlaneApi | null>(null)
  const snap = (px: number, py: number): V => {
    const p = view.current ? view.current.fromPx(px, py) : { x: 0, y: 0 }
    return { x: clamp(Math.round(p.x), -6, 6), y: clamp(Math.round(p.y), -6, 6) }
  }
  const dragU = useSvgDrag(svgRef, (p) => { const q = snap(p.x, p.y); if (q.x || q.y) setU(q) })
  const dragV = useSvgDrag(svgRef, (p) => { const q = snap(p.x, p.y); if (q.x || q.y) setV(q) })
  const O = { x: 0, y: 0 }
  const sum = { x: u.x + v.x, y: u.y + v.y }
  const k = (u.x * v.x + u.y * v.y) / (len(v) ** 2) // the shadow of u on v, as a multiple of v
  const proj = { x: k * v.x, y: k * v.y }
  return (
    <Plane xMin={-7} xMax={7} yMin={-7} yMax={7} box={26} svgRef={svgRef}>
      {(api) => {
        view.current = api
        const { X, Y, pt } = api
        const a1 = Math.atan2(u.y, u.x), a2 = Math.atan2(v.y, v.x)
        let d = a2 - a1
        while (d > Math.PI) d -= 2 * Math.PI
        while (d < -Math.PI) d += 2 * Math.PI
        const r = 26
        const arc = `M${X(0) + r * Math.cos(a1)},${Y(0) - r * Math.sin(a1)} A${r},${r} 0 0 ${d > 0 ? 0 : 1} ${X(0) + r * Math.cos(a2)},${Y(0) - r * Math.sin(a2)}`
        return (
          <>
            {mode === 'add' && (
              <>
                <line x1={X(u.x)} y1={Y(u.y)} x2={X(sum.x)} y2={Y(sum.y)} stroke="var(--color-side-b)" strokeWidth={2} strokeDasharray="6 4" />
                <line x1={X(v.x)} y1={Y(v.y)} x2={X(sum.x)} y2={Y(sum.y)} stroke="var(--color-side-a)" strokeWidth={2} strokeDasharray="6 4" />
                <Arrow from={O} to={sum} col="var(--color-side-c)" w={3.5} api={api} />
              </>
            )}
            {mode === 'dot' && (
              <>
                <line x1={X(-7 * v.x)} y1={Y(-7 * v.y)} x2={X(7 * v.x)} y2={Y(7 * v.y)} stroke="var(--color-side-b)" strokeOpacity={0.25} />
                <line x1={X(u.x)} y1={Y(u.y)} x2={X(proj.x)} y2={Y(proj.y)} stroke="var(--color-muted)" strokeDasharray="4 3" />
                <Arrow from={O} to={proj} col="var(--color-side-c)" w={5} api={api} />
                <path d={arc} fill="none" stroke="var(--color-hi)" strokeWidth={2} />
              </>
            )}
            {mode === 'cross' && (
              <>
                <polygon points={`${X(0)},${Y(0)} ${X(u.x)},${Y(u.y)} ${X(sum.x)},${Y(sum.y)} ${X(v.x)},${Y(v.y)}`} fill="var(--color-side-c)" fillOpacity={0.22} stroke="var(--color-side-c)" />
                <path d={arc} fill="none" stroke="var(--color-hi)" strokeWidth={2} />
              </>
            )}
            <Arrow from={O} to={u} col="var(--color-side-a)" api={api} />
            <Arrow from={O} to={v} col="var(--color-side-b)" api={api} />
            <Handle x={X(u.x)} y={Y(u.y)} size={pt} color="var(--color-side-a)" onPointerDown={dragU} label="u" />
            <Handle x={X(v.x)} y={Y(v.y)} size={pt} color="var(--color-side-b)" onPointerDown={dragV} label="v" />
          </>
        )
      }}
    </Plane>
  )
}

export function Vectors() {
  const [u, setU] = useState<V>({ x: 4, y: 1 })
  const [v, setV] = useState<V>({ x: 1, y: 3 })
  const [mode, setMode] = useState<Mode>('add')
  const dot = u.x * v.x + u.y * v.y
  const cos = dot / (len(u) * len(v))
  const th = (Math.acos(clamp(cos, -1, 1)) * 180) / Math.PI
  const area = Math.abs(u.x * v.y - u.y * v.x)

  return (
    <TopicPage slug="vectors">
      <Step kind="hook" title="Arrows you can do math with">
        <p>
          A plane flies north while the wind blows east. Where does it actually go? A sailboat’s sail catches only part of the wind. How much? A vector
          is an arrow with a length and a direction, written as components like [4, 1]. Three operations answer all of these questions, and each one
          is a picture.
        </p>
      </Step>

      <Step kind="play" title="Drag the tips of u and v">
        <Stage visual={<Picture u={u} v={v} setU={setU} setV={setV} mode={mode} />}>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'add', label: 'Add' }, { value: 'dot', label: 'Dot product' }, { value: 'cross', label: 'Area (cross)' }]} />
          <Readout>
            <Row label={<A>u</A>} value={<A>{fmt(u)}</A>} />
            <Row label={<B>v</B>} value={<B>{fmt(v)}</B>} />
            {mode === 'add' && <Row label={<C>u + v</C>} value={<C>[{num(u.x)} + {num(v.x)}, {num(u.y)} + {num(v.y)}] = {fmt({ x: u.x + v.x, y: u.y + v.y })}</C>} />}
            {mode === 'add' && <Row label={<C>|u + v|</C>} value={<C>{num(len({ x: u.x + v.x, y: u.y + v.y }), 2)}</C>} />}
            {mode === 'dot' && <Row label="u · v = u₁v₁ + u₂v₂" value={`${num(u.x * v.x)} + ${num(u.y * v.y)} = ${num(dot)}`} />}
            {mode === 'dot' && <Row label="|u||v| cos θ" value={`${num(len(u), 2)} × ${num(len(v), 2)} × ${num(cos, 3)} = ${num(len(u) * len(v) * cos, 2)}`} />}
            {mode !== 'add' && <Row label={<H>angle θ</H>} value={<H>{num(th, 1)}°</H>} />}
            {mode === 'cross' && <Row label={<C>parallelogram area |u₁v₂ − u₂v₁|</C>} value={<C>|{num(u.x)}({num(v.y)}) − {num(u.y)}({num(v.x)})| = {num(area)}</C>} />}
            {mode === 'cross' && <Row label="|u||v| sin θ" value={num(len(u) * len(v) * Math.sin((th * Math.PI) / 180), 2)} />}
          </Readout>
          <p className="text-base text-muted">
            {mode === 'add' && 'Put v’s tail on u’s tip (dashed): the green arrow goes straight to the end. Components add separately.'}
            {mode === 'dot' && 'The green arrow is u’s shadow on v’s line. Make θ = 90° and the dot product is 0; go past 90° and it turns negative.'}
            {mode === 'cross' && 'The green parallelogram is built from u and v. Line them up and the area collapses to 0.'}
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Where the formulas come from">
        <Derivation
          lines={[
            { math: <><A>u</A> + <B>v</B> = [u₁ + v₁, u₂ + v₂]</>, note: 'tip to tail: the across moves add, and the up moves add' },
            { math: <>|u| = √(u₁² + u₂²)</>, note: 'Pythagoras on the components (in 3-D, √(x² + y² + z²): Pythagoras twice)' },
            { math: <>|u − v|² = |u|² + |v|² − 2|u||v| cos θ</>, note: 'the cosine law on the triangle made by u, v and u − v' },
            { math: <>(u₁ − v₁)² + (u₂ − v₂)² = u₁² + u₂² + v₁² + v₂² − 2|u||v| cos θ</>, note: 'write the same lengths with components' },
            { math: <>u₁v₁ + u₂v₂ = |u||v| cos θ = u · v</>, note: 'expand and cancel the squares: both forms of the dot product are equal' },
            { math: <>cos θ = <Frac n="u · v" d="|u||v|" /></>, note: 'so the dot product finds angles; u · v = 0 exactly when u ⊥ v' },
            { math: <><C>area</C> = base × height = |u| · |v| sin θ = |u₁v₂ − u₂v₁|</>, note: 'the parallelogram: the height is |v| sin θ. In 3-D this is the length of the cross product |u × v|' },
          ]}
        />
        <Callout>
          The cross product u × v of two 3-D vectors is a new vector perpendicular to both, and its length is the green area. In 2-D only its length
          survives: u₁v₂ − u₂v₁.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'u = [2, 5] and v = [3, −1]. What is u + v?', choices: ['[5, 4]', '[6, −5]', '[−1, 6]', '[5, 6]'], answer: 0, explain: 'Add matching components: [2 + 3, 5 + (−1)].' },
            { q: 'u = [3, 4]. What is |u|?', choices: ['5', '7', '25', '√7'], answer: 0, explain: '√(9 + 16) = √25 = 5.', hint: 'Pythagoras.' },
            { q: 'u = [2, 3] and v = [3, −2]. What is the angle between them?', choices: ['90°', '0°', '45°', '180°'], answer: 0, explain: 'u · v = 6 − 6 = 0, so cos θ = 0.', hint: 'Find u · v first.' },
            { q: 'What is the area of the parallelogram made by [4, 0] and [1, 3]?', choices: ['12', '4', '13', '7'], answer: 0, explain: '|4(3) − 0(1)| = 12: base 4, height 3.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
