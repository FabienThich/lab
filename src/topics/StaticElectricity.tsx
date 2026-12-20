import { useRef, useState, type PointerEvent } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { Button, Callout, Derivation, Hint, Readout, Row, Segmented, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, dist, type Pt } from '../lib/math'

/* Physics colours: protons / positive = red (bad), electrons / negative = sky (side-a). */
const POS = 'var(--color-bad)'
const NEG = 'var(--color-side-a)'

function Charge({ x, y, sign, faded = false, r = 9 }: { x: number; y: number; sign: 1 | -1; faded?: boolean; r?: number }) {
  return (
    <g opacity={faded ? 0.18 : 1}>
      <circle cx={x} cy={y} r={r} fill={sign > 0 ? POS : NEG} />
      <text x={x} y={y + r * 0.45} textAnchor="middle" fontSize={r * 1.5} fontWeight={800} fill="var(--color-page)">
        {sign > 0 ? '+' : '−'}
      </text>
    </g>
  )
}

/* ---------- Mode 1: rub a balloon on a sweater ---------- */
const SWEATER = { x: 40, y: 70, w: 190, h: 240 }
const SW_PAIRS: Pt[] = Array.from({ length: 12 }, (_, i) => ({ x: SWEATER.x + 40 + (i % 3) * 55, y: SWEATER.y + 35 + Math.floor(i / 3) * 58 }))
const BR = 62 // balloon radius
const BAL_PAIRS: Pt[] = [
  { x: -26, y: -26 }, { x: 22, y: -30 }, { x: -30, y: 14 }, { x: 26, y: 14 }, { x: 0, y: -4 }, { x: -2, y: 36 },
]
const EXTRA: Pt[] = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * 2 * Math.PI
  return { x: Math.cos(a) * (BR - 13), y: Math.sin(a) * (BR - 13) * 1.12 }
})
const MAX_MOVE = 8

function RubScene({ moved, setMoved }: { moved: number; setMoved: (f: (m: number) => number) => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const [bal, setBal] = useState<Pt>({ x: 420, y: 190 })
  const last = useRef<Pt | null>(null)
  const rubbed = useRef(0)
  const onDown = useSvgDrag(svg, (p) => {
    const next = { x: clamp(p.x, BR, 560 - BR), y: clamp(p.y, BR + 10, 370 - BR) }
    const over = next.x - BR < SWEATER.x + SWEATER.w && next.y > SWEATER.y && next.y < SWEATER.y + SWEATER.h
    if (over && last.current) {
      rubbed.current += dist(next, last.current)
      if (rubbed.current > 140) {
        rubbed.current = 0
        setMoved((m) => Math.min(MAX_MOVE, m + 1))
      }
    }
    last.current = next
    setBal(next)
  })

  return (
    <svg ref={svg} viewBox="0 0 560 380" className="touch-none select-none">
      <rect {...{ x: SWEATER.x, y: SWEATER.y, width: SWEATER.w, height: SWEATER.h }} rx={18} fill="var(--color-panel)" stroke="var(--color-line)" strokeWidth={3} />
      <text x={SWEATER.x + SWEATER.w / 2} y={SWEATER.y - 12} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-muted)">wool sweater</text>
      {SW_PAIRS.map((p, i) => (
        <g key={i}>
          <Charge x={p.x - 11} y={p.y} sign={1} />
          <Charge x={p.x + 11} y={p.y} sign={-1} faded={i < moved} />
        </g>
      ))}
      <g onPointerDown={(e) => { last.current = null; onDown(e) }} className="cursor-grab active:cursor-grabbing">
        <path d={`M${bal.x},${bal.y + BR * 1.12} l-8,14 h16 z`} fill="var(--color-hi)" />
        <ellipse cx={bal.x} cy={bal.y} rx={BR} ry={BR * 1.12} fill="var(--color-hi)" fillOpacity={0.35} stroke="var(--color-hi)" strokeWidth={3} />
        {BAL_PAIRS.map((p, i) => (
          <g key={i}>
            <Charge x={bal.x + p.x - 8} y={bal.y + p.y} sign={1} r={7} />
            <Charge x={bal.x + p.x + 8} y={bal.y + p.y} sign={-1} r={7} />
          </g>
        ))}
        {EXTRA.slice(0, moved).map((p, i) => (
          <Charge key={i} x={bal.x + p.x} y={bal.y + p.y} sign={-1} r={7} />
        ))}
      </g>
      <text x={bal.x} y={bal.y + BR * 1.12 + 34} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-hi)">balloon (drag me)</text>
    </svg>
  )
}

/* ---------- Mode 2: push and pull ---------- */
type Q = 'pos' | 'neg' | 'neutral'
const SIGN: Record<Q, number> = { pos: 1, neg: -1, neutral: 0 }
const R = 34

