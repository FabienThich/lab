import { useRef, useState, type ReactNode } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Handle, Hint, Readout, Row, Segmented, Slider, Sqrt, Stage, Step } from '../components/ui'
import { interiorWedge, sectorPath } from '../lib/geom'
import { useSvgDrag } from '../lib/hooks'
import { clamp, dist, num, toRad, type Pt } from '../lib/math'

const U = 40 // px per unit
const COL = { a: 'var(--color-side-a)', b: 'var(--color-side-b)', c: 'var(--color-side-c)' }

/* ---------------- Any triangle ---------------- */
function AnyTriangle({ V, setV }: { V: Pt[]; setV: (v: Pt[]) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const active = useRef(0)
  const drag = useSvgDrag(svgRef, (p) => {
    const next = [...V]
    next[active.current] = { x: clamp(p.x, 30, 530), y: clamp(p.y, 30, 370) }
    setV(next)
  })
  const [Av, Bv, Cv] = V
  const names = ['A', 'B', 'C']
  // side opposite each vertex
  const sides = [
    { p: Bv, q: Cv, name: 'a', color: COL.a },
    { p: Cv, q: Av, name: 'b', color: COL.b },
    { p: Av, q: Bv, name: 'c', color: COL.c },
  ]
  const cen = { x: (Av.x + Bv.x + Cv.x) / 3, y: (Av.y + Bv.y + Cv.y) / 3 }
  return (
    <svg ref={svgRef} viewBox="0 0 560 400">
      {sides.map((s) => {
        const m = { x: (s.p.x + s.q.x) / 2, y: (s.p.y + s.q.y) / 2 }
        const d = Math.hypot(m.x - cen.x, m.y - cen.y) || 1
        return (
          <g key={s.name}>
            <line x1={s.p.x} y1={s.p.y} x2={s.q.x} y2={s.q.y} stroke={s.color} strokeWidth={4} />
            <text x={m.x + ((m.x - cen.x) / d) * 18} y={m.y + ((m.y - cen.y) / d) * 18 + 5} textAnchor="middle" fontSize={16} fontWeight={700} fill={s.color} className="math">
              {s.name}
            </text>
          </g>
        )
      })}
      {V.map((v, i) => {
        const w = interiorWedge(v, V[(i + 1) % 3], V[(i + 2) % 3])
        const d = Math.hypot(v.x - cen.x, v.y - cen.y) || 1
        return (
          <g key={i}>
            <path d={sectorPath(v.x, v.y, 26, w.start, w.sweep)} fill="var(--color-hi)" opacity={0.35} />
            <text x={v.x + ((v.x - cen.x) / d) * 30} y={v.y + ((v.y - cen.y) / d) * 30 + 5} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--color-ink)">
              {names[i]}
            </text>
            <Handle
              x={v.x}
              y={v.y}
              color="var(--color-hi)"
              onPointerDown={(e) => {
                active.current = i
                drag(e)
              }}
            />
          </g>
        )
      })}
    </svg>
  )
}

/* ---------------- Ambiguous case ---------------- */
/* C stays on one vertical line, so the height never moves sideways and the two landing spots are always the same distance
   from its foot. B₁ (green) is the far spot, B₂ (indigo) the near one. */
const B1COL = 'var(--color-side-c)'
const B2COL = 'var(--color-accent)'
const halo = { paintOrder: 'stroke', stroke: 'var(--color-panel-2)', strokeWidth: 4 } as const
type Case = { rule: string; count: string; on: boolean; set: number }

