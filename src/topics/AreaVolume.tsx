import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { useTween } from '../lib/hooks'
import { lerp, round } from '../lib/math'

const PX = 20 // pixels per unit
/** "14π", "π", "6.5π" */
const piForm = (k: number) => `${k === 1 ? '' : Number.isInteger(k) ? k : round(k, 2)}π`
const K = 0.3 // how squashed circles look in our slanted view

/* ---------------- Cylinder unrolling into a net ---------------- */
function Unroll({ r, h, t }: { r: number; h: number; t: number }) {
  const rp = r * PX
  const hp = h * PX
  const cx = 280
  const y0 = 140
  const bend = rp / Math.max(1 - t, 0.001) // radius of the curl: grows to infinity as it flattens
  const N = 72
  const pt = (s: number) => {
    const a = s / bend
    return { x: cx + bend * Math.sin(a), z: bend * (1 - Math.cos(a)) }
  }
  const strips = Array.from({ length: N }, (_, i) => {
    const s0 = -Math.PI * rp + (2 * Math.PI * rp * i) / N
    const s1 = s0 + (2 * Math.PI * rp) / N
    const p0 = pt(s0)
    const p1 = pt(s1)
    const z = (p0.z + p1.z) / 2
    return { p0, p1, z, front: Math.cos((s0 + s1) / 2 / bend) }
  }).sort((a, b) => b.z - a.z)

  const capRy = lerp(rp * K, rp, t)
  const topCy = lerp(y0 - rp * K, y0 - rp - 8, t)
  const botCy = lerp(y0 + hp - rp * K, y0 + hp + rp + 8, t)
  const show = Math.max(0, (t - 0.8) / 0.2)

  return (
    <svg viewBox="0 0 560 480">
      <ellipse cx={cx} cy={botCy} rx={rp} ry={capRy} fill="var(--color-side-b)" fillOpacity={0.8} stroke="var(--color-panel-2)" />
      {strips.map((st, i) => (
        <polygon
          key={i}
          points={`${st.p0.x},${y0 - st.p0.z * K} ${st.p1.x},${y0 - st.p1.z * K} ${st.p1.x},${y0 + hp - st.p1.z * K} ${st.p0.x},${y0 + hp - st.p0.z * K}`}
          fill="var(--color-side-a)"
          fillOpacity={0.45 + 0.4 * Math.max(st.front, 0)}
          stroke="var(--color-side-a)"
          strokeWidth={0.6}
        />
      ))}
      <ellipse cx={cx} cy={topCy} rx={rp} ry={capRy} fill="var(--color-side-b)" fillOpacity={0.9} stroke="var(--color-panel-2)" />

      {/* radius on the top lid (always) */}
      <line x1={cx} y1={topCy} x2={cx + rp} y2={topCy} stroke="var(--color-ink)" strokeWidth={2} />
      <circle cx={cx} cy={topCy} r={2.5} fill="var(--color-ink)" />
      <text x={cx + rp / 2} y={topCy - 6} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-ink)" className="math">r</text>

      {/* height dimension line (always), moves out as the label flattens */}
      {(() => {
        const xh = cx + lerp(rp, Math.PI * rp, t) + 16
        return (
          <g stroke="var(--color-ink)" strokeWidth={1.8}>
            <line x1={xh} y1={y0} x2={xh} y2={y0 + hp} />
            <line x1={xh - 6} y1={y0} x2={xh + 6} y2={y0} />
            <line x1={xh - 6} y1={y0 + hp} x2={xh + 6} y2={y0 + hp} />
            <text x={xh + 10} y={y0 + hp / 2 + 5} fontSize={15} fontWeight={700} fill="var(--color-ink)" stroke="none" className="math">h</text>
          </g>
        )
      })()}

      <g opacity={show} fontWeight={700}>
        {/* the area of the label, inside the rectangle */}
        <text x={cx} y={y0 + hp / 2 + 6} textAnchor="middle" fontSize={17} fill="var(--color-page)" className="math">2πr × h</text>

        {/* length of the rectangle = circumference */}
        {(() => {
          const L = cx - Math.PI * rp
          const R = cx + Math.PI * rp
          const yd = y0 + hp + 2 * rp + 26
          return (
            <g>
              <g stroke="var(--color-side-a)" strokeWidth={1.5} strokeDasharray="4 4">
                <line x1={L} y1={y0 + hp + 4} x2={L} y2={yd + 6} />
                <line x1={R} y1={y0 + hp + 4} x2={R} y2={yd + 6} />
              </g>
              <line x1={L} y1={yd} x2={R} y2={yd} stroke="var(--color-side-a)" strokeWidth={2} markerStart="url(#dimA)" markerEnd="url(#dimA)" />
              <text x={cx} y={yd + 20} textAnchor="middle" fontSize={15} fill="var(--color-side-a)">
                <tspan className="math">length = 2πr</tspan> ≈ {(2 * Math.PI * r).toFixed(2)}
              </text>
            </g>
          )
        })()}

        {/* lids: radius and area */}
        <line x1={cx} y1={botCy} x2={cx + rp} y2={botCy} stroke="var(--color-ink)" strokeWidth={2} />
        <circle cx={cx} cy={botCy} r={2.5} fill="var(--color-ink)" />
        <text x={cx + rp / 2} y={botCy - 6} textAnchor="middle" fontSize={14} fill="var(--color-ink)" className="math">r</text>
        <text x={cx} y={topCy + rp / 2 + 6} textAnchor="middle" fontSize={15} fill="var(--color-page)" className="math">πr²</text>
        <text x={cx} y={botCy + rp / 2 + 6} textAnchor="middle" fontSize={15} fill="var(--color-page)" className="math">πr²</text>
      </g>
      <defs>
        <marker id="dimA" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={8} markerHeight={8} orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 z" fill="var(--color-side-a)" />
        </marker>
      </defs>
    </svg>
  )
}

