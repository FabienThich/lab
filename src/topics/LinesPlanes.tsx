import { useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Frac, H, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the starting point P₀ is side-a (sky), the direction d and the normal n side-b (amber), the moving point (the
   answer) side-c (green), where the line meets the plane hi (pink). */

type Mode = 'line' | 'plane' | 'meet'
type V3 = [number, number, number]
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V3): V3 => mul(1 / Math.hypot(...a), a)
const vec = (a: V3) => `[${a.map((v) => num(v, 2)).join(', ')}]`
/** "2x − 3y + z" with friendly signs */
const lin = (n: V3) =>
  n
    .map((c, i) => [c, 'xyz'[i]] as const)
    .filter(([c]) => c !== 0)
    .map(([c, v], i) => `${c < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}`)
    .join('') || '0'

const P_LINE: V3 = [3, -2, 0] // the line's starting point
const P_PLANE: V3 = [0, 1, 1] // a point on the plane

/** the plane's unit normal and two unit directions lying in the plane, at right angles to each other */
function planeBasis(n: V3) {
  const nh = unit(n)
  const helper: V3 = Math.abs(nh[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]
  const e1 = unit(cross(nh, helper))
  return { nh, e1, e2: cross(nh, e1) }
}
/** the t where the line P_LINE + td meets the plane through P_PLANE with normal n (null when parallel: n · d = 0) */
const meetT = (n: V3, d: V3) => (dot(n, d) === 0 ? null : dot(n, sub(P_PLANE, P_LINE)) / dot(n, d))

function Scene({ mode, d, t, n, s, u }: { mode: Mode; d: V3; t: number; n: V3; s: number; u: number }) {
  const [view, setView] = useState({ az: -2.1, el: 0.55 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const W = 440, H = 360, k = 33
  const P = ([x, y, z]: V3) => {
    const X1 = x * Math.cos(view.az) - y * Math.sin(view.az)
    const Y1 = x * Math.sin(view.az) + y * Math.cos(view.az)
    return { x: W / 2 + k * X1, y: H / 2 + 10 - k * (z * Math.cos(view.el) + Y1 * Math.sin(view.el)) }
  }
  const seg = (a: V3, b: V3, col: string, w = 1, dash?: string, op = 1) => {
    const p = P(a), q = P(b)
    return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={col} strokeWidth={w} strokeDasharray={dash} strokeOpacity={op} />
  }
  const arrow = (from: V3, v: V3, col: string, w = 3) => {
    const p = P(from), q = P(add(from, v))
    const a = Math.atan2(q.y - p.y, q.x - p.x), h = 10
    if (Math.hypot(q.x - p.x, q.y - p.y) < 4) return null
    return (
      <g>
        <line x1={p.x} y1={p.y} x2={q.x - Math.cos(a) * h * 0.7} y2={q.y - Math.sin(a) * h * 0.7} stroke={col} strokeWidth={w} />
        <path d={`M${q.x},${q.y} L${q.x - h * Math.cos(a - 0.4)},${q.y - h * Math.sin(a - 0.4)} L${q.x - h * Math.cos(a + 0.4)},${q.y - h * Math.sin(a + 0.4)} Z`} fill={col} />
      </g>
    )
  }
  const dotAt = (a: V3, col: string, r = 5.5) => {
    const p = P(a)
    return <circle cx={p.x} cy={p.y} r={r} fill={col} stroke="var(--color-panel)" strokeWidth={1.5} />
  }
  const label = (a: V3, text: string, col: string, dx = 8, dy = -8) => {
    const p = P(a)
    return <text x={p.x + dx} y={p.y + dy} fontSize={14} fontWeight={700} fill={col} paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>{text}</text>
  }

  // the plane: a square patch around P_PLANE, spanned by two directions at right angles to n
  const { nh, e1, e2 } = planeBasis(n)
  const R = 3.4
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P(add(P_PLANE, add(mul(a * R, e1), mul(b * R, e2)))))
  const Q = add(P_PLANE, add(mul(s, e1), mul(u, e2)))
  const onLine = add(P_LINE, mul(t, d))
  const tHit = meetT(n, d)
  const hit = tHit === null ? null : add(P_LINE, mul(tHit, d))

  const down = (e: PointerEvent<SVGSVGElement>) => {
    drag.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y
    drag.current = { x: e.clientX, y: e.clientY }
    setView((v) => ({ az: v.az - dx * 0.01, el: Math.max(-0.2, Math.min(1.4, v.el + dy * 0.01)) }))
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="touch-none cursor-grab select-none active:cursor-grabbing" onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
      {/* the floor grid (z = 0) and the axes */}
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          {seg([i, -4, 0], [i, 4, 0], 'var(--color-line)')}
          {seg([-4, i, 0], [4, i, 0], 'var(--color-line)')}
        </g>
      ))}
      {seg([-4.5, 0, 0], [4.5, 0, 0], 'var(--color-muted)', 1.5)}
      {seg([0, -4.5, 0], [0, 4.5, 0], 'var(--color-muted)', 1.5)}
      {seg([0, 0, -2.5], [0, 0, 4.5], 'var(--color-muted)', 1.5)}
      {label([4.8, 0, 0], 'x', 'var(--color-muted)', -4, 4)}
      {label([0, 4.8, 0], 'y', 'var(--color-muted)', -4, 4)}
      {label([0, 0, 4.8], 'z', 'var(--color-muted)', -4, 0)}

      {mode !== 'line' && (
        <polygon points={corners.map((c) => `${c.x},${c.y}`).join(' ')} fill="var(--color-side-b)" fillOpacity={0.14} stroke="var(--color-side-b)" strokeOpacity={0.6} />
      )}

      {mode !== 'plane' && (
        <>
          {seg(add(P_LINE, mul(-6, d)), add(P_LINE, mul(6, d)), 'var(--color-ink)', 1.5, '5 4', 0.55)}
          {mode === 'line' && seg(P_LINE, onLine, 'var(--color-side-c)', 4)}
          {arrow(P_LINE, d, 'var(--color-side-b)')}
          {dotAt(P_LINE, 'var(--color-side-a)')}
          {label(P_LINE, 'P₀', 'var(--color-side-a)', -26, 18)}
          {label(add(P_LINE, d), 'd', 'var(--color-side-b)')}
          {mode === 'line' && dotAt(onLine, 'var(--color-side-c)', 6.5)}
          {mode === 'line' && label(onLine, `t = ${num(t, 2)}`, 'var(--color-side-c)')}
        </>
      )}

      {mode === 'plane' && (
        <>
          {seg(P_PLANE, Q, 'var(--color-side-c)', 3)}
          {arrow(P_PLANE, mul(2.6, nh), 'var(--color-side-b)')}
          {dotAt(P_PLANE, 'var(--color-side-a)')}
          {dotAt(Q, 'var(--color-side-c)', 6.5)}
          {label(P_PLANE, 'P₀', 'var(--color-side-a)', -26, 18)}
          {label(add(P_PLANE, mul(2.6, nh)), 'n', 'var(--color-side-b)')}
          {label(Q, 'Q', 'var(--color-side-c)')}
          {/* the right-angle mark between n and P₀Q */}
          {Math.hypot(s, u) > 0.3 && (() => {
            const a = add(P_PLANE, mul(0.5, nh)), dir = unit(sub(Q, P_PLANE)), b = add(P_PLANE, mul(0.5, dir))
            const c = add(a, mul(0.5, dir))
            const pa = P(a), pb = P(b), pc = P(c)
            return <path d={`M${pa.x},${pa.y} L${pc.x},${pc.y} L${pb.x},${pb.y}`} fill="none" stroke="var(--color-hi)" strokeWidth={2} />
          })()}
        </>
      )}

      {mode === 'meet' && hit && (
        <>
          {arrow(P_PLANE, mul(2.2, nh), 'var(--color-side-b)', 2)}
          {dotAt(hit, 'var(--color-hi)', 7)}
          {label(hit, 'meets here', 'var(--color-hi)')}
        </>
      )}
      <text x={W - 8} y={H - 8} textAnchor="end" fontSize={12} fill="var(--color-muted)">drag to turn the view</text>
    </svg>
  )
}