function Ambiguous({ angA, b, a }: { angA: number; b: number; a: number }) {
  const u = 29, ground = 250
  const h = b * Math.sin(toRad(angA))
  const F = { x: 290, y: ground }
  const Cp = { x: F.x, y: ground - h * u }
  const Ap = { x: F.x - b * Math.cos(toRad(angA)) * u, y: ground }
  const reach = a >= h - 1e-9
  const root = Math.sqrt(Math.max(a * a - h * h, 0)) * u
  const touch = root < 0.5
  const far = { x: F.x + root, y: ground }, near = { x: F.x - root, y: ground }
  // a landing spot counts only on the right-hand side of A
  const farOk = reach && far.x > Ap.x + 0.5
  const nearOk = reach && !touch && near.x > Ap.x + 0.5
  const spots = [
    ...(reach && !touch ? [{ p: near, ok: nearOk, col: B2COL, name: 'B₂' }] : []),
    ...(reach ? [{ p: far, ok: farOk, col: B1COL, name: nearOk ? 'B₁' : 'B' }] : []),
  ]
  const bothBad = reach && !farOk && !nearOk
  return (
    <svg viewBox="0 0 580 310">
      <line x1={0} y1={ground} x2={Ap.x} y2={ground} stroke="var(--color-line)" strokeWidth={2} strokeDasharray="4 5" />
      <line x1={Ap.x} y1={ground} x2={580} y2={ground} stroke="var(--color-muted)" strokeWidth={2} />
      <path d={`M${Cp.x - a * u},${Cp.y} A${a * u},${a * u} 0 0 0 ${Cp.x + a * u},${Cp.y}`} fill="none" stroke={COL.a} strokeDasharray="6 5" strokeWidth={1.5} />
      {spots.map((s) => (
        <g key={s.name}>
          {s.ok && <polygon points={`${Ap.x},${ground} ${s.p.x},${ground} ${Cp.x},${Cp.y}`} fill={s.col} fillOpacity={0.15} />}
          {s.ok && <path d={sectorPath(s.p.x, ground, 26, interiorWedge(s.p, Ap, Cp).start, interiorWedge(s.p, Ap, Cp).sweep)} fill={s.col} opacity={0.5} />}
          <line x1={Cp.x} y1={Cp.y} x2={s.p.x} y2={ground} stroke={COL.a} strokeWidth={s.ok ? 4 : 2} strokeDasharray={s.ok ? undefined : '5 5'} strokeOpacity={s.ok ? 1 : 0.6} />
        </g>
      ))}
      {!reach && <line x1={Cp.x} y1={Cp.y} x2={Cp.x + a * u * 0.35} y2={Cp.y + a * u * Math.sqrt(1 - 0.35 ** 2)} stroke={COL.a} strokeWidth={4} />}
      <line x1={Cp.x} y1={Cp.y} x2={F.x} y2={ground} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="4 4" />
      <path d={`M${F.x - 10},${ground} V${ground - 10} H${F.x}`} fill="none" stroke="var(--color-hi)" />
      <text x={Cp.x + (angA > 90 ? -8 : 7)} y={ground - 24} textAnchor={angA > 90 ? 'end' : 'start'} fontSize={15} fontWeight={700} fill="var(--color-hi)" {...halo}>h = {num(h, 2)}</text>
      <path d={sectorPath(Ap.x, ground, 30, 0, angA)} fill="var(--color-hi)" opacity={0.5} />
      <line x1={Ap.x} y1={ground} x2={Cp.x} y2={Cp.y} stroke={COL.b} strokeWidth={4} />
      <text x={(Ap.x + Cp.x) / 2 - 14} y={(ground + Cp.y) / 2 + (angA > 90 ? 12 : -8)} textAnchor="middle" fontSize={17} fontWeight={700} fill={COL.b} {...halo}>b</text>
      <text x={Ap.x} y={ground + 24} textAnchor="middle" fontSize={17} fontWeight={800} fill="var(--color-ink)">A</text>
      <text x={Cp.x} y={Cp.y - 10} textAnchor="middle" fontSize={17} fontWeight={800} fill="var(--color-ink)">C</text>
      {spots.map((s) => (
        <g key={s.name}>
          <circle cx={s.p.x} cy={ground} r={6} fill={s.ok ? s.col : 'var(--color-panel-2)'} stroke={s.ok ? s.col : 'var(--color-bad)'} strokeWidth={2} />
          {s.ok ? (
            <text x={s.p.x} y={ground + 24} textAnchor="middle" fontSize={17} fontWeight={800} fill={s.col}>{s.name}</text>
          ) : bothBad ? null : (
            <text x={clamp(s.p.x, 60, 520)} y={ground + 46} textAnchor="middle" fontSize={14} fill="var(--color-bad)">{Math.abs(s.p.x - Ap.x) < 1 ? 'lands on A' : 'wrong side of A'}</text>
          )}
        </g>
      ))}
      {bothBad && <text x={Cp.x} y={ground + 46} textAnchor="middle" fontSize={14} fill="var(--color-bad)">neither spot is to the right of A</text>}
    </svg>
  )
}

