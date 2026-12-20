import { useEffect, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, Callout, Derivation, Eq, Frac, H, Hint, Segmented, Slider, Stage, Step } from '../components/ui'
import { round, type Pt } from '../lib/math'

/* Physics colours: current I = sky (side-a), voltage V = amber (side-b), resistance R = pink (hi). */
type Mode = 'series' | 'parallel'
const L = 60, RX = 420, T = 80, BOT = 320, MID = 240

const pathLen = (p: Pt[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0)
function along(p: Pt[], s: number): Pt {
  const total = pathLen(p)
  let d = ((s % total) + total) % total
  for (let i = 1; i < p.length; i++) {
    const seg = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)
    if (d <= seg) return { x: p[i - 1].x + ((p[i].x - p[i - 1].x) * d) / seg, y: p[i - 1].y + ((p[i].y - p[i - 1].y) * d) / seg }
    d -= seg
  }
  return p[0]
}

function Bulb({ x, y, power, label, removed }: { x: number; y: number; power: number; label: string; removed: boolean }) {
  const glow = Math.min(1, power / 18)
  return (
    <g>
      {!removed && <circle cx={x} cy={y} r={30 + glow * 26} fill="var(--color-side-b)" opacity={glow * 0.25} />}
      <circle cx={x} cy={y} r={26} fill={removed ? 'var(--color-page)' : 'var(--color-side-b)'} fillOpacity={removed ? 1 : 0.12 + glow * 0.88} stroke={removed ? 'var(--color-bad)' : 'var(--color-ink)'} strokeWidth={3} strokeDasharray={removed ? '5 4' : undefined} />
      {!removed && <path d={`M${x - 10},${y + 4} q5,-14 10,0 q5,14 10,0`} fill="none" stroke="var(--color-page)" strokeWidth={2.5} />}
      <text x={x} y={y + 48} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-hi)">{label}</text>
    </g>
  )
}

