import { useEffect, useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Handle, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { round } from '../lib/math'

/* Kinematics colours on this page: velocity = sky (side-a), acceleration = amber (side-b), displacement / area = green
   (side-c), the moment you are looking at (time, tangent) = pink (hi). */

const TMAX = 10
const KNOTS = [0, 5, 10] // times of the three draggable velocity points
const VMIN = -4, VMAX = 8 // m/s
const DMIN = -40, DMAX = 80 // m

/** velocity at time t: straight lines between the knots */
const vAt = (vs: number[], t: number) => {
  const i = Math.min(KNOTS.length - 2, Math.max(0, KNOTS.findIndex((k, j) => t >= k && t <= KNOTS[j + 1])))
  const f = (t - KNOTS[i]) / (KNOTS[i + 1] - KNOTS[i])
  return vs[i] + f * (vs[i + 1] - vs[i])
}
/** position at time t: the area under v from 0 to t (exact, piece by piece) */
const dAt = (vs: number[], t: number) => {
  let d = 0
  for (let i = 0; i < KNOTS.length - 1; i++) {
    const a = KNOTS[i], b = Math.min(t, KNOTS[i + 1])
    if (b <= a) break
    d += ((vs[i] + vAt(vs, b)) / 2) * (b - a)
  }
  return d
}
const accAt = (vs: number[], t: number) => {
  const i = t < KNOTS[1] ? 0 : 1
  return (vs[i + 1] - vs[i]) / (KNOTS[i + 1] - KNOTS[i])
}

/* layout: a track on top, the v–t graph (left) and d–t graph (right) below, both with square boxes */
const BOX = 22
const VT = { x0: 44, y0: 104 } // top-left corner of the v–t grid
const DT = { x0: 322, y0: 104 }
const vx = (t: number) => VT.x0 + t * BOX
const vy = (v: number) => VT.y0 + ((VMAX - v) / 2) * BOX // 2 m/s per box
const dx = (t: number) => DT.x0 + t * BOX
const dy = (d: number) => DT.y0 + ((DMAX - d) / 20) * BOX // 20 m per box
const trackX = (d: number) => 40 + ((d - DMIN) / (DMAX - DMIN)) * 480

function Grid({ x0, y0, rows, lo, step, unit }: { x0: number; y0: number; rows: number; lo: number; step: number; unit: string }) {
  const zero = y0 + ((rows * step + lo) / step) * BOX
  return (
    <g>
      {Array.from({ length: TMAX + 1 }, (_, i) => <line key={`x${i}`} x1={x0 + i * BOX} x2={x0 + i * BOX} y1={y0} y2={y0 + rows * BOX} stroke="var(--color-line)" strokeWidth={0.8} />)}
      {Array.from({ length: rows + 1 }, (_, j) => {
        const val = lo + (rows - j) * step
        return (
          <g key={`y${j}`}>
            <line x1={x0} x2={x0 + TMAX * BOX} y1={y0 + j * BOX} y2={y0 + j * BOX} stroke="var(--color-line)" strokeWidth={0.8} />
            {val !== 0 && <text x={x0 - 5} y={y0 + j * BOX + 4} textAnchor="end" fontSize={10} fill="var(--color-muted)">{val < 0 ? `−${-val}` : val}</text>}
          </g>
        )
      })}
      <line x1={x0} x2={x0 + TMAX * BOX} y1={zero} y2={zero} stroke="var(--color-muted)" strokeWidth={1.4} />
      <line x1={x0} x2={x0} y1={y0} y2={y0 + rows * BOX} stroke="var(--color-muted)" strokeWidth={1.4} />
      {[2, 4, 6, 8, 10].map((t) => <text key={t} x={x0 + t * BOX} y={zero + 13} textAnchor="middle" fontSize={10} fill="var(--color-muted)">{t}</text>)}
      <text x={x0 + TMAX * BOX} y={y0 + rows * BOX + 16} textAnchor="end" fontSize={11} fill="var(--color-muted)">t (s)</text>
      <text x={x0 + 4} y={y0 - 8} fontSize={11} fill="var(--color-muted)">{unit}</text>
    </g>
  )
}

function Scene({ vs, t, setV }: { vs: number[]; t: number; setV: (i: number, v: number) => void }) {
  const ref = useRef<SVGSVGElement>(null)
  // the dragged height, snapped to whole m/s
  const snap = (y: number) => Math.max(VMIN, Math.min(VMAX, Math.round(VMAX - ((y - VT.y0) / BOX) * 2)))
  const drag0 = useSvgDrag(ref, (p) => setV(0, snap(p.y)))
  const drag1 = useSvgDrag(ref, (p) => setV(1, snap(p.y)))
  const drag2 = useSvgDrag(ref, (p) => setV(2, snap(p.y)))
  const drags = [drag0, drag1, drag2]
  const N = 120
  const ts = Array.from({ length: N + 1 }, (_, k) => (k / N) * TMAX)
  const upTo = ts.filter((x) => x <= t).concat(t)
  const v = vAt(vs, t), d = dAt(vs, t)
  // the shaded area under v–t from 0 to t (green; below the axis it counts as negative)
  const area = `M${vx(0)},${vy(0)} ${upTo.map((x) => `L${vx(x)},${vy(vAt(vs, x))}`).join(' ')} L${vx(t)},${vy(0)} Z`
  const tan = (x: number) => d + v * (x - t)
  return (
    <svg ref={ref} viewBox="0 0 560 270" className="touch-none select-none">
      {/* track and cart */}
      <line x1={trackX(DMIN)} x2={trackX(DMAX)} y1={44} y2={44} stroke="var(--color-muted)" strokeWidth={2} />
      {[-40, -20, 0, 20, 40, 60, 80].map((m) => (
        <g key={m}>
          <line x1={trackX(m)} x2={trackX(m)} y1={40} y2={48} stroke="var(--color-muted)" />
          <text x={trackX(m)} y={60} textAnchor="middle" fontSize={10} fill="var(--color-muted)">{m < 0 ? `−${-m}` : m} m</text>
        </g>
      ))}
      <g transform={`translate(${trackX(d)},0)`}>
        <rect x={-14} y={22} width={28} height={16} rx={4} fill="var(--color-side-c)" />
        <circle cx={-8} cy={40} r={3.5} fill="var(--color-ink)" />
        <circle cx={8} cy={40} r={3.5} fill="var(--color-ink)" />
        {Math.abs(v) > 0.05 && (
          <g>
            <line x1={0} x2={v * 6} y1={14} y2={14} stroke="var(--color-side-a)" strokeWidth={3} />
            <path d={`M${v * 6},14 l${v > 0 ? -6 : 6},-4 v8 z`} fill="var(--color-side-a)" />
          </g>
        )}
      </g>
      <text x={20} y={18} fontSize={11} fill="var(--color-muted)">[E] is positive</text>

      {/* velocity–time */}
      <Grid x0={VT.x0} y0={VT.y0} rows={(VMAX - VMIN) / 2} lo={VMIN} step={2} unit="v (m/s [E])" />
      <path d={area} fill="var(--color-side-c)" fillOpacity={0.3} />
      <path d={ts.map((x, k) => `${k ? 'L' : 'M'}${vx(x)},${vy(vAt(vs, x))}`).join(' ')} fill="none" stroke="var(--color-side-a)" strokeWidth={2.5} />
      <line x1={vx(t)} x2={vx(t)} y1={VT.y0} y2={vy(VMIN)} stroke="var(--color-hi)" strokeDasharray="4 3" />
      {KNOTS.map((k, i) => <Handle key={k} x={vx(k)} y={vy(vs[i])} size={5} color="var(--color-side-a)" onPointerDown={drags[i]} />)}

      {/* position–time */}
      <Grid x0={DT.x0} y0={DT.y0} rows={(DMAX - DMIN) / 20} lo={DMIN} step={20} unit="d (m [E])" />
      <path d={ts.map((x, k) => `${k ? 'L' : 'M'}${dx(x)},${dy(dAt(vs, x))}`).join(' ')} fill="none" stroke="var(--color-muted)" strokeWidth={1.5} strokeDasharray="3 3" />
      <path d={upTo.map((x, k) => `${k ? 'L' : 'M'}${dx(x)},${dy(dAt(vs, x))}`).join(' ')} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
      <line x1={dx(Math.max(0, t - 2))} x2={dx(Math.min(TMAX, t + 2))} y1={dy(tan(Math.max(0, t - 2)))} y2={dy(tan(Math.min(TMAX, t + 2)))} stroke="var(--color-hi)" strokeWidth={2} />
      <circle cx={dx(t)} cy={dy(d)} r={5} fill="var(--color-hi)" />
    </svg>
  )
}

export function MotionGraphs() {
  const [vs, setVs] = useState([0, 6, 2])
  const [t, setT] = useState(4)
  const [playing, setPlaying] = useState(false)
  const setV = (i: number, v: number) => setVs((old) => old.map((x, j) => (j === i ? v : x)))

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setT((x) => {
        const nx = x + dt * 2 // 2 s of motion per real second
        if (nx >= TMAX) {
          setPlaying(false)
          return TMAX
        }
        return nx
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const v = vAt(vs, t), d = dAt(vs, t), a = accAt(vs, t)
  const play = () => {
    if (t >= TMAX) setT(0)
    setPlaying(!playing)
  }

  return (
    <TopicPage slug="motion-graphs">
      <Step kind="hook" title="Your phone only knows where you are">
        <p>
          A running app gets your <C>position</C> from GPS every second. It never measures your speed, yet it shows your pace. How? And a car’s speedometer
          only knows your <A>velocity</A>, yet the trip meter knows how far you went. Two graphs hide the answer: the slope of one, and the area under the other.
        </p>
      </Step>

      <Step kind="play" title="Shape the motion, then press play">
        <Stage visual={<Scene vs={vs} t={t} setV={setV} />}>
          <Hint>Drag the three <A>blue dots</A> to shape the velocity–time graph. Then press play and watch the cart, the <C>position–time</C> graph, and the green area.</Hint>
          <Slider label={<H>time t</H>} value={round(t, 1)} min={0} max={TMAX} step={0.1} onChange={(x) => { setPlaying(false); setT(x) }} display={`${round(t, 1)} s`} color="var(--color-hi)" />
          <div className="flex gap-2">
            <Button onClick={play}>{playing ? '❚❚ Pause' : '▶ Play'}</Button>
            <Button variant="secondary" onClick={() => { setPlaying(false); setT(0) }}>↺</Button>
          </div>
          <Readout>
            <Row label={<C>position d</C>} value={`${round(d, 1)} m`} />
            <Row label={<C>green area so far</C>} value={`${round(d, 1)} m`} />
            <Row label={<A>velocity v</A>} value={`${round(v, 1)} m/s`} />
            <Row label={<H>slope of the pink tangent</H>} value={`${round(v, 1)} m/s`} />
            <Row label={<B>acceleration a (slope of v–t)</B>} value={`${round(a, 2)} m/s²`} />
          </Readout>
        </Stage>
        <p>
          Try these: make the velocity line flat (what does the position graph do?), drag a dot below the axis (where does the cart go?), and make the
          green area above and below the axis equal (where does the cart end up?).
        </p>
      </Step>

      <Step kind="reveal" title="Slope and area">
        <Derivation
          lines={[
            { math: <>slope of d–t = <Frac n="rise" d="run" /> = <Frac n={<C>Δd</C>} d="Δt" /> = <A>v</A></>, note: 'velocity is the change in position per second, which is exactly the slope' },
            { math: <>on a curve, use the <H>tangent</H> at that moment</>, note: 'the readout shows the pink tangent’s slope always equals the velocity' },
            { math: <>slope of v–t = <Frac n={<A>Δv</A>} d="Δt" /> = <B>a</B></>, note: 'acceleration is the change in velocity per second' },
            { math: <>constant velocity: <C>Δd</C> = <A>v</A> × Δt = height × base</>, note: <>rearrange v = <Frac n="Δd" d="Δt" />: that is the area of a rectangle under the v–t line</> },
            { math: <>changing velocity: cut the time into thin strips</>, note: 'in each strip the velocity is almost constant, so each strip is a thin rectangle of area v × (tiny Δt) = tiny Δd' },
            { math: <><C>Δd</C> = area under the v–t graph</>, note: 'add the strips; area below the time axis counts as negative (moving [W])' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Callout>Slope of position–time: <Eq><A>v</A> = <Frac n={<C>Δd</C>} d="Δt" /></Eq></Callout>
          <Callout>Slope of velocity–time: <Eq><B>a</B> = <Frac n={<A>Δv</A>} d="Δt" /></Eq></Callout>
          <Callout>Area under velocity–time: <Eq><C>Δd</C> = area</Eq></Callout>
        </div>
        <p>
          A horizontal d–t line means the cart is at rest. A horizontal v–t line means constant velocity (zero acceleration). Where the v–t line crosses the
          time axis, the cart stops for an instant and turns around: that is the top of a hump on the d–t graph.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A position–time graph is a horizontal line. The object is…', choices: ['at rest', 'moving at constant velocity', 'speeding up', 'slowing down'], answer: 0, explain: 'The slope is 0, so the velocity is 0: the position is not changing.' },
            { q: 'On a velocity–time graph, the line goes from 4 m/s to 10 m/s over 3.0 s. What is the acceleration?', choices: ['2.0 m/s²', '3.3 m/s²', '6.0 m/s²', '18 m/s²'], answer: 0, explain: <>a = <Frac n="10 − 4" d="3.0" /> = 2.0 m/s², the slope.</> },
            { q: 'A velocity–time graph is a horizontal line at 5.0 m/s [E] from 0 s to 4.0 s. What is the displacement?', choices: ['20 m [E]', '1.25 m [E]', '5.0 m [E]', '9.0 m [E]'], answer: 0, explain: 'The area is a rectangle: 5.0 m/s × 4.0 s = 20 m [E].', hint: 'Find the area under the line.' },
            { q: 'A v–t line goes from 0 to 8.0 m/s in 4.0 s. How far does the object travel?', choices: ['16 m', '32 m', '2.0 m', '8.0 m'], answer: 0, explain: <>The area is a triangle: <Frac n="1" d="2" /> × 4.0 s × 8.0 m/s = 16 m.</> },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