/* ---------------- Ambiguous case: the proof, one picture per step ---------------- */
type ProofStep = { title: string; text: ReactNode; math?: ReactNode }
const ACUTE: ProofStep[] = [
  { title: 'The shortest way down', text: 'The straight drop from C to the ground is the height h. Nothing shorter than h can reach.', math: <>sin A = <Frac n="h" d="b" />, so h = b sin A</> },
  { title: 'Longer than h: two landing spots', text: 'Swing side a from C. It lands once on each side of the height. Both right triangles have the same h and the same a, so both spots are the same distance from the foot.', math: <>distance from the foot = <Sqrt>a² − h²</Sqrt></> },
  { title: 'The two swings make an isosceles triangle', text: <>CB₁ and CB₂ are both a, so the two base angles are equal. Call each one B₁.</>, math: <>∠CB₂B₁ = ∠CB₁B₂ = B₁</> },
  { title: 'The second angle', text: <>A, B₂ and B₁ are on one straight line, so the two angles at B₂ add to 180°. Both triangles have the same sine, <Frac n="h" d="a" />. Your calculator’s sin⁻¹ gives only the acute one.</>, math: <>B₂ = 180° − B₁, and sin B₂ = sin B₁</> },
  { title: 'When does B₂ count?', text: 'B₁ always works once a is longer than h. B₂ has to be to the right of A, so it must be closer to the foot than A is. Compare the two lengths on the ground: they have the same h, so this happens exactly when a < b.', math: <><Sqrt>a² − h²</Sqrt> {'<'} <Sqrt>b² − h²</Sqrt> when a {'<'} b</> },
]
const OBTUSE: ProofStep[] = [
  { title: 'The height falls outside', text: 'When A is obtuse, C leans back past A. The foot of the height is on the far side of A, outside the triangle.' },
  { title: 'How far away is A?', text: 'Side b, the height and the ground make a right triangle.', math: <>foot to A = <Sqrt>b² − h²</Sqrt></> },
  { title: 'How far does a reach?', text: 'Side a, the height and the ground make another right triangle with the same h.', math: <>foot to B = <Sqrt>a² − h²</Sqrt></> },
  { title: 'B has to get past A', text: 'So the reach of a must be longer than the reach of b. With the same h, that means a > b: one triangle. If a ≤ b, side a lands before A or on it, and there is no triangle.', math: <><Sqrt>a² − h²</Sqrt> {'>'} <Sqrt>b² − h²</Sqrt> when a {'>'} b</> },
  { title: 'Why never two?', text: <>The second spot is on the wrong side of A. The angles agree: 180° − B is obtuse, and a triangle has no room for two obtuse angles.</>, math: <>A + (180° − B) {'>'} 180° when A is obtuse and B is acute</> },
]