const comp = (label: string, value: number, set: (v: number) => void, color: string) => (
  <Slider label={label} value={value} min={-3} max={3} step={1} onChange={set} display={num(value)} color={color} />
)

export function LinesPlanes() {
  const [mode, setMode] = useState<Mode>('line')
  const [d, setD] = useState<V3>([-2, 1, 1])
  const [t, setT] = useState(2)
  const [n, setN] = useState<V3>([1, 1, 2])
  const [s, setS] = useState(2)
  const [u, setU] = useState(1)
  const setDi = (i: number) => (v: number) => setD((o) => { const c = [...o] as V3; c[i] = v; return c.every((x) => x === 0) ? o : c })
  const setNi = (i: number) => (v: number) => setN((o) => { const c = [...o] as V3; c[i] = v; return c.every((x) => x === 0) ? o : c })
  const onLine = add(P_LINE, mul(t, d))
  const D = -dot(n, P_PLANE)
  const { e1, e2 } = planeBasis(n)
  const Q = add(P_PLANE, add(mul(s, e1), mul(u, e2)))
  const nd = dot(n, d)
  const tHit = meetT(n, d)

  return (
    <TopicPage slug="lines-planes">
      <Step kind="hook" title="Flight paths and walls">
        <p>
          A drone flies in a straight line from a launch pad. Will it hit the sloped glass roof of a building, and where? In 3-D, a line needs a
          starting point and a direction, and a flat roof needs a point and the way it faces. Both are built from the{' '}
          <Link to="/vectors" className="text-accent underline">vectors</Link> you already know.
        </p>
      </Step>

      <Step kind="play" title="Build a line, a plane, and where they meet">
        <Stage visual={<Scene mode={mode} d={d} t={t} n={n} s={s} u={u} />}>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'line', label: 'Line' }, { value: 'plane', label: 'Plane' }, { value: 'meet', label: 'Where they meet' }]} />
          {mode === 'line' && (
            <>
              <p className="text-base font-semibold"><B>direction d</B></p>
              {comp('d₁ (x)', d[0], setDi(0), 'var(--color-side-b)')}
              {comp('d₂ (y)', d[1], setDi(1), 'var(--color-side-b)')}
              {comp('d₃ (z)', d[2], setDi(2), 'var(--color-side-b)')}
              <Slider label={<C>t (how many d’s to walk)</C>} value={t} min={-3} max={3} step={0.25} onChange={setT} display={num(t, 2)} color="var(--color-side-c)" />
              <Readout>
                <Row label={<A>P₀</A>} value={<A>{vec(P_LINE)}</A>} />
                <Row label={<C>P₀ + t d</C>} value={<C>{vec(P_LINE)} + {num(t, 2)}{vec(d)} = {vec(onLine)}</C>} />
              </Readout>
            </>
          )}
          {mode === 'plane' && (
            <>
              <p className="text-base font-semibold"><B>normal n</B> (the way the plane faces)</p>
              {comp('n₁ = A', n[0], setNi(0), 'var(--color-side-b)')}
              {comp('n₂ = B', n[1], setNi(1), 'var(--color-side-b)')}
              {comp('n₃ = C', n[2], setNi(2), 'var(--color-side-b)')}
              <Slider label={<C>move Q across the plane</C>} value={s} min={-3} max={3} step={0.25} onChange={setS} display={num(s, 2)} color="var(--color-side-c)" />
              <Slider label={<C>…and the other way</C>} value={u} min={-3} max={3} step={0.25} onChange={setU} display={num(u, 2)} color="var(--color-side-c)" />
              <Readout>
                <Row label={<C>Q</C>} value={<C>{vec(Q)}</C>} />
                <Row label={<>n · (Q − P₀)</>} value={<H>{num(dot(n, sub(Q, P_PLANE)), 2)}</H>} />
                <Row label="scalar equation" value={<span className="math">{lin(n)} {D < 0 ? '−' : '+'} {Math.abs(D)} = 0</span>} />
                <Row label={<C>check Q</C>} value={<>{num(n[0] * Q[0] + n[1] * Q[1] + n[2] * Q[2] + D, 2)}</>} />
              </Readout>
            </>
          )}
          {mode === 'meet' && (
            <>
              <p className="text-base text-muted">Change the line’s direction d (Line tab) or the plane’s normal n (Plane tab), then come back.</p>
              <Readout>
                <Row label="line" value={<span className="math">{vec(P_LINE)} + t{vec(d)}</span>} />
                <Row label="plane" value={<span className="math">{lin(n)} {D < 0 ? '−' : '+'} {Math.abs(D)} = 0</span>} />
                <Row label="n · d" value={num(nd)} />
                {tHit === null ? (
                  <Row label={<H>meets at</H>} value={<H>{dot(n, P_LINE) + D === 0 ? 'every point: the line lies in the plane' : 'nowhere: the line is parallel'}</H>} />
                ) : (
                  <>
                    <Row label={<H>t</H>} value={<H>{num(tHit, 3)}</H>} />
                    <Row label={<H>meets at</H>} value={<H>{vec(add(P_LINE, mul(tHit, d)))}</H>} />
                  </>
                )}
              </Readout>
            </>
          )}
          <p className="text-base text-muted">
            {mode === 'line' && 'Every value of t lands on the same dashed line: t = 0 is P₀, t = 1 is one arrow along, negative t walks backwards.'}
            {mode === 'plane' && 'Move Q anywhere on the plane: the pink right angle stays, so n · (Q − P₀) stays 0.'}
            {mode === 'meet' && 'Make n · d = 0 and the line runs parallel to the plane: it never meets it (or lies inside it).'}
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Where the equations come from">
        <Derivation
          lines={[
            { math: <>r = <A>P₀</A> + t<B>d</B></>, note: 'start at P₀ and walk t copies of the direction: every point of the line, one for each t (vector equation)' },
            { math: <>x = x₀ + td₁, y = y₀ + td₂, z = z₀ + td₃</>, note: 'the same thing one coordinate at a time (parametric equations)' },
            { math: <><Frac n="x − x₀" d="d₁" /> = <Frac n="y − y₀" d="d₂" /> = <Frac n="z − z₀" d="d₃" /></>, note: 'solve each one for t: they all equal t (symmetric equations, when no d is 0)' },
            { math: <><B>n</B> · (<C>Q</C> − <A>P₀</A>) = 0</>, note: 'a point Q is on the plane exactly when the arrow from P₀ to Q is at right angles to n (dot product 0)' },
            { math: <>A(x − x₀) + B(y − y₀) + C(z − z₀) = 0</>, note: 'write the dot product with n = [A, B, C] and Q = (x, y, z)' },
            { math: <>Ax + By + Cz + D = 0, D = −(Ax₀ + By₀ + Cz₀)</>, note: 'expand: the scalar equation. Its coefficients are the normal' },
            { math: <>A(x₀ + td₁) + B(y₀ + td₂) + C(z₀ + td₃) + D = 0</>, note: 'where they meet: put the line’s coordinates into the plane' },
            { math: <><H>t</H> = <Frac n={<>−(n · P₀ + D)</>} d="n · d" /></>, note: 'solve for t, then put it back into the line. If n · d = 0 there is no single t: parallel' },
          ]}
        />
        <Callout>
          The normal is the whole story of a plane: its coefficients A, B, C are n. Two planes are parallel when their normals are parallel, and a line
          is parallel to a plane when its direction is at right angles to the normal (n · d = 0).
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'Which point is on the line r = [1, 2, 0] + t[3, −1, 2]?', choices: ['(4, 1, 3)', '(3, −1, 2)', '(7, 0, 4)', '(1, 2, 2)'], answer: 2, explain: 't = 2: [1 + 6, 2 − 2, 0 + 4] = (7, 0, 4).', hint: 'Find a t that works for x, then check y and z.' },
            { q: 'What is a normal to the plane 2x − y + 5z − 4 = 0?', choices: ['[2, −1, 5]', '[2, −1, −4]', '[−4, 2, 5]', '[1, 1, 1]'], answer: 0, explain: 'The coefficients of x, y and z are the normal.' },
            { q: 'Find the scalar equation of the plane through (1, 0, 2) with normal [3, 1, −1].', choices: ['3x + y − z + 1 = 0', 'x + 2z − 3 = 0', '3x + y − z = 0', '3x + y − z − 1 = 0'], answer: 3, explain: 'D = −(3·1 + 1·0 − 1·2) = −1.', hint: 'D = −(Ax₀ + By₀ + Cz₀).' },
            { q: 'A line has direction [1, 2, 1] and a plane has normal [2, −1, 0]. The line is…', choices: ['perpendicular to the plane', 'parallel to the plane (or in it)', 'meets it at exactly one point', 'there isn’t enough information to say anything'], answer: 1, explain: 'n · d = 2 − 2 + 0 = 0: the direction is at right angles to the normal.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
