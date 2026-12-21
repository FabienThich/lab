import { useEffect, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { round } from '../lib/math'

/* Colours as on the other force pages: the force that drives the system = sky (side-a), the weights = amber (side-b),
   the resisting forces and the tension = pink (hi), the acceleration and the results = green (side-c). */

const g = 9.8
type Mode = 'atwood' | 'table'
const F = (s: string) => <>F<sub>{s}</sub></>

function Arrow({ x1, y1, x2, y2, col }: { x1: number; y1: number; x2: number; y2: number; col: string }) {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * 7} y2={y2 - uy * 7} stroke={col} strokeWidth={3} />
      <path d={`M${x2},${y2} l${-ux * 9 - uy * 5},${-uy * 9 + ux * 5} l${uy * 10},${-ux * 10} z`} fill={col} />
    </g>
  )
}

function Scene({ mode, m1, m2, mu, s, T }: { mode: Mode; m1: number; m2: number; mu: number; s: number; T: number }) {
  const k = 2.2 // px per newton for the table-mode force arrows
  if (mode === 'atwood') {
    const px = 200, py = 40, r = 26
    const y1 = 150 - s, y2 = 150 + s // s > 0: the heavier right mass falls
    const box = (x: number, y: number, m: number, col: string) => (
      <g>
        <rect x={x - 22} y={y} width={44} height={20 + m * 4} rx={4} fill="var(--color-panel)" stroke={col} strokeWidth={2} />
        <text x={x} y={y + 14 + m * 2} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--color-ink)">{m} kg</text>
      </g>
    )
    return (
      <svg viewBox="0 0 400 330">
        <line x1={px} y1={10} x2={px} y2={py} stroke="var(--color-muted)" strokeWidth={3} />
        <circle cx={px} cy={py} r={r} fill="none" stroke="var(--color-muted)" strokeWidth={3} />
        <circle cx={px} cy={py} r={4} fill="var(--color-muted)" />
        <line x1={px - r} y1={py} x2={px - r} y2={y1} stroke="var(--color-ink)" strokeWidth={2} />
        <line x1={px + r} y1={py} x2={px + r} y2={y2} stroke="var(--color-ink)" strokeWidth={2} />
        {box(px - r, y1, m1, 'var(--color-side-b)')}
        {box(px + r, y2, m2, 'var(--color-side-b)')}
        {/* forces on each mass */}
        <Arrow x1={px - r - 40} y1={y1 + 10} x2={px - r - 40} y2={y1 + 10 - T * 0.95} col="var(--color-hi)" />
        <Arrow x1={px - r - 40} y1={y1 + 10} x2={px - r - 40} y2={y1 + 10 + m1 * g * 0.95} col="var(--color-side-b)" />
        <Arrow x1={px + r + 40} y1={y2 + 10} x2={px + r + 40} y2={y2 + 10 - T * 0.95} col="var(--color-hi)" />
        <Arrow x1={px + r + 40} y1={y2 + 10} x2={px + r + 40} y2={y2 + 10 + m2 * g * 0.95} col="var(--color-side-b)" />
        <text x={px - r - 48} y={y1 + 6} textAnchor="end" fontSize={14} fill="var(--color-hi)">F<tspan fontSize={10} dy={3}>T</tspan></text>
        <text x={px - r - 48} y={y1 + 34} textAnchor="end" fontSize={12} fill="var(--color-side-b)">m<tspan fontSize={9} dy={3}>1</tspan><tspan dy={-3}>g</tspan></text>
        <text x={px + r + 48} y={y2 + 6} fontSize={14} fill="var(--color-hi)">F<tspan fontSize={10} dy={3}>T</tspan></text>
        <text x={px + r + 48} y={y2 + 34} fontSize={12} fill="var(--color-side-b)">m<tspan fontSize={9} dy={3}>2</tspan><tspan dy={-3}>g</tspan></text>
      </svg>
    )
  }
  // table and pulley: m1 on the table, m2 hanging
  const tx = 330, ty = 130, r = 18
  const bx = 150 + s, hy = 190 + s
  return (
    <svg viewBox="0 0 400 330">
      <rect x={20} y={ty} width={tx - 20} height={14} fill="var(--color-panel)" stroke="var(--color-muted)" />
      <line x1={40} y1={ty + 14} x2={40} y2={320} stroke="var(--color-muted)" strokeWidth={3} />
      <line x1={tx - 20} y1={ty + 14} x2={tx - 20} y2={320} stroke="var(--color-muted)" strokeWidth={3} />
      {mu > 0 && Array.from({ length: 26 }, (_, i) => <line key={i} x1={26 + i * 11} x2={21 + i * 11} y1={ty} y2={ty - 4} stroke="var(--color-hi)" strokeOpacity={0.5} />)}
      <circle cx={tx} cy={ty - r + 4} r={r} fill="none" stroke="var(--color-muted)" strokeWidth={3} />
      <line x1={bx + 50} y1={ty - 2 * r + 4 + 4} x2={tx} y2={ty - 2 * r + 8} stroke="var(--color-ink)" strokeWidth={2} />
      <line x1={tx + r} y1={ty - r + 4} x2={tx + r} y2={hy} stroke="var(--color-ink)" strokeWidth={2} />
      <rect x={bx - 10} y={ty - 40} width={60} height={40} rx={4} fill="var(--color-panel)" stroke="var(--color-side-b)" strokeWidth={2} />
      <text x={bx + 20} y={ty - 15} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--color-ink)">{m1} kg</text>
      <rect x={tx + r - 22} y={hy} width={44} height={20 + m2 * 4} rx={4} fill="var(--color-panel)" stroke="var(--color-side-b)" strokeWidth={2} />
      <text x={tx + r} y={hy + 14 + m2 * 2} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--color-ink)">{m2} kg</text>
      {/* forces along the rope */}
      <Arrow x1={bx + 50} y1={ty - 52} x2={bx + 50 + T * k} y2={ty - 52} col="var(--color-hi)" />
      <text x={bx + 54 + T * k} y={ty - 48} fontSize={14} fill="var(--color-hi)">F<tspan fontSize={10} dy={3}>T</tspan></text>
      {mu > 0 && <Arrow x1={bx - 10} y1={ty - 8} x2={bx - 10 - mu * m1 * g * k} y2={ty - 8} col="var(--color-hi)" />}
      {mu > 0 && <text x={bx - 14 - mu * m1 * g * k} y={ty - 14} textAnchor="end" fontSize={14} fill="var(--color-hi)">F<tspan fontSize={10} dy={3}>f</tspan></text>}
      <Arrow x1={tx + r - 36} y1={hy + 10} x2={tx + r - 36} y2={hy + 10 + m2 * g * k * 0.8} col="var(--color-side-a)" />
      <text x={tx + r - 40} y={hy + 30} textAnchor="end" fontSize={12} fill="var(--color-side-a)">m<tspan fontSize={9} dy={3}>2</tspan><tspan dy={-3}>g</tspan></text>
    </svg>
  )
}