function SwingProof({ obtuse, step }: { obtuse: boolean; step: number }) {
  const u = obtuse ? 34 : 40, ground = 230
  const [h, fa, reach] = obtuse ? [4.4, 2.6, 5.6] : [4.5, 5.4, 3.1]
  const F = obtuse ? 250 : 290
  const Cp = { x: F, y: ground - h * u }
  const Ap = { x: obtuse ? F + fa * u : F - fa * u, y: ground }
  const B1 = { x: F + reach * u, y: ground }, B2 = { x: F - reach * u, y: ground }
  const showB1 = obtuse ? step >= 2 : step >= 1
  const showB2 = obtuse ? step === 4 : step >= 1
  const short = { x: F + 1.5 * u, y: ground }
  const text = (x: number, y: number, t: string, col: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} fontSize={17} fontWeight={700} fill={col} {...halo}>{t}</text>
  )
  const swing = (p: Pt, dash = false) => <line x1={Cp.x} y1={Cp.y} x2={p.x} y2={p.y} stroke={COL.a} strokeWidth={dash ? 2.5 : 4} strokeDasharray={dash ? '6 5' : undefined} />
  const wedge = (v: Pt, p: Pt, col: string) => { const w = interiorWedge(v, p, Cp); return <path d={sectorPath(v.x, v.y, 30, w.start, w.sweep)} fill={col} opacity={0.5} /> }
  const measure = (x1: number, x2: number, y: number, col: string) => <path d={`M${x1},${y - 5} V${y + 5} M${x1},${y} H${x2} M${x2},${y - 5} V${y + 5}`} fill="none" stroke={col} strokeWidth={3} />
  return (
    <svg viewBox="0 0 560 310">
      <line x1={10} y1={ground} x2={550} y2={ground} stroke="var(--color-muted)" strokeWidth={2} />
      {!obtuse && step >= 2 && step <= 3 && <polygon points={`${B2.x},${ground} ${B1.x},${ground} ${Cp.x},${Cp.y}`} fill={COL.a} fillOpacity={0.14} />}
      {obtuse && step >= 3 && <polygon points={`${Ap.x},${ground} ${B1.x},${ground} ${Cp.x},${Cp.y}`} fill={B1COL} fillOpacity={0.18} />}
      {showB1 && swing(B1)}
      {showB2 && swing(B2, obtuse)}
      {obtuse && step === 3 && swing(short, true)}
      <line x1={Cp.x} y1={Cp.y} x2={F} y2={ground} stroke="var(--color-hi)" strokeWidth={step === 0 ? 4 : 2.5} strokeDasharray="5 4" />
      <path d={`M${F - 11},${ground} V${ground - 11} H${F}`} fill="none" stroke="var(--color-hi)" />
      <line x1={Ap.x} y1={ground} x2={Cp.x} y2={Cp.y} stroke={COL.b} strokeWidth={4} />
      <path d={sectorPath(Ap.x, ground, 24, 0, obtuse ? 180 - (Math.atan2(h, fa) * 180) / Math.PI : (Math.atan2(h, fa) * 180) / Math.PI)} fill="var(--color-hi)" opacity={0.5} />
      {!obtuse && step >= 2 && step <= 3 && <>{wedge(B1, B2, B1COL)}{wedge(B2, B1, B1COL)}</>}
      {!obtuse && step === 3 && wedge(B2, Ap, B2COL)}
      {obtuse && step === 4 && wedge(B1, Ap, B1COL)}

      {text(F + 8, ground - (h * u) / 2 + 24, 'h', 'var(--color-hi)', 'start')}
      {text((Ap.x + Cp.x) / 2 + (obtuse ? 12 : -14), ground - (h * u) / 2 - 8, 'b', COL.b)}
      {showB1 && text((B1.x + Cp.x) / 2 + 14, ground - (h * u) / 2 - 8, 'a', COL.a)}
      {!obtuse && showB2 && text((B2.x + Cp.x) / 2 + (step >= 1 ? 16 : 0), ground - (h * u) / 2 - 2, 'a', COL.a)}
      {text(Cp.x, Cp.y - 11, 'C', 'var(--color-ink)')}
      {text(Ap.x, ground + 24, 'A', 'var(--color-ink)')}
      {showB1 && <><circle cx={B1.x} cy={ground} r={6} fill={B1COL} />{text(B1.x, ground + 24, obtuse ? 'B' : 'B₁', B1COL)}</>}
      {showB2 && <><circle cx={B2.x} cy={ground} r={6} fill={obtuse ? 'var(--color-panel-2)' : B2COL} stroke={obtuse ? 'var(--color-bad)' : B2COL} strokeWidth={2} />{text(B2.x, ground + 24, obtuse ? 'wrong side' : 'B₂', obtuse ? 'var(--color-bad)' : B2COL)}</>}
      {obtuse && step === 3 && <><circle cx={short.x} cy={ground} r={6} fill="var(--color-panel-2)" stroke="var(--color-bad)" strokeWidth={2} />{text(short.x - 6, ground + 24, 'a too short', 'var(--color-bad)', 'end')}</>}
      {/* the lengths along the ground */}
      {!obtuse && step === 1 && <>{measure(B2.x, F, ground + 44, COL.a)}{measure(F, B1.x, ground + 44, COL.a)}{text(F, ground + 70, 'equal', COL.a)}</>}
      {!obtuse && step === 4 && <>{measure(B2.x, F, ground + 40, COL.a)}{measure(Ap.x, F, ground + 58, COL.b)}{text(F + 10, ground + 46, 'reach of a', COL.a, 'start')}{text(F + 10, ground + 66, 'reach of b', COL.b, 'start')}</>}
      {obtuse && step >= 1 && step <= 3 && <>{measure(F, Ap.x, ground + 40, COL.b)}{text(F - 10, ground + 46, 'reach of b', COL.b, 'end')}</>}
      {obtuse && (step === 2 || step === 3) && <>{measure(F, B1.x, ground + 58, COL.a)}{text(F - 10, ground + 68, 'reach of a', COL.a, 'end')}</>}
    </svg>
  )
}