/* ---------------- Cone poured into cylinder ---------------- */
function Pour({ r, h, poured }: { r: number; h: number; poured: number }) {
  const rp = r * PX
  const hp = h * PX
  const top = 70
  const cone = { x: 150 }
  const cyl = { x: 400 }
  const pouring = poured - Math.floor(poured) // 0..1 during a pour
  const coneFill = poured >= 3 ? 0 : 1 - pouring
  const k = Math.cbrt(coneFill) // water height fraction in a cone (volume grows like height³)
  const apexY = top + hp
  const wY = apexY - hp * k
  const level = poured / 3

  return (
    <svg viewBox="0 0 560 300">
      {/* cone (point down) */}
      {coneFill > 0.001 && (
        <>
          <polygon points={`${cone.x - rp * k},${wY} ${cone.x + rp * k},${wY} ${cone.x},${apexY}`} fill="var(--color-side-a)" fillOpacity={0.7} />
          <ellipse cx={cone.x} cy={wY} rx={rp * k} ry={rp * k * K} fill="var(--color-side-a)" />
        </>
      )}
      <ellipse cx={cone.x} cy={top} rx={rp} ry={rp * K} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
      <path d={`M${cone.x - rp},${top} L${cone.x},${apexY} L${cone.x + rp},${top}`} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
      <text x={cone.x} y={apexY + 28} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-b)">cone</text>
      <g fontSize={14} fontWeight={700} className="math">
        <line x1={cone.x} y1={top} x2={cone.x + rp} y2={top} stroke="var(--color-ink)" strokeWidth={2} />
        <text x={cone.x + rp / 2} y={top - 6} textAnchor="middle" fill="var(--color-ink)">r</text>
        <line x1={cone.x} y1={top} x2={cone.x} y2={apexY} stroke="var(--color-ink)" strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={cone.x - 8} y={top + hp / 2 + 5} textAnchor="end" fill="var(--color-ink)">h</text>
      </g>

      {/* cylinder */}
      {level > 0.001 && (
        <>
          <rect x={cyl.x - rp} y={top + hp - hp * level} width={2 * rp} height={hp * level} fill="var(--color-side-a)" fillOpacity={0.7} />
          <ellipse cx={cyl.x} cy={top + hp} rx={rp} ry={rp * K} fill="var(--color-side-a)" fillOpacity={0.7} />
          <ellipse cx={cyl.x} cy={top + hp - hp * level} rx={rp} ry={rp * K} fill="var(--color-side-a)" />
        </>
      )}
      {[1, 2].map((i) => (
        <path
          key={i}
          d={`M${cyl.x - rp},${top + hp - (hp * i) / 3} A${rp},${rp * K} 0 0 0 ${cyl.x + rp},${top + hp - (hp * i) / 3}`}
          fill="none"
          stroke="var(--color-muted)"
          strokeDasharray="4 4"
        />
      ))}
      <ellipse cx={cyl.x} cy={top} rx={rp} ry={rp * K} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
      <path d={`M${cyl.x - rp},${top} V${top + hp} A${rp},${rp * K} 0 0 0 ${cyl.x + rp},${top + hp} V${top}`} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
      <text x={cyl.x} y={top + hp + rp * K + 26} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-c)">cylinder</text>
      <g fontSize={14} fontWeight={700} className="math">
        <line x1={cyl.x} y1={top} x2={cyl.x + rp} y2={top} stroke="var(--color-ink)" strokeWidth={2} />
        <text x={cyl.x + rp / 2} y={top - 6} textAnchor="middle" fill="var(--color-ink)">r</text>
        <g stroke="var(--color-ink)" strokeWidth={1.8}>
          <line x1={cyl.x + rp + 14} y1={top} x2={cyl.x + rp + 14} y2={top + hp} />
          <line x1={cyl.x + rp + 8} y1={top} x2={cyl.x + rp + 20} y2={top} />
          <line x1={cyl.x + rp + 8} y1={top + hp} x2={cyl.x + rp + 20} y2={top + hp} />
        </g>
        <text x={cyl.x + rp + 24} y={top + hp / 2 + 5} fill="var(--color-ink)">h</text>
      </g>

      {/* pouring stream */}
      {pouring > 0.02 && pouring < 0.98 && (
        <path d={`M${cone.x + rp},${top} Q${(cone.x + cyl.x) / 2},${top - 50} ${cyl.x},${top + 4}`} fill="none" stroke="var(--color-side-a)" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      )}
    </svg>
  )
}

