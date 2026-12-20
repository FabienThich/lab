import { useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, Handle, Hint, Readout, Row, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, round } from '../lib/math'

const U = 22 // pixels per unit
const O = { x: 200, y: 330 } // the right-angle corner

function SquaresOnSides({ a, b, setA, setB }: { a: number; b: number; setA: (v: number) => void; setB: (v: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragA = useSvgDrag(svgRef, (p) => setA(clamp((p.x - O.x) / U, 1, 7)))
  const dragB = useSvgDrag(svgRef, (p) => setB(clamp((O.y - p.y) / U, 1, 7)))

  const Bx = O.x + a * U // end of leg a (horizontal)
  const Ay = O.y - b * U // end of leg b (vertical)
  const n = { x: b * U, y: -a * U } // outward normal for the square on c
  const c = Math.hypot(a, b)

  const grid = (x0: number, y0: number, size: number, color: string) => {
    const lines = []
    for (let i = 1; i < size; i++) {
      lines.push(<line key={`v${i}`} x1={x0 + i * U} y1={y0} x2={x0 + i * U} y2={y0 + size * U} stroke={color} strokeOpacity={0.35} />)
      lines.push(<line key={`h${i}`} x1={x0} y1={y0 + i * U} x2={x0 + size * U} y2={y0 + i * U} stroke={color} strokeOpacity={0.35} />)
    }
    return lines
  }
  const isWhole = Number.isInteger(a) && Number.isInteger(b)

  return (
    <svg ref={svgRef} viewBox="0 0 560 500">
      {/* square on a (below) */}
      <rect x={O.x} y={O.y} width={a * U} height={a * U} fill="var(--color-side-a)" fillOpacity={0.3} stroke="var(--color-side-a)" strokeWidth={2} />
      {isWhole && grid(O.x, O.y, a, 'var(--color-side-a)')}
      <text x={O.x + (a * U) / 2} y={O.y + (a * U) / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--color-side-a)">
        {round(a * a)}
      </text>

      {/* square on b (left) */}
      <rect x={O.x - b * U} y={Ay} width={b * U} height={b * U} fill="var(--color-side-b)" fillOpacity={0.3} stroke="var(--color-side-b)" strokeWidth={2} />
      {isWhole && grid(O.x - b * U, Ay, b, 'var(--color-side-b)')}
      <text x={O.x - (b * U) / 2} y={Ay + (b * U) / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--color-side-b)">
        {round(b * b)}
      </text>

      {/* square on c (outward from hypotenuse) */}
      <polygon
        points={`${O.x},${Ay} ${Bx},${O.y} ${Bx + n.x},${O.y + n.y} ${O.x + n.x},${Ay + n.y}`}
        fill="var(--color-side-c)"
        fillOpacity={0.3}
        stroke="var(--color-side-c)"
        strokeWidth={2}
      />
      <text x={(O.x + Bx) / 2 + n.x / 2} y={(Ay + O.y) / 2 + n.y / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--color-side-c)">
        {round(c * c)}
      </text>

      {/* triangle */}
      <polygon points={`${O.x},${O.y} ${Bx},${O.y} ${O.x},${Ay}`} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={2.5} />
      <path d={`M${O.x + 12},${O.y} V${O.y - 12} H${O.x}`} fill="none" stroke="var(--color-ink)" strokeWidth={1.5} />
      <text x={(O.x + Bx) / 2} y={O.y - 8} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--color-side-a)">a</text>
      <text x={O.x + 10} y={(O.y + Ay) / 2 + 5} fontSize={16} fontWeight={700} fill="var(--color-side-b)">b</text>
      <text x={(O.x + Bx) / 2 + 8} y={(O.y + Ay) / 2 - 2} fontSize={16} fontWeight={700} fill="var(--color-side-c)">c</text>

      <Handle x={Bx} y={O.y} color="var(--color-side-a)" onPointerDown={dragA} />
      <Handle x={O.x} y={Ay} color="var(--color-side-b)" onPointerDown={dragB} />
    </svg>
  )
}

/* The rearrangement proof: four identical triangles inside an (a+b) square.
   t = 0 is picture 1 (the c² square left in the middle), t = 1 is picture 2 (the a² and b² squares left over). */
function ProofSquare({ a, b, t }: { a: number; b: number; t: 0 | 1 }) {
  const s = a + b
  const k = 300 / s // pixels per unit
  const M = 42 // margin for the side labels
  const px = (x: number, y: number) => ({ x: M + x * k, y: M + y * k })
  const P = (x: number, y: number) => `${M + x * k},${M + y * k}`

  // each triangle: [right-angle corner, end of leg a, end of leg b] in picture 1, and the shift into picture 2
  const tris = [
    { v: [[0, 0], [a, 0], [0, b]], d: [0, a] },
    { v: [[s, 0], [s, a], [a, 0]], d: [0, 0] },
    { v: [[s, s], [b, s], [s, a]], d: [-b, 0] },
    { v: [[0, s], [0, b], [b, s]], d: [a, -b] },
  ]

  /** Label for one side of the big square: a segment from u0 to u1 along the top or the left edge. */
  const sideLabel = (edge: 'top' | 'left', u0: number, u1: number, text: string, color: string, opacity: number, key: string) => {
    const mid = (u0 + u1) / 2
    const p0 = edge === 'top' ? px(u0, 0) : px(0, u0)
    const p1 = edge === 'top' ? px(u1, 0) : px(0, u1)
    const off = edge === 'top' ? { x: 0, y: -14 } : { x: -14, y: 0 }
    const pm = edge === 'top' ? px(mid, 0) : px(0, mid)
    return (
      <g key={key} opacity={opacity}>
        <line x1={p0.x + off.x} y1={p0.y + off.y} x2={p1.x + off.x} y2={p1.y + off.y} stroke={color} strokeWidth={2.5} />
        <line x1={p0.x + off.x * 0.6} y1={p0.y + off.y * 0.6} x2={p0.x + off.x * 1.4} y2={p0.y + off.y * 1.4} stroke={color} strokeWidth={2} />
        <line x1={p1.x + off.x * 0.6} y1={p1.y + off.y * 0.6} x2={p1.x + off.x * 1.4} y2={p1.y + off.y * 1.4} stroke={color} strokeWidth={2} />
        <text x={pm.x + off.x * 2} y={pm.y + off.y * 2 + 5} textAnchor="middle" fontSize={16} fontWeight={700} fill={color} className="math">
          {text}
        </text>
      </g>
    )
  }
  const A_ = 'var(--color-side-a)'
  const B_ = 'var(--color-side-b)'

  return (
        <svg viewBox="0 0 370 370">
          {/* picture 1: the c² square left over in the middle */}
          <polygon points={[P(a, 0), P(s, a), P(b, s), P(0, b)].join(' ')} fill="var(--color-side-c)" fillOpacity={0.55 * (1 - t)} />
          {/* picture 2: the a² and b² squares left over */}
          <rect x={M} y={M} width={a * k} height={a * k} fill={A_} fillOpacity={0.55 * t} />
          <rect x={M + a * k} y={M + a * k} width={b * k} height={b * k} fill={B_} fillOpacity={0.55 * t} />

          {tris.map((tri, i) => {
            const v = tri.v.map(([x, y]) => px(x + tri.d[0] * t, y + tri.d[1] * t))
            const cen = { x: (v[0].x + v[1].x + v[2].x) / 3, y: (v[0].y + v[1].y + v[2].y) / 3 }
            const label = (p: { x: number; y: number }, q: { x: number; y: number }, text: string, color: string) => {
              const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
              const len = Math.hypot(cen.x - m.x, cen.y - m.y) || 1
              const pull = Math.min(14, len * 0.6)
              return (
                <text x={m.x + ((cen.x - m.x) / len) * pull} y={m.y + ((cen.y - m.y) / len) * pull + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={color} className="math">
                  {text}
                </text>
              )
            }
            return (
              <g key={i}>
                <polygon points={v.map((p) => `${p.x},${p.y}`).join(' ')} fill="var(--color-line)" stroke="var(--color-ink)" strokeWidth={1.5} />
                {label(v[0], v[1], 'a', A_)}
                {label(v[0], v[2], 'b', B_)}
                {label(v[1], v[2], 'c', 'var(--color-side-c)')}
              </g>
            )
          })}
          <rect x={M} y={M} width={300} height={300} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />

          {/* side lengths of the big square: a + b on every side */}
          {sideLabel('top', 0, a, 'a', A_, 1, 't1')}
          {sideLabel('top', a, s, 'b', B_, 1, 't2')}
          {sideLabel('left', 0, b, 'b', B_, 1 - t, 'l1')}
          {sideLabel('left', b, s, 'a', A_, 1 - t, 'l2')}
          {sideLabel('left', 0, a, 'a', A_, t, 'l3')}
          {sideLabel('left', a, s, 'b', B_, t, 'l4')}

          <g fontSize={26} fontWeight={700} textAnchor="middle" className="math">
            <text x={M + 150} y={M + 160} fill="var(--color-side-c)" opacity={1 - t}>c²</text>
            <text x={M + (a * k) / 2} y={M + 8 + (a * k) / 2} fill={A_} opacity={t}>a²</text>
            <text x={M + a * k + (b * k) / 2} y={M + 8 + a * k + (b * k) / 2} fill={B_} opacity={t}>b²</text>
          </g>
        </svg>
  )
}

/* Two pictures side by side: the same big square and the same four triangles, arranged two ways. */
function Rearrange({ a, b }: { a: number; b: number }) {
  return (
    <div className="space-y-4">
      <p>
        Both pictures are the <strong>same big square</strong>, side <A>a</A> + <B>b</B>, holding the <strong>same four triangles</strong>.
        Only the triangles' positions are different.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <figure className="overflow-hidden rounded-xl border border-line bg-panel-2 p-2">
          <ProofSquare a={a} b={b} t={0} />
          <figcaption className="pb-2 text-center">
            <strong>Picture 1:</strong> the empty space is one square, <C>c²</C>
          </figcaption>
        </figure>
        <figure className="overflow-hidden rounded-xl border border-line bg-panel-2 p-2">
          <ProofSquare a={a} b={b} t={1} />
          <figcaption className="pb-2 text-center">
            <strong>Picture 2:</strong> the empty space is two squares, <A>a²</A> and <B>b²</B>
          </figcaption>
        </figure>
      </div>
      <p>
        Take the four triangles away from the big square, and what's left over has the same area in both pictures. So:
      </p>
      <Eq big>
        <A>a²</A> + <B>b²</B> = <C>c²</C>
      </Eq>
    </div>
  )
}

export function Pythagoras() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(4)
  const [whole, setWhole] = useState(true)
  const snap = (v: number) => (whole ? Math.round(v) : round(v, 1))
  const A2 = a * a
  const B2 = b * b

  return (
    <TopicPage slug="pythagoras">
      <Step kind="hook" title="How tall is a 50-inch TV?">
        <p>
          TVs are sold by their <strong>diagonal</strong>. A "50-inch" TV is 50 inches corner to corner. If it's 40 inches wide,
          how tall is it? You could measure it, but there's a 2,500-year-old shortcut that works for <em>every</em> right
          triangle.
        </p>
      </Step>

      <Step kind="play" title="Build a square on every side">
        <Stage visual={<SquaresOnSides a={a} b={b} setA={(v) => setA(snap(v))} setB={(v) => setB(snap(v))} />}>
          <Hint>Drag the blue and orange dots to change the triangle. The number inside each square is its area.</Hint>
          <Readout>
            <Row label={<A>a² (blue square)</A>} value={round(A2)} />
            <Row label={<B>b² (orange square)</B>} value={round(B2)} />
            <Row label={<A>a² + b²</A>} value={round(A2 + B2)} />
            <div className="my-1 border-t border-line" />
            <Row label={<C>c² (green square)</C>} value={round(A2 + B2)} />
            <Row label={<C>c</C>} value={round(Math.sqrt(A2 + B2), 2)} />
          </Readout>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} className="accent-accent" />
            Snap to whole numbers (count the unit squares)
          </label>
          <Callout>
            Notice: the <C>green</C> square's area <strong>always</strong> equals the <A>blue</A> plus the <B>orange</B>. Try to break it!
          </Callout>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why it always works">
        <Rearrange a={a} b={b} />
        <h3 className="pt-3 font-semibold">The same proof with algebra</h3>
        <p>
          Look at the first picture again. The big square's area can be counted two ways: as one big square, or as its pieces (the{' '}
          <C>c²</C> square plus four triangles, each with area <Eq><Frac n={1} d={2} />ab</Eq>).
        </p>
        <Derivation
          lines={[
            { math: <>(<A>a</A> + <B>b</B>)² = <C>c²</C> + 4 · <Frac n={1} d={2} /><A>a</A><B>b</B></>, note: 'big square = middle square + four triangles' },
            { math: <><A>a²</A> + 2<A>a</A><B>b</B> + <B>b²</B> = <C>c²</C> + 2<A>a</A><B>b</B></>, note: 'expand the left side (it is the algebra-tile square!)' },
            { math: <><A>a²</A> + <B>b²</B> = <C>c²</C></>, note: 'subtract 2ab from both sides' },
          ]}
        />
        <Callout tone="warn">
          It only works for <strong>right</strong> triangles. The four triangles fit together into squares only because of the 90° corner.
        </Callout>
        <p>
          Back to the TV: <Eq>40² + h² = 50²</Eq>, so <Eq>h² = 2500 − 1600 = 900</Eq> and <Eq>h = 30</Eq> inches.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'The legs of a right triangle are 6 and 8. How long is the hypotenuse?',
              choices: ['10', '14', '48', '100'],
              answer: 0,
              explain: '6² + 8² = 36 + 64 = 100, and √100 = 10.',
              hint: 'Square both legs, add, then take the square root.',
            },
            {
              q: 'A ladder 13 m long reaches 12 m up a wall. How far is its base from the wall?',
              choices: ['1 m', '5 m', '25 m', '17.7 m'],
              answer: 1,
              explain: '13² − 12² = 169 − 144 = 25, and √25 = 5.',
              hint: 'Here the ladder is the hypotenuse c. Subtract instead of add.',
            },
            {
              q: 'Can sides 5, 6 and 8 form a right triangle?',
              choices: ['Yes', 'No'],
              answer: 1,
              explain: '5² + 6² = 61, but 8² = 64. They are not equal.',
              hint: 'Check whether the two small squares add up to the big one.',
            },
            {
              q: 'Which side is always the longest in a right triangle?',
              choices: ['Side a', 'Side b', 'The hypotenuse c'],
              answer: 2,
              explain: 'c² is the sum of two positive areas, so it is bigger than each of them.',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
