import { useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Handle, Hint, Readout, Row, Stage, Step } from '../components/ui'
import { angleDelta, interiorWedge, sectorPath } from '../lib/geom'
import { useSvgDrag, useTween } from '../lib/hooks'
import { clamp, lerp, type Pt } from '../lib/math'

const COLORS = ['var(--color-side-a)', 'var(--color-side-b)', 'var(--color-side-c)']
const R = 40
const LINE = { x: 280, y: 440 } // where the torn corners get lined up

function TearCorners({ torn }: { torn: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [V, setV] = useState<Pt[]>([
    { x: 90, y: 320 },
    { x: 470, y: 330 },
    { x: 230, y: 70 },
  ])
  const t = useTween(torn ? 1 : 0, 1500)

  const active = useRef(0)
  const drag = useSvgDrag(svgRef, (p) => {
    const next = [...V]
    next[active.current] = { x: clamp(p.x, 30, 530), y: clamp(p.y, 30, 360) }
    setV(next)
  })

  const wedges = V.map((v, i) => interiorWedge(v, V[(i + 1) % 3], V[(i + 2) % 3]))
  // targets: side by side on a straight line, starting at 0°
  const targets = wedges.map((_, i) => wedges.slice(0, i).reduce((sum, w) => sum + w.sweep, 0))

  return (
    <>
      <svg ref={svgRef} viewBox="0 0 560 480">
        <polygon points={V.map((p) => `${p.x},${p.y}`).join(' ')} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={2.5} />

        {/* faint ghost of each corner left behind */}
        {wedges.map((w, i) => (
          <path key={`g${i}`} d={sectorPath(V[i].x, V[i].y, R, w.start, w.sweep)} fill={COLORS[i]} opacity={0.25} />
        ))}

        {/* the straight line the corners land on */}
        <line x1={LINE.x - 120} y1={LINE.y} x2={LINE.x + 120} y2={LINE.y} stroke="var(--color-muted)" strokeWidth={2} strokeDasharray="6 5" opacity={t} />
        <text x={LINE.x} y={LINE.y + 26} textAnchor="middle" fontSize={14} fill="var(--color-muted)" opacity={t}>
          a straight line = 180°
        </text>

        {/* the moving corners */}
        {wedges.map((w, i) => {
          const cx = lerp(V[i].x, LINE.x, t)
          const cy = lerp(V[i].y, LINE.y, t)
          const start = w.start + angleDelta(w.start, targets[i]) * t
          return <path key={i} d={sectorPath(cx, cy, R, start, w.sweep)} fill={COLORS[i]} stroke="var(--color-page)" strokeWidth={1.5} />
        })}

        {V.map((v, i) => (
          <Handle
            key={i}
            x={v.x}
            y={v.y}
            color={COLORS[i]}
            onPointerDown={(e) => {
              active.current = i
              drag(e)
            }}
          />
        ))}
      </svg>
      <AngleReadout wedges={wedges} />
    </>
  )
}

function AngleReadout({ wedges }: { wedges: { sweep: number }[] }) {
  // round two, and let the third make up 180 so the display always adds up
  const a = Math.round(wedges[0].sweep)
  const b = Math.round(wedges[1].sweep)
  const c = 180 - a - b
  return (
    <div className="border-t border-line px-4 py-3 text-center tabular-nums">
      <A>{a}°</A> + <B>{b}°</B> + <C>{c}°</C> = <strong>180°</strong>
    </div>
  )
}

function ParallelProof() {
  const P0 = { x: 60, y: 250 }
  const P1 = { x: 420, y: 250 }
  const P2 = { x: 250, y: 80 }
  const w0 = interiorWedge(P0, P1, P2)
  const w1 = interiorWedge(P1, P2, P0)
  const w2 = interiorWedge(P2, P0, P1)
  return (
    <svg viewBox="0 0 480 290">
      <line x1={20} y1={80} x2={460} y2={80} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="7 5" />
      <polygon points={`${P0.x},${P0.y} ${P1.x},${P1.y} ${P2.x},${P2.y}`} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={2.5} />
      <line x1={20} y1={250} x2={460} y2={250} stroke="var(--color-ink)" strokeWidth={2.5} />
      <path d={sectorPath(P0.x, P0.y, 38, w0.start, w0.sweep)} fill="var(--color-side-a)" />
      <path d={sectorPath(P1.x, P1.y, 38, w1.start, w1.sweep)} fill="var(--color-side-b)" />
      <path d={sectorPath(P2.x, P2.y, 38, w2.start, w2.sweep)} fill="var(--color-side-c)" />
      {/* copies of the base angles at the top, as alternate (Z) angles */}
      <path d={sectorPath(P2.x, P2.y, 38, 180, w0.sweep)} fill="var(--color-side-a)" />
      <path d={sectorPath(P2.x, P2.y, 38, 360 - w1.sweep, w1.sweep)} fill="var(--color-side-b)" />
      <text x={455} y={70} textAnchor="end" fontSize={13} fill="var(--color-hi)">line parallel to the base</text>
    </svg>
  )
}

export function AngleSum() {
  const [torn, setTorn] = useState(false)

  return (
    <TopicPage slug="angle-sum">
      <Step kind="hook" title="A tall skinny triangle vs. a wide flat one">
        <p>
          Draw any triangle you like: tall and pointy, or wide and flat. Add up its three angles. Your answer is{' '}
          <strong>always 180°</strong>. Why would every possible triangle agree on that one number?
        </p>
      </Step>

      <Step kind="play" title="Tear off the corners">
        <Stage
          visual={<TearCorners torn={torn} />}
        >
          <Hint>Drag the corners to make any triangle you want. Then tear off its three corners.</Hint>
          <Button onClick={() => setTorn(!torn)}>{torn ? '↺ Put them back' : '✂ Tear off the corners'}</Button>
          <Readout>
            <Row label="A straight line" value="180°" />
            <Row label="A full turn" value="360°" />
          </Readout>
          <Callout>
            However you shape the triangle, the three corners always fit together into a <strong>straight line</strong>.
            No gaps, no overlap.
          </Callout>
        </Stage>
      </Step>

      <Step kind="reveal" title="The proof: one parallel line">
        <div className="grid items-center gap-5 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-line bg-panel-2">
            <ParallelProof />
          </div>
          <Derivation
            lines={[
              { math: <>Draw a line through the top, parallel to the base</>, note: 'the dashed pink line' },
              { math: <>The <A>blue</A> angles are equal</>, note: 'alternate angles (a "Z" shape)' },
              { math: <>The <B>orange</B> angles are equal</>, note: 'alternate angles again' },
              { math: <>The three angles at the top make a straight line</>, note: 'a straight angle is 180°' },
              { math: <><A>a</A> + <B>b</B> + <C>c</C> = 180°</>, note: 'for every triangle' },
            ]}
          />
        </div>
        <p>
          A quadrilateral splits into 2 triangles, so its angles add to <Eq>2 × 180° = 360°</Eq>. A pentagon splits into 3: <Eq>540°</Eq>.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'A triangle has angles of 50° and 70°. What is the third angle?',
              choices: ['50°', '60°', '70°', '120°'],
              answer: 1,
              explain: '180 − 50 − 70 = 60.',
            },
            {
              q: 'Can a triangle have two right angles?',
              choices: ['Yes', 'No'],
              answer: 1,
              explain: '90 + 90 = 180 already, leaving 0° for the third corner.',
              hint: 'Add up the two right angles first.',
            },
            {
              q: 'In an equilateral triangle, all three angles are equal. Each one is…',
              choices: ['45°', '60°', '90°', '180°'],
              answer: 1,
              explain: <><Frac n="180°" d={3} /> = 60°.</>,
            },
            {
              q: 'What do the angles of a hexagon (6 sides) add up to?',
              choices: ['360°', '540°', '720°', '1080°'],
              answer: 2,
              explain: 'A hexagon splits into 4 triangles: 4 × 180 = 720.',
              hint: 'How many triangles can you split it into from one corner?',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