function Scene({ mode, V, R1, R2, removed, t }: { mode: Mode; V: number; R1: number; R2: number; removed: boolean; t: number }) {
  const series = mode === 'series'
  const I = series ? (removed ? 0 : V / (R1 + R2)) : 0
  const I1 = series ? I : V / R1
  const I2 = series ? I : removed ? 0 : V / R2
  const b1: Pt = { x: MID, y: series ? T : 200 }
  const b2: Pt = series ? { x: RX, y: 200 } : { x: RX, y: 200 }
  const loops: { path: Pt[]; current: number }[] = series
    ? [{ path: [{ x: L, y: BOT }, { x: L, y: T }, { x: RX, y: T }, { x: RX, y: BOT }, { x: L, y: BOT }], current: I }]
    : [
        { path: [{ x: L, y: BOT }, { x: L, y: T }, { x: MID, y: T }, { x: MID, y: BOT }, { x: L, y: BOT }], current: I1 },
        { path: [{ x: L, y: BOT }, { x: L, y: T }, { x: RX, y: T }, { x: RX, y: BOT }, { x: L, y: BOT }], current: I2 },
      ]
  const V1 = I1 * R1, V2 = I2 * R2

  return (
    <svg viewBox="0 0 520 380">
      {/* wires */}
      <polyline points={`${L},${BOT} ${L},${T} ${RX},${T} ${RX},${BOT} ${L},${BOT}`} fill="none" stroke="var(--color-muted)" strokeWidth={4} />
      {!series && <line x1={MID} y1={T} x2={MID} y2={BOT} stroke="var(--color-muted)" strokeWidth={4} />}
      {removed && <rect x={b2.x - 30} y={b2.y - 30} width={60} height={60} fill="var(--color-panel-2)" />}
      {/* battery */}
      <rect x={L - 24} y={175} width={48} height={50} fill="var(--color-panel-2)" />
      <line x1={L - 22} y1={190} x2={L + 22} y2={190} stroke="var(--color-side-b)" strokeWidth={4} />
      <line x1={L - 12} y1={210} x2={L + 12} y2={210} stroke="var(--color-side-b)" strokeWidth={8} />
      <text x={L - 30} y={205} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--color-side-b)">{V} V</text>
      {/* charges */}
      {loops.map((lp, k) => {
        const len = pathLen(lp.path)
        const n = Math.round(len / 46)
        return lp.current > 0
          ? Array.from({ length: n }, (_, j) => {
              const p = along(lp.path, t * lp.current * 40 + (j * len) / n + k * 23)
              return <circle key={`${k}-${j}`} cx={p.x} cy={p.y} r={4.5} fill="var(--color-side-a)" />
            })
          : null
      })}
      <rect x={b1.x - 30} y={b1.y - 30} width={60} height={60} fill="var(--color-panel-2)" />
      {!removed && <rect x={b2.x - 30} y={b2.y - 30} width={60} height={60} fill="var(--color-panel-2)" />}
      <Bulb x={b1.x} y={b1.y} power={I1 * I1 * R1} label={`R₁ = ${R1} Ω`} removed={false} />
      <Bulb x={b2.x} y={b2.y} power={I2 * I2 * R2} label={removed ? 'removed' : `R₂ = ${R2} Ω`} removed={removed} />
      {/* meter labels */}
      <text x={b1.x + (series ? 0 : -40)} y={b1.y + (series ? -40 : 0)} textAnchor={series ? 'middle' : 'end'} fontSize={13} fontWeight={700}>
        <tspan fill="var(--color-side-b)">{round(V1, 2)} V</tspan>
        <tspan fill="var(--color-muted)">{'  '}</tspan>
        <tspan fill="var(--color-side-a)">{round(I1, 2)} A</tspan>
      </text>
      <text x={b2.x - 40} y={b2.y} textAnchor="end" fontSize={13} fontWeight={700}>
        <tspan fill="var(--color-side-b)">{round(V2, 2)} V</tspan>
        <tspan fill="var(--color-muted)">{'  '}</tspan>
        <tspan fill="var(--color-side-a)">{round(I2, 2)} A</tspan>
      </text>
      <text x={MID} y={BOT + 34} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-a)">
        total current from battery: {round(series ? I : I1 + I2, 2)} A
      </text>
    </svg>
  )
}