function Sphere({ c, q, onPointerDown }: { c: Pt; q: Q; onPointerDown?: (e: PointerEvent<SVGGElement>) => void }) {
  return (
    <g onPointerDown={onPointerDown} className={onPointerDown ? 'cursor-grab active:cursor-grabbing' : ''}>
      <circle cx={c.x} cy={c.y} r={R} fill="var(--color-panel)" stroke={q === 'pos' ? POS : q === 'neg' ? NEG : 'var(--color-muted)'} strokeWidth={3} />
      {q === 'neutral' ? null : [0, 1, 2, 3].map((k) => (
        <Charge key={k} x={c.x + (k % 2 ? 11 : -11)} y={c.y + (k < 2 ? -11 : 11)} sign={SIGN[q] as 1 | -1} r={8} />
      ))}
    </g>
  )
}

/** In a neutral sphere, charges shift: the side facing a charged object gets the opposite sign. */
function Induced({ c, other, otherQ }: { c: Pt; other: Pt; otherQ: Q }) {
  if (otherQ === 'neutral')
    return <text x={c.x} y={c.y + 5} textAnchor="middle" fontSize={12} fill="var(--color-muted)">neutral</text>
  const d = dist(other, c) || 1
  const ux = (other.x - c.x) / d
  const uy = (other.y - c.y) / d
  const near = -SIGN[otherQ] as 1 | -1
  const px = -uy, py = ux
  return (
    <g>
      {[-1, 1].map((s) => (
        <Charge key={`n${s}`} x={c.x + ux * 20 + px * 10 * s} y={c.y + uy * 20 + py * 10 * s} sign={near} r={7} />
      ))}
      {[-1, 1].map((s) => (
        <Charge key={`f${s}`} x={c.x - ux * 20 + px * 10 * s} y={c.y - uy * 20 + py * 10 * s} sign={-near as 1 | -1} r={7} />
      ))}
    </g>
  )
}

function Arrow({ from, dir, len, color }: { from: Pt; dir: Pt; len: number; color: string }) {
  if (len < 4) return null
  const end = { x: from.x + dir.x * len, y: from.y + dir.y * len }
  const ah = Math.min(12, len * 0.5)
  const left = { x: end.x - dir.x * ah - dir.y * ah * 0.6, y: end.y - dir.y * ah + dir.x * ah * 0.6 }
  const right = { x: end.x - dir.x * ah + dir.y * ah * 0.6, y: end.y - dir.y * ah - dir.x * ah * 0.6 }
  return (
    <g>
      <line x1={from.x} y1={from.y} x2={end.x} y2={end.y} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <polygon points={`${end.x},${end.y} ${left.x},${left.y} ${right.x},${right.y}`} fill={color} />
    </g>
  )
}

/** Relative force (1 at 200 px apart). Like charges: +, unlike: −, induction: weaker attraction. */
function forceBetween(qa: Q, qb: Q, d: number) {
  const base = (200 / d) ** 2
  if (qa === 'neutral' && qb === 'neutral') return 0
  if (qa === 'neutral' || qb === 'neutral') return -0.35 * base
  return SIGN[qa] * SIGN[qb] * base
}

function PushPull({ qa, qb, b, setB }: { qa: Q; qb: Q; b: Pt; setB: (p: Pt) => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const a = { x: 170, y: 190 }
  const onDown = useSvgDrag(svg, (p) => {
    const next = { x: clamp(p.x, R + 4, 556 - R), y: clamp(p.y, R + 4, 376 - R) }
    if (dist(next, a) < 2 * R + 6) return
    setB(next)
  })
  const d = dist(a, b)
  const f = forceBetween(qa, qb, d)
  const u = { x: (b.x - a.x) / d, y: (b.y - a.y) / d } // from A towards B
  const len = clamp(Math.abs(f) * 90, 0, 160)
  const color = f > 0 ? 'var(--color-hi)' : 'var(--color-side-c)'
  const onB = f > 0 ? u : { x: -u.x, y: -u.y }
  const onA = { x: -onB.x, y: -onB.y }

  return (
    <svg ref={svg} viewBox="0 0 560 380" className="touch-none select-none">
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--color-line)" strokeDasharray="5 5" />
      <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 10} textAnchor="middle" fontSize={13} fill="var(--color-muted)">distance {Math.round(d / 20)}</text>
      <Sphere c={a} q={qa} />
      {qa === 'neutral' && <Induced c={a} other={b} otherQ={qb} />}
      <Sphere c={b} q={qb} onPointerDown={onDown} />
      {qb === 'neutral' && <Induced c={b} other={a} otherQ={qa} />}
      <Arrow from={{ x: a.x + onA.x * (R + 4), y: a.y + onA.y * (R + 4) }} dir={onA} len={len} color={color} />
      <Arrow from={{ x: b.x + onB.x * (R + 4), y: b.y + onB.y * (R + 4) }} dir={onB} len={len} color={color} />
      <text x={a.x} y={a.y + R + 22} textAnchor="middle" fontSize={13} fill="var(--color-muted)">A</text>
      <text x={b.x} y={b.y + R + 22} textAnchor="middle" fontSize={13} fill="var(--color-muted)">B (drag me)</text>
    </svg>
  )
}