export function AreaVolume() {
  const [mode, setMode] = useState<'unroll' | 'pour'>('unroll')
  const [r, setR] = useState(2)
  const [h, setH] = useState(5)
  const [unrolled, setUnrolled] = useState(false)
  const [pours, setPours] = useState(0)
  const t = useTween(unrolled ? 1 : 0, 2000)
  const poured = useTween(pours, 1500)

  const lateral = 2 * Math.PI * r * h
  const caps = 2 * Math.PI * r * r
  const vCyl = Math.PI * r * r * h

  return (
    <TopicPage slug="area-volume">
      <Step kind="hook" title="How much label, how much soup?">
        <p>
          A soup company needs to know two things about a can: how much <strong>metal and paper</strong> it takes to make (surface area), and how
          much <strong>soup</strong> fits inside (volume). An ice cream shop wonders: how many cones of ice cream fill one tub?
        </p>
      </Step>

      <Step kind="play" title={mode === 'unroll' ? 'Unroll the can' : 'Pour cones into the cylinder'}>
        <Stage visual={mode === 'unroll' ? <Unroll r={r} h={h} t={t} /> : <Pour r={r} h={h} poured={poured} />}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'unroll', label: 'Surface area' },
              { value: 'pour', label: 'Volume' },
            ]}
          />
          <Slider label="radius r" value={r} min={1} max={3} step={0.5} onChange={(v) => { setR(v); setPours(0) }} />
          <Slider label="height h" value={h} min={2} max={8} step={0.5} onChange={(v) => { setH(v); setPours(0) }} />

          {mode === 'unroll' ? (
            <>
              <Button onClick={() => setUnrolled(!unrolled)}>{unrolled ? '↺ Roll it back up' : '▶ Unroll the can'}</Button>
              <Readout>
                <Row label={<A>label: 2πrh</A>} value={<>2π({r})({h}) = {piForm(2 * r * h)} ≈ {lateral.toFixed(2)}</>} />
                <Row label={<B>two lids: 2πr²</B>} value={<>2π({r})² = {piForm(2 * r * r)} ≈ {caps.toFixed(2)}</>} />
                <div className="my-1 border-t border-line" />
                <Row label={<C>surface area</C>} value={<>{piForm(2 * r * h)} + {piForm(2 * r * r)} = {piForm(2 * r * h + 2 * r * r)} ≈ {(lateral + caps).toFixed(2)}</>} />
              </Readout>
              <p className="text-xs text-muted">
                Each decimal is rounded on its own, so the rounded parts can add up to 0.01 off the rounded total. Add the exact π values instead, then round once at the end.
              </p>
              <Hint>When the label is flat, it's a rectangle. How wide is it? It used to wrap all the way around the circle.</Hint>
            </>
          ) : (
            <>
              <div className="flex gap-2">
                <Button onClick={() => setPours(Math.min(3, pours + 1))} disabled={pours >= 3}>
                  {pours >= 3 ? 'Full!' : `Pour cone #${pours + 1}`}
                </Button>
                <Button variant="secondary" onClick={() => setPours(0)}>↺ Empty</Button>
              </div>
              <Readout>
                <Row label="cones poured" value={pours} />
                <Row label={<C>cylinder: πr²h</C>} value={<>{piForm(r * r * h)} ≈ {vCyl.toFixed(2)}</>} />
                <Row label={<B>one cone: <Frac n={1} d={3} />πr²h</B>} value={<>≈ {(vCyl / 3).toFixed(2)}</>} />
              </Readout>
              <Hint>Same radius, same height. How many cones does it take to fill the cylinder?</Hint>
            </>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Where the formulas come from">
        <h3 className="font-semibold">Surface area of a cylinder</h3>
        <Derivation
          lines={[
            { math: <>label = rectangle, height h</>, note: 'unrolled' },
            { math: <>width = <A>2πr</A></>, note: 'it wrapped once around the circle: the circumference' },
            { math: <>label area = <A>2πrh</A></>, note: 'width × height' },
            { math: <>lids = <B>2 × πr²</B></>, note: 'two circles' },
            { math: <>SA = <B>2πr²</B> + <A>2πrh</A></>, note: 'add them up' },
          ]}
        />
        <h3 className="pt-4 font-semibold">Volume of a cylinder and a cone</h3>
        <p>
          A cylinder is a stack of identical circles, like a stack of coins. Volume = area of the base × height:
        </p>
        <Eq big>V<sub>cylinder</sub> = πr² × h</Eq>
        <p>It takes exactly <strong>3</strong> cones to fill the cylinder with the same base and height, so:</p>
        <Eq big>V<sub>cone</sub> = <Frac n={1} d={3} />πr²h</Eq>
        <Callout>
          The same "one third" is true for <strong>any pyramid</strong> compared to the prism with the same base and height. A square pyramid
          is <Frac n={1} d={3} /> of a box.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'A cylinder has r = 3 cm and h = 10 cm. What is its volume?',
              choices: ['30π cm³', '60π cm³', '90π cm³', '300π cm³'],
              answer: 2,
              explain: 'π × 3² × 10 = 90π ≈ 283 cm³.',
            },
            {
              q: 'A cone has the same radius and height as that cylinder. Its volume is…',
              choices: ['30π cm³', '45π cm³', '90π cm³', '270π cm³'],
              answer: 0,
              explain: <><Frac n={1} d={3} /> × 90π = 30π.</>,
            },
            {
              q: 'Unrolled, the label of a can with r = 4 is a rectangle. How wide is it?',
              choices: ['4π', '8π', '16π', '8'],
              answer: 1,
              explain: 'Width = circumference = 2π × 4 = 8π.',
              hint: 'The label wraps once around the circle.',
            },
            {
              q: 'Which needs more material: lids or label, for a can with r = 2, h = 10?',
              choices: ['The two lids', 'The label'],
              answer: 1,
              explain: 'Lids: 2π(2²) = 8π. Label: 2π(2)(10) = 40π.',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
