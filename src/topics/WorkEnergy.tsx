import { useEffect, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { round } from '../lib/math'

/* Colours on this page: kinetic energy = sky (side-a), gravitational potential energy = amber (side-b), work and total
   energy = green (side-c), the force = pink (hi). */

const g = 9.8
type Mode = 'push' | 'drop'
const half = <Frac n="1" d="2" />

/** a vertical energy bar with its label underneath */
function Bar({ x, value, max, col, label, sub }: { x: number; value: number; max: number; col: string; label: string; sub?: string }) {
  const H = 170, base = 230
  const h = max > 0 ? (value / max) * H : 0
  return (
    <g>
      <rect x={x} y={base - h} width={44} height={h} rx={3} fill={col} opacity={0.85} />
      <text x={x + 22} y={base + 18} textAnchor="middle" fontSize={14} fontWeight={600} fill={col}>{label}{sub && <tspan fontSize={10} dy={4}>{sub}</tspan>}</text>
      <text x={x + 22} y={base - h - 6} textAnchor="middle" fontSize={12} fill="var(--color-ink)">{Math.round(value)} J</text>
    </g>
  )
}

function PushScene({ F, m, d }: { F: number; m: number; d: number }) {
  // F–Δd graph: 1 box = 1 m across, 10 N up
  const X0 = 40, Y0 = 230, bx = 19, by = 3.4
  const W = F * d, v = Math.sqrt((2 * F * d) / m), Ek = 0.5 * m * v * v
  const cart = X0 + d * bx
  return (
    <svg viewBox="0 0 430 260">
      {/* track and cart */}
      <line x1={X0} x2={X0 + 10 * bx + 30} y1={40} y2={40} stroke="var(--color-muted)" strokeWidth={2} />
      <rect x={cart - 14} y={18} width={28} height={22} rx={3} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={1.5} />
      <line x1={cart - 40} x2={cart - 18} y1={29} y2={29} stroke="var(--color-hi)" strokeWidth={3} />
      <path d={`M${cart - 14},29 l-8,-5 v10 z`} fill="var(--color-hi)" />
      {/* grid */}
      {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={X0 + i * bx} x2={X0 + i * bx} y1={Y0} y2={Y0 - 50 * by} stroke="var(--color-line)" strokeWidth={0.8} />)}
      {Array.from({ length: 6 }, (_, j) => <line key={`h${j}`} x1={X0} x2={X0 + 10 * bx} y1={Y0 - j * 10 * by} y2={Y0 - j * 10 * by} stroke="var(--color-line)" strokeWidth={0.8} />)}
      <rect x={X0} y={Y0 - F * by} width={d * bx} height={F * by} fill="var(--color-side-c)" opacity={0.35} />
      <line x1={X0} x2={X0 + 10 * bx} y1={Y0 - F * by} y2={Y0 - F * by} stroke="var(--color-hi)" strokeWidth={2.5} />
      <line x1={X0} x2={X0 + 10 * bx} y1={Y0} y2={Y0} stroke="var(--color-muted)" strokeWidth={1.5} />
      <line x1={X0} x2={X0} y1={Y0} y2={Y0 - 50 * by} stroke="var(--color-muted)" strokeWidth={1.5} />
      {[2, 4, 6, 8, 10].map((t) => <text key={t} x={X0 + t * bx} y={Y0 + 14} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{t}</text>)}
      {[10, 20, 30, 40, 50].map((t) => <text key={t} x={X0 - 5} y={Y0 - t * by + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">{t}</text>)}
      <text x={X0 + 10 * bx} y={Y0 + 28} textAnchor="end" fontSize={12} fill="var(--color-muted)">Δd (m)</text>
      <text x={X0} y={Y0 - 50 * by - 6} fontSize={12} fill="var(--color-hi)">F (N)</text>
      {d > 0.8 && <text x={X0 + (d * bx) / 2} y={Y0 - (F * by) / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--color-ink)">W</text>}
      {/* the two bars: work in, kinetic energy out */}
      <Bar x={290} value={W} max={500} col="var(--color-side-c)" label="W" />
      <Bar x={350} value={Ek} max={500} col="var(--color-side-a)" label="E" sub="k" />
    </svg>
  )
}

function DropScene({ m, h0, y }: { m: number; h0: number; y: number }) {
  const top = 30, bottom = 230, px = (bottom - top) / 20
  const h = h0 - y, v = Math.sqrt(2 * g * y)
  const Eg = m * g * h, Ek = 0.5 * m * v * v, Et = m * g * h0
  const by = bottom - h * px
  return (
    <svg viewBox="0 0 430 260">
      <line x1={40} x2={200} y1={bottom} y2={bottom} stroke="var(--color-muted)" strokeWidth={2} />
      <line x1={70} x2={70} y1={bottom - h0 * px} y2={bottom} stroke="var(--color-line)" strokeDasharray="4 3" />
      <line x1={60} x2={80} y1={bottom - h0 * px} y2={bottom - h0 * px} stroke="var(--color-muted)" />
      <text x={56} y={bottom - h0 * px + 4} textAnchor="end" fontSize={12} fill="var(--color-muted)">{h0} m</text>
      <line x1={140} x2={140} y1={by} y2={bottom} stroke="var(--color-side-b)" strokeWidth={2} />
      <text x={146} y={(by + bottom) / 2 + 4} fontSize={12} fill="var(--color-side-b)">h = {round(h, 1)} m</text>
      <circle cx={110} cy={by - 9} r={9} fill="var(--color-side-a)" />
      <Bar x={230} value={Ek} max={Math.max(Et, 1)} col="var(--color-side-a)" label="E" sub="k" />
      <Bar x={290} value={Eg} max={Math.max(Et, 1)} col="var(--color-side-b)" label="E" sub="g" />
      <Bar x={350} value={Ek + Eg} max={Math.max(Et, 1)} col="var(--color-side-c)" label="total" />
    </svg>
  )
}

export function WorkEnergy() {
  const [mode, setMode] = useState<Mode>('push')
  const [F, setF] = useState(30)
  const [m, setM] = useState(4)
  const [d, setD] = useState(5)
  const [h0, setH0] = useState(12)
  const [y, setY] = useState(0)
  const [run, setRun] = useState(false)

  useEffect(() => {
    if (!run) return
    let raf = 0, last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let done = false
      if (mode === 'push') setD((p) => { const n = Math.min(10, p + dt * 2.5); done = n >= 10; return round(n, 2) })
      else setY((p) => { const n = Math.min(h0, p + dt * 4); done = n >= h0; return round(n, 2) })
      if (done) { setRun(false); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, mode, h0])

  const a = F / m, v = Math.sqrt(2 * a * d)
  const vy = Math.sqrt(2 * g * y)

  return (
    <TopicPage slug="work-energy">
      <Step kind="hook" title="Where does the speed come from?">
        <p>
          Push a cart and it speeds up. Drop a ball and it speeds up too. In both cases something is <C>paid in</C> and something comes out as speed. Why is
          the energy of motion <A>{half}mv²</A>, with that strange one half and the square? You can watch it appear.
        </p>
      </Step>

      <Step kind="play" title="Pay in work, get out energy">
        <Stage visual={mode === 'push' ? <PushScene F={F} m={m} d={d} /> : <DropScene m={m} h0={h0} y={y} />}>
          <Segmented value={mode} onChange={(v) => { setRun(false); setMode(v) }} options={[{ value: 'push', label: 'Push a cart' }, { value: 'drop', label: 'Drop a ball' }]} />
          {mode === 'push' ? (
            <>
              <Slider label={<span className="text-hi">force F</span>} value={F} min={5} max={50} step={5} onChange={setF} display={`${F} N`} color="var(--color-hi)" />
              <Slider label="mass m" value={m} min={1} max={10} onChange={setM} display={`${m} kg`} color="var(--color-muted)" />
              <Slider label={<C>distance pushed Δd</C>} value={d} min={0} max={10} step={0.5} onChange={(v) => { setRun(false); setD(v) }} display={`${round(d, 1)} m`} color="var(--color-side-c)" />
              <Readout>
                <Row label={<C>work W = FΔd</C>} value={`${round(F * d, 1)} J`} />
                <Row label="speed v" value={`${round(v, 2)} m/s`} />
                <Row label={<A>{half}mv²</A>} value={`${round(0.5 * m * v * v, 1)} J`} />
              </Readout>
            </>
          ) : (
            <>
              <Slider label="mass m" value={m} min={1} max={10} onChange={setM} display={`${m} kg`} color="var(--color-muted)" />
              <Slider label={<B>starting height</B>} value={h0} min={4} max={20} onChange={(v) => { setRun(false); setH0(v); setY(0) }} display={`${h0} m`} color="var(--color-side-b)" />
              <Slider label="distance fallen" value={y} min={0} max={h0} step={0.5} onChange={(v) => { setRun(false); setY(v) }} display={`${round(y, 1)} m`} color="var(--color-side-a)" />
              <Readout>
                <Row label={<B>E<sub>g</sub> = mgh</B>} value={`${round(m * g * (h0 - y), 1)} J`} />
                <Row label={<A>E<sub>k</sub> = {half}mv²</A>} value={`${round(0.5 * m * vy * vy, 1)} J`} />
                <Row label={<C>total</C>} value={`${round(m * g * h0, 1)} J`} />
              </Readout>
            </>
          )}
          <div className="flex gap-2">
            <Button onClick={() => { if (mode === 'push') setD(0); else setY(0); setRun(true) }}>▶ Play</Button>
            <Button variant="secondary" onClick={() => { setRun(false); if (mode === 'push') setD(0); else setY(0) }}>↺</Button>
          </div>
          <Hint>{mode === 'push' ? 'Change the force or the mass. The green work bar and the sky kinetic-energy bar always match. Why?' : 'Watch the bars as the ball falls: the amber bar shrinks exactly as fast as the sky bar grows.'}</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why kinetic energy is one half m v²">
        <Derivation
          lines={[
            { math: <><C>W</C> = FΔd</>, note: 'work is the green area under the force–distance graph (here a rectangle)' },
            { math: <><C>W</C> = (ma)Δd</>, note: 'Newton’s second law: F = ma' },
            { math: <>v<sub>2</sub>² = v<sub>1</sub>² + 2aΔd ⇒ aΔd = <Frac n="v²" d="2" /></>, note: 'kinematic equation 5, starting from rest (Unit 1)' },
            { math: <><C>W</C> = m · <Frac n="v²" d="2" /> = <A>{half}mv²</A></>, note: 'the one half comes from the kinematics; the square comes from v²' },
            { math: <><A>{'E'}<sub>k</sub> = {half}mv²</A></>, note: 'kinetic energy is the work it took to get the object moving' },
            { math: <>lifting at constant velocity: <C>W</C> = (mg)Δh = <B>mgΔh = E<sub>g</sub></B></>, note: 'the lifting force equals the weight' },
            { math: <><A>{half}mv<sub>1</sub>²</A> + <B>mgh<sub>1</sub></B> = <A>{half}mv<sub>2</sub>²</A> + <B>mgh<sub>2</sub></B></>, note: 'falling, gravity does work mgΔh: it moves energy from potential to kinetic, so the total stays the same' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Callout>Work: <Eq>W = FΔd cos θ</Eq></Callout>
          <Callout>Kinetic energy: <Eq>E<sub>k</sub> = {half}mv²</Eq></Callout>
          <Callout>Potential energy: <Eq>E<sub>g</sub> = mgΔh</Eq></Callout>
        </div>
        <p>
          Dropped from height h, all of the E<sub>g</sub> becomes E<sub>k</sub>: mgh = {half}mv², so v = √(2gh). The mass cancels, which is why a heavy ball and a light ball
          land at the same speed. With friction, some of the energy becomes thermal energy, but the total is still conserved.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A 2.0 kg cart is pushed from rest with 10 N for 5.0 m on a frictionless track. What is its kinetic energy?', choices: ['50 J', '25 J', '100 J', '10 J'], answer: 0, explain: 'The work done, W = (10)(5.0) = 50 J, all becomes kinetic energy.', hint: 'Find the work first.' },
            { q: 'A car doubles its speed. Its kinetic energy…', choices: ['becomes four times as large', 'doubles', 'stays the same', 'halves'], answer: 0, explain: 'Kinetic energy depends on v², and 2² = 4.' },
            { q: 'A ball is dropped from 20 m. Ignoring air, where are its kinetic and potential energy equal?', choices: ['10 m above the ground', '5 m above the ground', 'at the ground', 'at the top'], answer: 0, explain: 'Halfway down, half of the potential energy has become kinetic energy.' },
            { q: 'Why does a heavy ball land at the same speed as a light one dropped from the same height?', choices: ['the mass cancels in mgh = one half mv²', 'heavy balls fall slower', 'they have the same Eg', 'air pushes the light one'], answer: 0, explain: 'Every term has m, so v = √(2gh) doesn’t depend on mass.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