export function SeriesParallel() {
  const [mode, setMode] = useState<Mode>('series')
  const [V, setV] = useState(12)
  const [R1, setR1] = useState(2)
  const [R2, setR2] = useState(4)
  const [removed, setRemoved] = useState(false)
  const [t, setT] = useState(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      setT((v) => v + Math.min(0.05, (now - last) / 1000))
      last = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const series = mode === 'series'
  const Rt = series ? R1 + R2 : 1 / (1 / R1 + 1 / R2)

  return (
    <TopicPage slug="series-parallel">
      <Step kind="hook" title="Why don't all your lights go out at once?">
        <p>
          In old strings of holiday lights, one dead bulb made the whole string go dark. In your house, a burnt-out bulb in the kitchen doesn't turn off
          the fridge. The difference is how the circuit is wired: <strong>one path</strong> (series) or <strong>many paths</strong> (parallel).
        </p>
      </Step>

      <Step kind="play" title="Wire it two ways">
        <Stage visual={<Scene mode={mode} V={V} R1={R1} R2={R2} removed={removed} t={t} />}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'series', label: 'Series (one path)' },
              { value: 'parallel', label: 'Parallel (two paths)' },
            ]}
          />
          <Slider label={<B>battery voltage</B>} value={V} min={3} max={12} onChange={setV} display={`${V} V`} color="var(--color-side-b)" />
          <Slider label={<H>bulb 1: R₁</H>} value={R1} min={1} max={12} onChange={setR1} display={`${R1} Ω`} color="var(--color-hi)" />
          <Slider label={<H>bulb 2: R₂</H>} value={R2} min={1} max={12} onChange={setR2} display={`${R2} Ω`} color="var(--color-hi)" />
          <Button variant={removed ? 'primary' : 'secondary'} onClick={() => setRemoved(!removed)}>
            {removed ? '↺ Put bulb 2 back' : '✕ Unscrew bulb 2'}
          </Button>
          <div className="rounded-xl border border-line bg-page/60 p-3 text-sm">
            <div className="mb-1 text-muted">total resistance</div>
            <div className="math text-lg">
              {series ? (
                <>
                  R<sub>T</sub> = {R1} + {R2} = <strong className="text-side-c">{R1 + R2} Ω</strong>
                </>
              ) : (
                <>
                  <Frac n={1} d={<>R<sub>T</sub></>} /> = <Frac n={1} d={R1} /> + <Frac n={1} d={R2} /> → R<sub>T</sub> ≈ <strong className="text-side-c">{round(Rt, 2)} Ω</strong>
                </>
              )}
            </div>
          </div>
          <Hint>
            Compare the voltage (amber) and current (blue) at each bulb. In series, what stays the same for both bulbs? In parallel, what stays the same?
          </Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Two rules, proved with Ohm's law">
        <h3 className="font-semibold">Series: one path</h3>
        <Derivation
          lines={[
            { math: <>the same <A>I</A> flows through every bulb</>, note: 'there is only one path, so nothing can leak away' },
            { math: <><B>V</B> = <B>V₁</B> + <B>V₂</B></>, note: 'the battery’s push is shared between the bulbs' },
            { math: <><A>I</A><H>R<sub>T</sub></H> = <A>I</A><H>R₁</H> + <A>I</A><H>R₂</H></>, note: 'write each voltage as IR (Ohm’s law)' },
            { math: <><H>R<sub>T</sub></H> = <H>R₁</H> + <H>R₂</H></>, note: 'divide everything by I' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Parallel: many paths</h3>
        <Derivation
          lines={[
            { math: <>every bulb gets the full <B>V</B></>, note: 'each branch connects straight across the battery' },
            { math: <><A>I</A> = <A>I₁</A> + <A>I₂</A></>, note: 'at the split, the current divides; at the join it adds back up' },
            { math: <><Frac n={<B>V</B>} d={<H>R<sub>T</sub></H>} /> = <Frac n={<B>V</B>} d={<H>R₁</H>} /> + <Frac n={<B>V</B>} d={<H>R₂</H>} /></>, note: 'write each current as V over R (Ohm’s law)' },
            { math: <><Frac n={1} d={<H>R<sub>T</sub></H>} /> = <Frac n={1} d={<H>R₁</H>} /> + <Frac n={1} d={<H>R₂</H>} /></>, note: 'divide everything by V' },
          ]}
        />
        <Callout>
          Adding a bulb in <strong>series</strong> adds resistance, so less current flows and every bulb dims. Adding a branch in <strong>parallel</strong>{' '}
          adds another path, so the total resistance goes <em>down</em> and the battery supplies more current. That’s why houses are wired in parallel: every
          outlet gets the full <Eq>120 V</Eq>.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A 3 Ω and a 6 Ω resistor are in series. What is the total resistance?', choices: ['2 Ω', '4.5 Ω', '9 Ω', '18 Ω'], answer: 2, explain: '3 + 6 = 9 Ω.' },
            { q: 'A 3 Ω and a 6 Ω resistor are in parallel. What is the total resistance?', choices: ['2 Ω', '4.5 Ω', '9 Ω', '18 Ω'], answer: 0, explain: <><Frac n={1} d={3} /> + <Frac n={1} d={6} /> = <Frac n={3} d={6} /> = <Frac n={1} d={2} />, so R<sub>T</sub> = 2 Ω.</>, hint: 'In parallel, the total is always smaller than the smallest resistor.' },
            { q: 'In a series circuit, one bulb burns out. The other bulbs…', choices: ['stay lit', 'go out', 'get brighter'], answer: 1, explain: 'There is only one path. Break it anywhere and the current stops everywhere.' },
            { q: 'In a parallel circuit with a 12 V battery, what voltage does each branch get?', choices: ['12 V', '6 V', 'It depends on the number of branches'], answer: 0, explain: 'Every branch connects straight across the battery, so each gets the full 12 V.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