function AmbiguousProof() {
  const [kind, setKind] = useState<'acute' | 'obtuse'>('acute')
  const [step, setStep] = useState(0)
  const steps = kind === 'acute' ? ACUTE : OBTUSE
  const s = steps[step]
  return (
    <div className="space-y-4">
      <Segmented value={kind} onChange={(k) => { setKind(k); setStep(0) }} options={[{ value: 'acute', label: 'A is acute' }, { value: 'obtuse', label: 'A is obtuse' }]} />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-line bg-panel-2">
          <SwingProof obtuse={kind === 'obtuse'} step={step} />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted">Step {step + 1} of {steps.length}</p>
          <h4 className="text-lg font-semibold">{s.title}</h4>
          <p>{s.text}</p>
          {s.math && <p className="math text-lg">{s.math}</p>}
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep(step - 1)} disabled={step === 0}>← Back</Button>
            <Button onClick={() => setStep(step + 1)} disabled={step === steps.length - 1}>Next step →</Button>
          </div>
        </div>
      </div>
      <Readout>
        {kind === 'acute' ? (
          <>
            <Row label="a < h" value="no triangle" />
            <Row label="a = h" value="one right triangle" />
            <Row label="h < a < b" value="two triangles" />
            <Row label="a ≥ b" value="one triangle" />
          </>
        ) : (
          <>
            <Row label="a ≤ b" value="no triangle" />
            <Row label="a > b" value="one triangle" />
          </>
        )}
      </Readout>
    </div>
  )
}

function ProofDiagram() {
  return (
    <svg viewBox="0 0 440 230">
      <polygon points="30,190 410,190 150,40" fill="none" stroke="var(--color-ink)" strokeWidth={2} />
      <line x1={150} y1={40} x2={150} y2={190} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="5 4" />
      <path d="M150,178 H162 V190" fill="none" stroke="var(--color-hi)" />
      <text x={156} y={120} fontSize={15} fontWeight={700} fill="var(--color-hi)">h</text>
      <text x={78} y={108} fontSize={15} fontWeight={700} fill={COL.b} className="math">b</text>
      <text x={290} y={108} fontSize={15} fontWeight={700} fill={COL.a} className="math">a</text>
      <text x={90} y={210} fontSize={14} fill={COL.c} className="math">x</text>
      <text x={280} y={210} fontSize={14} fill={COL.c} className="math">c − x</text>
      <text x={16} y={200} fontSize={15} fontWeight={800} fill="var(--color-ink)">A</text>
      <text x={414} y={200} fontSize={15} fontWeight={800} fill="var(--color-ink)">B</text>
      <text x={144} y={30} fontSize={15} fontWeight={800} fill="var(--color-ink)">C</text>
    </svg>
  )
}

