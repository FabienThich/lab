import { useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Handle, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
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
function Ambiguous({ angA, b, a }: { angA: number; b: number; a: number }) {
  const O = { x: 60, y: 330 }
  const Cp = { x: O.x + b * U * Math.cos(toRad(angA)), y: O.y - b * U * Math.sin(toRad(angA)) }
  const h = b * Math.sin(toRad(angA))
  const disc = a * a - h * h
  const xs: number[] = []
  if (disc >= -1e-9) {
    const base = b * Math.cos(toRad(angA))
    const root = Math.sqrt(Math.max(disc, 0))
    for (const x of root < 1e-6 ? [base] : [base - root, base + root]) if (x > 1e-6) xs.push(x)
  }
  const colors = ['var(--color-side-c)', 'var(--color-side-b)']
  return (
    <svg viewBox="0 0 560 380">
      <line x1={O.x - 20} y1={O.y} x2={550} y2={O.y} stroke="var(--color-muted)" strokeWidth={2} />
      <circle cx={Cp.x} cy={Cp.y} r={a * U} fill="none" stroke="var(--color-side-a)" strokeDasharray="6 5" strokeWidth={1.5} />
      <line x1={Cp.x} y1={Cp.y} x2={Cp.x} y2={O.y} stroke="var(--color-hi)" strokeDasharray="4 4" />
      <text x={Cp.x + 6} y={(Cp.y + O.y) / 2} fontSize={13} fill="var(--color-hi)">h = {num(h, 2)}</text>
      {xs.map((x, i) => (
        <g key={i}>
          <polygon points={`${O.x},${O.y} ${O.x + x * U},${O.y} ${Cp.x},${Cp.y}`} fill={colors[i]} fillOpacity={0.15} stroke={colors[i]} strokeWidth={2} />
          <line x1={Cp.x} y1={Cp.y} x2={O.x + x * U} y2={O.y} stroke="var(--color-side-a)" strokeWidth={4} />
          <circle cx={O.x + x * U} cy={O.y} r={6} fill={colors[i]} />
          <text x={O.x + x * U} y={O.y + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill={colors[i]}>B{xs.length > 1 ? (i ? '₂' : '₁') : ''}</text>
        </g>
      ))}
      <line x1={O.x} y1={O.y} x2={Cp.x} y2={Cp.y} stroke="var(--color-side-b)" strokeWidth={4} />
      <path d={sectorPath(O.x, O.y, 34, 0, angA)} fill="var(--color-hi)" opacity={0.5} />
      <text x={O.x - 8} y={O.y + 20} fontSize={15} fontWeight={800} fill="var(--color-ink)">A</text>
      <text x={Cp.x - 6} y={Cp.y - 12} fontSize={15} fontWeight={800} fill="var(--color-ink)">C</text>
      <text x={(O.x + Cp.x) / 2 - 16} y={(O.y + Cp.y) / 2} fontSize={15} fontWeight={700} fill="var(--color-side-b)" className="math">b</text>
    </svg>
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
  const [angA, setAngA] = useState(35)
  const [sideA, setSideA] = useState(4.5)
  const b = 7
  const h = b * Math.sin(toRad(angA))

  const [Av, Bv, Cv] = V
  const a = dist(Bv, Cv) / U
  const bb = dist(Cv, Av) / U
  const c = dist(Av, Bv) / U
  const angAll = V.map((v, i) => interiorWedge(v, V[(i + 1) % 3], V[(i + 2) % 3]).sweep)
  const [A1, B1, C1] = angAll
  const ratio = (s: number, ang: number) => s / Math.sin(toRad(ang))

  let ssaCase: string
  if (sideA < h - 0.02) ssaCase = 'a < h: the side is too short to reach. No triangle.'
  else if (Math.abs(sideA - h) <= 0.02) ssaCase = 'a = h: it just touches. One right triangle.'
  else if (sideA < b) ssaCase = 'h < a < b: the side can swing to two spots. Two triangles!'
  else ssaCase = 'a ≥ b: only one spot is on the correct side of A. One triangle.'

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
              <Slider label="angle A" value={angA} min={15} max={80} onChange={setAngA} display={`${angA}°`} color="var(--color-hi)" />
              <Slider label={<A>side a</A>} value={sideA} min={1} max={10} step={0.1} onChange={setSideA} display={num(sideA)} color="var(--color-side-a)" />
              <Callout tone="warn">{ssaCase}</Callout>
              <Hint>
                Side <A>a</A> swings like a gate from C (the dashed circle). B must land on the ground line. Compare a with the height{' '}
                <H>h = b sin A</H>.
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
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'You know two angles and one side. Which law do you use?', choices: ['Sine law', 'Cosine law', 'Pythagoras'], answer: 0, explain: 'With an angle–side pair across from each other, the sine law works directly.' },
            { q: 'You know all three sides. Which law finds an angle?', choices: ['Sine law', 'Cosine law'], answer: 1, explain: 'The sine law needs at least one angle; the cosine law connects three sides and one angle.' },
            { q: <>In △ABC, <Eq>a = 10</Eq>, <Eq>A = 30°</Eq>, <Eq>B = 45°</Eq>. Find b.</>, choices: ['7.1', '14.1', '20', '5'], answer: 1, explain: <><Frac n="b" d="sin 45°" /> = <Frac n={10} d="sin 30°" />, so b = 20 × 0.707 ≈ 14.1.</> },
            { q: 'Angle A = 30°, b = 10, a = 7. How many triangles are possible?', choices: ['0', '1', '2'], answer: 2, explain: 'h = 10 sin 30° = 5. Since 5 < 7 < 10, side a can swing to two positions.', hint: 'Compare a with h = b sin A and with b.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}