const Q_OPTIONS = [
  { value: 'pos' as Q, label: '+' },
  { value: 'neg' as Q, label: '−' },
  { value: 'neutral' as Q, label: 'neutral' },
]

export function StaticElectricity() {
  const [mode, setMode] = useState<'rub' | 'force'>('rub')
  const [moved, setMoved] = useState(0)
  const [qa, setQa] = useState<Q>('pos')
  const [qb, setQb] = useState<Q>('neg')
  const [b, setB] = useState<Pt>({ x: 400, y: 190 })
  const f = forceBetween(qa, qb, dist({ x: 170, y: 190 }, b))

  return (
    <TopicPage slug="static-electricity">
      <Step kind="hook" title="Why does a balloon stick to the wall?">
        <p>
          Rub a balloon on your hair and it sticks to the wall, and your hair stands up to follow it. Nothing was added to the balloon. Something tiny
          moved: <strong>electrons</strong>. Everything is made of positive protons and negative electrons, and only the electrons can move.
        </p>
      </Step>

      <Step kind="play" title="Move some electrons">
        <Stage
          visual={mode === 'rub' ? <RubScene moved={moved} setMoved={setMoved} /> : <PushPull qa={qa} qb={qb} b={b} setB={setB} />}
        >
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'rub', label: '1. Rub' },
              { value: 'force', label: '2. Push & pull' },
            ]}
          />
          {mode === 'rub' ? (
            <>
              <Readout>
                <Row label="balloon" value={`6 + and ${6 + moved} − → net ${moved ? `−${moved}` : '0'}`} />
                <Row label="sweater" value={`12 + and ${12 - moved} − → net ${moved ? `+${moved}` : '0'}`} />
                <Row label="total" value="0 (always)" />
              </Readout>
              <Button variant="secondary" onClick={() => setMoved(0)}>↺ Reset</Button>
              <Hint>Drag the balloon back and forth across the sweater. Each rub pulls an electron off the wool and onto the balloon.</Hint>
            </>
          ) : (
            <>
              <div className="text-sm font-semibold text-muted">charge on A</div>
              <Segmented value={qa} onChange={setQa} options={Q_OPTIONS} />
              <div className="text-sm font-semibold text-muted">charge on B</div>
              <Segmented value={qb} onChange={setQb} options={Q_OPTIONS} />
              <Readout>
                <Row label="they…" value={f > 0 ? 'repel' : f < 0 ? 'attract' : 'ignore each other'} />
                <Row label="force (relative)" value={Math.abs(f).toFixed(2)} />
              </Readout>
              <Hint>Drag B closer and farther. Try making one sphere neutral: watch its charges shift and the pull appear anyway.</Hint>
            </>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="The rules of charge">
        <Derivation
          lines={[
            { math: <>net charge = (number of protons) − (number of electrons)</>, note: 'each proton counts +1, each electron −1' },
            { math: <>balloon: 6 − (6 + {moved || 'k'}) = −{moved || 'k'}</>, note: 'it gained electrons, so it is negative' },
            { math: <>sweater: 12 − (12 − {moved || 'k'}) = +{moved || 'k'}</>, note: 'it lost the same electrons, so it is positive' },
            { math: <>total: (−{moved || 'k'}) + (+{moved || 'k'}) = 0</>, note: 'charge is never made or destroyed, only moved: conservation of charge' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Callout>Like charges <strong>repel</strong>: + and +, or − and −.</Callout>
          <Callout>Opposite charges <strong>attract</strong>: + and −.</Callout>
          <Callout>A charged object <strong>attracts a neutral one</strong>: it pulls the neutral object's electrons to one side (induction).</Callout>
        </div>
        <p>
          The closer they are, the stronger the push or pull. In Push &amp; pull, halve the distance and the force becomes <strong>4 times</strong> as
          strong. You'll meet the exact rule (Coulomb's law) in Grade 12.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A balloon rubbed on hair becomes negative. What happened?', choices: ['It gained protons', 'It gained electrons', 'It lost electrons', 'It lost protons'], answer: 1, explain: 'Only electrons move. Extra electrons make the balloon negative.', hint: 'Protons are stuck in the nucleus.' },
            { q: 'After rubbing, the hair is…', choices: ['positive', 'negative', 'neutral'], answer: 0, explain: 'The hair lost the electrons the balloon gained, so it is positive. That’s why it reaches for the balloon.' },
            { q: 'Why does the negative balloon stick to a neutral wall?', choices: ['The wall is secretly positive', 'It pushes the wall’s electrons away, leaving the near side positive', 'Gravity'], answer: 1, explain: 'Induction: the near surface of the wall becomes slightly positive and attracts the balloon.' },
            { q: 'An object has 20 protons and 23 electrons. Its net charge is…', choices: ['+3', '−3', '43', '0'], answer: 1, explain: '20 − 23 = −3.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