export function SineCosineLaw() {
  const [mode, setMode] = useState<'any' | 'ssa'>('any')
  const [V, setV] = useState<Pt[]>([
    { x: 80, y: 320 },
    { x: 470, y: 320 },
    { x: 220, y: 90 },
  ])
  const [angA, setAngA] = useState(40)
  const [sideA, setSideA] = useState(5)
  const b = 7
  const h = b * Math.sin(toRad(angA))

  const [Av, Bv, Cv] = V
  const a = dist(Bv, Cv) / U
  const bb = dist(Cv, Av) / U
  const c = dist(Av, Bv) / U
  const angAll = V.map((v, i) => interiorWedge(v, V[(i + 1) % 3], V[(i + 2) % 3]).sweep)
  const [A1, B1, C1] = angAll
  const ratio = (s: number, ang: number) => s / Math.sin(toRad(ang))

  // ambiguous case: which rule applies, and the angles of each triangle
  const eq = (p: number, q: number) => Math.abs(p - q) < 1e-6
  const acute = angA < 90
  const cases: Case[] = acute
    ? [
        { rule: 'a < h', count: 'none', on: sideA < h && !eq(sideA, h), set: h * 0.75 },
        { rule: 'a = h', count: 'one (right angle)', on: eq(sideA, h), set: h },
        { rule: 'h < a < b', count: 'two', on: sideA > h && !eq(sideA, h) && sideA < b, set: (h + b) / 2 },
        { rule: 'a ≥ b', count: 'one', on: sideA >= b, set: 8 },
      ]
    : [
        { rule: 'a ≤ b', count: 'none', on: sideA <= b, set: (h + b) / 2 },
        { rule: 'a > b', count: 'one', on: sideA > b, set: 8.5 },
      ]
  const count = cases.find((k) => k.on)!.count
  const angB = count === 'none' ? NaN : (Math.asin(Math.min(1, h / sideA)) * 180) / Math.PI
  const solved = count === 'none' ? [] : count === 'two' ? [angB, 180 - angB] : [angB]

  return (
    <TopicPage slug="sine-cosine-law">
      <Step kind="hook" title="Trig without a right angle">
        <p>
          SOH CAH TOA only works in right triangles. But surveyors, pilots and engineers meet slanted triangles all the time: two lighthouses and a ship,
          a roof truss, a soccer shot. The <strong>sine law</strong> and <strong>cosine law</strong> handle <em>any</em> triangle.
        </p>
      </Step>

      <Step kind="play" title="Test the laws on any triangle">
        <Stage
          visual={mode === 'any' ? <AnyTriangle V={V} setV={setV} /> : <Ambiguous angA={angA} b={b} a={sideA} />}
        >
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'any', label: 'Any triangle' },
              { value: 'ssa', label: 'Ambiguous case' },
            ]}
          />
          {mode === 'any' ? (
            <>
              <Hint>Drag the corners. Side <Eq>a</Eq> is always across from angle A, and so on.</Hint>
              <Readout>
                <Row label={<><Frac n={<A>a</A>} d="sin A" /></>} value={<><Frac n={num(a, 2)} d={`sin ${Math.round(A1)}°`} /> = {num(ratio(a, A1), 2)}</>} />
                <Row label={<><Frac n={<B>b</B>} d="sin B" /></>} value={<><Frac n={num(bb, 2)} d={`sin ${Math.round(B1)}°`} /> = {num(ratio(bb, B1), 2)}</>} />
                <Row label={<><Frac n={<C>c</C>} d="sin C" /></>} value={<><Frac n={num(c, 2)} d={`sin ${Math.round(C1)}°`} /> = {num(ratio(c, C1), 2)}</>} />
              </Readout>
              <Readout>
                <Row label={<><A>a</A>²</>} value={num(a * a, 2)} />
                <Row label={<><B>b</B>² + <C>c</C>² − 2<B>b</B><C>c</C> cos A</>} value={num(bb * bb + c * c - 2 * bb * c * Math.cos(toRad(A1)), 2)} />
              </Readout>
              <Callout>All three sine-law ratios always match, and the cosine law always balances. Try to break them!</Callout>
            </>
          ) : (
            <>
              <p className="text-sm">
                You know angle <Eq>A</Eq>, side <B>b = {b}</B>, and side <A>a</A> (across from A). Where can corner B go?
              </p>
              <Slider label="angle A" value={angA} min={20} max={150} step={10} onChange={setAngA} display={`${angA}° (${acute ? 'acute' : angA === 90 ? 'right' : 'obtuse'})`} color="var(--color-hi)" />
              <Slider label={<A>side a</A>} value={sideA} min={1} max={9} step={0.1} onChange={(v) => setSideA(acute && v < b && Math.abs(v - h) <= 0.05 ? h : v)} display={num(sideA, 2)} color="var(--color-side-a)" />
              <div className="grid grid-cols-2 gap-2">
                {cases.map((k) => (
                  <button
                    key={k.rule}
                    type="button"
                    aria-pressed={k.on}
                    onClick={() => setSideA(k.set)}
                    className={`min-h-11 rounded-lg border px-3 py-2 text-left ${k.on ? 'border-side-c bg-panel-2 text-ink' : 'border-line text-muted hover:text-ink'}`}
                  >
                    <span className="math block font-semibold">{k.rule}</span>
                    <span className="text-sm">{k.count}</span>
                  </button>
                ))}
              </div>
              {solved.length > 0 && (
                <Readout>
                  {solved.map((v, i) => (
                    <Row
                      key={i}
                      label={<span style={{ color: i ? B2COL : B1COL }}>{solved.length > 1 ? (i ? 'at B₂' : 'at B₁') : 'the triangle'}</span>}
                      value={<>B = {num(v, 1)}°, C = {num(180 - angA - v, 1)}°</>}
                    />
                  ))}
                </Readout>
              )}
              <Hint>
                Side <A>a</A> swings like a gate from C. B must land on the solid ground, to the right of A. Tap a case to see it, then try an obtuse
                angle A.
              </Hint>
            </>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Proofs: drop one altitude">
        <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="overflow-hidden rounded-xl border border-line bg-panel-2">
            <ProofDiagram />
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold">Sine law</h3>
            <Derivation
              lines={[
                { math: <>sin A = <Frac n="h" d={<B>b</B>} />, so h = <B>b</B> sin A</>, note: 'left right triangle' },
                { math: <>sin B = <Frac n="h" d={<A>a</A>} />, so h = <A>a</A> sin B</>, note: 'right right triangle' },
                { math: <><B>b</B> sin A = <A>a</A> sin B</>, note: 'both equal h' },
                { math: <><Frac n={<A>a</A>} d="sin A" /> = <Frac n={<B>b</B>} d="sin B" /></>, note: 'divide both sides by sin A sin B' },
              ]}
            />
          </div>
        </div>
        <h3 className="pt-3 font-semibold">Cosine law</h3>
        <Derivation
          lines={[
            { math: <>h² = <B>b</B>² − x²</>, note: 'Pythagoras, left triangle' },
            { math: <>h² = <A>a</A>² − (<C>c</C> − x)²</>, note: 'Pythagoras, right triangle' },
            { math: <><A>a</A>² − <C>c</C>² + 2<C>c</C>x − x² = <B>b</B>² − x²</>, note: 'set them equal and expand' },
            { math: <><A>a</A>² = <B>b</B>² + <C>c</C>² − 2<C>c</C>x</>, note: 'the x² cancels; rearrange' },
            { math: <><A>a</A>² = <B>b</B>² + <C>c</C>² − 2<B>b</B><C>c</C> cos A</>, note: 'x = b cos A (CAH in the left triangle)' },
          ]}
        />
        <Callout>
          If A = 90°, then cos A = 0 and the cosine law becomes <Eq>a² = b² + c²</Eq>. The cosine law is Pythagoras, upgraded for any angle.
        </Callout>
        <h3 className="pt-3 font-semibold">The ambiguous case: why none, one or two triangles?</h3>
        <p>
          You know angle A, side <B>b</B>, and side <A>a</A> across from A. The sine law gives sin B, but two different angles can share the same sine.
        </p>
        <AmbiguousProof />
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'You know two angles and one side. Which law do you use?', choices: ['Sine law', 'Cosine law', 'Pythagoras'], answer: 0, explain: 'With an angle–side pair across from each other, the sine law works directly.' },
            { q: 'You know all three sides. Which law finds an angle?', choices: ['Sine law', 'Cosine law'], answer: 1, explain: 'The sine law needs at least one angle; the cosine law connects three sides and one angle.' },
            { q: <>In △ABC, <Eq>a = 10</Eq>, <Eq>A = 30°</Eq>, <Eq>B = 45°</Eq>. Find b.</>, choices: ['7.1', '14.1', '20', '5'], answer: 1, explain: <><Frac n="b" d="sin 45°" /> = <Frac n={10} d="sin 30°" />, so b = 20 × 0.707 ≈ 14.1.</> },
            { q: 'Angle A = 30°, b = 10, a = 7. How many triangles are possible?', choices: ['0', '1', '2'], answer: 2, explain: 'h = 10 sin 30° = 5. Since 5 < 7 < 10, side a can swing to two positions.', hint: 'Compare a with h = b sin A and with b.' },
            { q: 'Angle A = 120°, b = 8, a = 6. How many triangles are possible?', choices: ['0', '1', '2'], answer: 0, explain: 'A is obtuse, so side a has to be longer than b to get past A. Since 6 < 8, it can’t.', hint: 'The side across from an obtuse angle is always the longest side.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}