export function Pulleys() {
  const [mode, setMode] = useState<Mode>('atwood')
  const [m1, setM1] = useState(3)
  const [m2, setM2] = useState(5)
  const [mu, setMu] = useState(0)
  const [s, setS] = useState(0)
  const [run, setRun] = useState(false)

  const M = m1 + m2
  const drive = mode === 'atwood' ? (m2 - m1) * g : m2 * g
  const resist = mode === 'atwood' ? 0 : mu * m1 * g
  const sMax = mode === 'table' ? (mu + 0.1) * m1 * g : 0
  const stuck = mode === 'table' && mu > 0 && drive <= sMax
  const a = stuck ? 0 : (drive - resist) / M // along the rope; negative only in the Atwood case
  const T = mode === 'atwood' ? m1 * (g + a) : m2 * (g - a)
  const limit = mode === 'atwood' ? 100 : 130

  useEffect(() => {
    if (!run) return
    let raf = 0, last = performance.now(), v = 0, pos = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      v += a * dt
      pos += v * dt * 40
      if (Math.abs(pos) >= limit) { setS(Math.sign(pos) * limit); setRun(false); return }
      setS(pos)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, a, limit])

  const reset = () => { setRun(false); setS(0) }
  const change = (f: (v: number) => void) => (v: number) => { reset(); f(v) }

  return (
    <TopicPage slug="pulleys">
      <Step kind="hook" title="Which way, and how fast?">
        <p>
          Hang two buckets over a pulley, one a little heavier. The heavy one sinks, but much more slowly than if you dropped it. Why slowly? And how hard is
          the rope pulling? The trick is to treat the whole thing as <C>one object</C> that bends around the pulley.
        </p>
      </Step>

      <Step kind="play" title="Set the masses and let go">
        <Stage visual={<Scene mode={mode} m1={m1} m2={m2} mu={mode === 'table' ? mu : 0} s={s} T={T} />}>
          <Segmented value={mode} onChange={(v) => { reset(); setMode(v as Mode) }} options={[{ value: 'atwood', label: 'Atwood machine' }, { value: 'table', label: 'Table and pulley' }]} />
          <Slider label={<B>{mode === 'atwood' ? 'left mass m₁' : 'mass on the table m₁'}</B>} value={m1} min={1} max={10} onChange={change(setM1)} display={`${m1} kg`} color="var(--color-side-b)" />
          <Slider label={<B>{mode === 'atwood' ? 'right mass m₂' : 'hanging mass m₂'}</B>} value={m2} min={1} max={10} onChange={change(setM2)} display={`${m2} kg`} color="var(--color-side-b)" />
          {mode === 'table' && <Slider label={<H>friction μ<sub>k</sub></H>} value={mu} min={0} max={0.6} step={0.05} onChange={change(setMu)} display={round(mu, 2)} color="var(--color-hi)" />}
          <Readout>
            <Row label={<A>driving force</A>} value={`${round(Math.abs(drive), 1)} N`} />
            {mode === 'table' && <Row label={<H>friction</H>} value={`${round(stuck ? drive : resist, 1)} N`} />}
            <Row label={<C>acceleration a</C>} value={`${round(Math.abs(a), 2)} m/s²`} />
            <Row label={<H>tension F<sub>T</sub></H>} value={`${round(T, 1)} N`} />
          </Readout>
          <div className="flex gap-2">
            <Button onClick={() => { setS(0); setRun(true) }}>▶ Let go</Button>
            <Button variant="secondary" onClick={reset}>↺</Button>
          </div>
          <Hint>{mode === 'atwood' ? 'Make the masses equal. Then make one a lot heavier. Is the tension ever bigger than both weights?' : 'Turn friction up until the blocks stop moving. Which force is winning?'}</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="One system, then one object">
        <Derivation
          lines={[
            { math: <>follow the rope: forces that pull the system along it are +, forces that hold it back are −</>, note: 'the pulley only changes the direction of the rope' },
            { math: <><C>a</C> = <Frac n={<>{F('net, along the rope')}</>} d={<>m<sub>1</sub> + m<sub>2</sub></>} /></>, note: 'the tension is inside the system: it pulls both masses, in opposite directions, and cancels' },
            { math: <>Atwood: <C>a</C> = <Frac n={<><A>m<sub>2</sub>g</A> − <B>m<sub>1</sub>g</B></>} d={<>m<sub>1</sub> + m<sub>2</sub></>} /> = <Frac n={<>(m<sub>2</sub> − m<sub>1</sub>)g</>} d={<>m<sub>1</sub> + m<sub>2</sub></>} /></>, note: 'the heavier weight drives, the lighter one resists' },
            { math: <>table: <C>a</C> = <Frac n={<><A>m<sub>2</sub>g</A> − <H>μ<sub>k</sub>m<sub>1</sub>g</H></>} d={<>m<sub>1</sub> + m<sub>2</sub></>} /></>, note: 'the hanging weight drives, friction on the table resists' },
            { math: <>one object: <B>m<sub>1</sub>g</B> pulls down, <H>{F('T')}</H> pulls up ⇒ <H>{F('T')}</H> − m<sub>1</sub>g = m<sub>1</sub><C>a</C></>, note: 'Atwood, the lighter mass: it accelerates up' },
            { math: <><H>{F('T')}</H> = m<sub>1</sub>(g + <C>a</C>)</>, note: 'more than m₁g (it accelerates up), less than m₂g (it accelerates down)' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Callout>Step 1, the whole system: <Eq><C>a</C> = <Frac n={F('net, external')} d={<>m<sub>total</sub></>} /></Eq></Callout>
          <Callout>Step 2, one object’s FBD: <Eq>{F('net')} = ma</Eq> for that object alone, to find the tension.</Callout>
        </div>
        <p>
          The same two steps work for carts joined by a rope on a floor. The rope between two carts only pulls the carts behind it, so its tension is
          (mass behind it) × a, plus any friction on those carts.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A 3.0 kg mass and a 5.0 kg mass hang over an ideal pulley. What is the acceleration?', choices: ['2.5 m/s²', '9.8 m/s²', '3.9 m/s²', '6.1 m/s²'], answer: 0, explain: <>a = <Frac n="(5.0 − 3.0)(9.8)" d="3.0 + 5.0" /> ≈ 2.5 m/s².</>, hint: 'Driving force (difference in weights) over the total mass.' },
            { q: 'In an Atwood machine that is accelerating, the tension is…', choices: ['between the two weights', 'equal to the heavier weight', 'equal to the lighter weight', 'the sum of the weights'], answer: 0, explain: 'It is more than the lighter weight (that mass speeds up going up) and less than the heavier weight (that mass speeds up going down).' },
            { q: 'Why does the tension not appear when you find a for the whole system?', choices: ['It is an internal force and cancels', 'It is too small to matter', 'Ropes have no mass', 'It only acts on the pulley'], answer: 0, explain: 'The rope pulls each object with the same tension in opposite directions along the rope, so inside the system it cancels.' },
            { q: 'A 4.0 kg block on a frictionless table is tied over a pulley to a 1.0 kg hanging mass. What is the acceleration?', choices: ['2.0 m/s²', '9.8 m/s²', '2.5 m/s²', '0.25 m/s²'], answer: 0, explain: <>a = <Frac n="(1.0)(9.8)" d="4.0 + 1.0" /> ≈ 2.0 m/s².</> },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
