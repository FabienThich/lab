import { gcd } from '../lib/math'

export type ValueLine = { fn: 'sin' | 'cos' | 'tan'; v: number }

/**
 * The sketch a student draws to solve a trig equation: the CAST rule, a terminal arm for every solution, and the
 * related angle α between each arm and the x-axis. Until the question is done it shows only the blank rule, with how to
 * turn α into an angle in each quadrant.
 */
export function CastSketch({ lines, sols, rad = false, x = 'θ', done }: { lines: ValueLine[]; sols: number[]; rad?: boolean; x?: string; done: boolean }) {
  const c = 150, rad1 = (d: number) => (d * Math.PI) / 180
  const P = (d: number, r: number) => ({ x: c + r * Math.cos(rad1(d)), y: c - r * Math.sin(rad1(d)) })
  // solutions that share an arm (0° and 360°) share a label
  const arms = new Map<number, number[]>()
  if (done) for (const s of sols) {
    const at = Math.round((((s % 360) + 360) % 360) * 1000) / 1000
    arms.set(at, [...(arms.get(at) ?? []), s])
  }
  const quadOf = (d: number) => (d % 90 === 0 ? 0 : Math.floor(d / 90) + 1)
  const lit = new Set([...arms.keys()].map(quadOf))
  const quads = [
    { q: 1, l: 'A', w: 'all positive', a: 'α', sx: 1, sy: -1 },
    { q: 2, l: 'S', w: 'sin positive', a: rad ? 'π − α' : '180° − α', sx: -1, sy: -1 },
    { q: 3, l: 'T', w: 'tan positive', a: rad ? 'π + α' : '180° + α', sx: -1, sy: 1 },
    { q: 4, l: 'C', w: 'cos positive', a: rad ? '2π − α' : '360° − α', sx: 1, sy: 1 },
  ]
  const impossible = done ? lines.filter((l) => l.fn !== 'tan' && Math.abs(l.v) > 1 + 1e-9) : []

  return (
    <svg viewBox={`0 0 300 ${300 + impossible.length * 16}`} role="img" aria-label="CAST rule diagram">
      <line x1={22} x2={278} y1={c} y2={c} stroke="var(--color-muted)" strokeWidth={1.4} />
      <line y1={22} y2={278} x1={c} x2={c} stroke="var(--color-muted)" strokeWidth={1.4} />
      {quads.map((p) => {
        const on = lit.has(p.q)
        return done ? (
          <text key={p.l} x={c + p.sx * 122} y={c + p.sy * 118 + 9} textAnchor="middle" fontSize={26} fontWeight={800} fill={on ? 'var(--color-side-c)' : 'var(--color-muted)'} opacity={on ? 1 : 0.5}>{p.l}</text>
        ) : (
          <g key={p.l} textAnchor="middle">
            <text x={c + p.sx * 66} y={c + p.sy * 62 - 10} fontSize={28} fontWeight={800} fill="var(--color-side-c)">{p.l}</text>
            <text x={c + p.sx * 66} y={c + p.sy * 62 + 10} fontSize={12} fill="var(--color-muted)">{p.w}</text>
            <text x={c + p.sx * 66} y={c + p.sy * 62 + 30} fontSize={14} fontWeight={700} fill="var(--color-hi)">{p.a}</text>
          </g>
        )
      })}
      {[...arms].map(([d, list]) => {
        const tip = P(d, 88), q = quadOf(d)
        const axis = q === 1 || q === 4 ? (q === 1 ? 0 : 360) : 180 // the side of the x-axis that α is measured from
        // two answers in one quadrant: the wider angle gets a bigger arc, with its label past the first arm
        const inner = [...arms.keys()].filter((o) => quadOf(o) === q).map((o) => Math.abs(o - axis)).filter((o) => o < Math.abs(d - axis)).sort((a, b) => b - a)
        const alpha = Math.abs(d - axis), r = (alpha < 35 ? 44 : 30) + (inner.length ? 28 : 0), from = P(axis, r), to = P(d, r)
        const mid = P(axis + (Math.sign(d - axis) * (alpha + (inner[0] ?? 0))) / 2, r + (alpha < 35 ? 17 : 15)), end = q ? P(d, (rad ? 111 : 104) + 12 * Math.abs(Math.cos(rad1(d))) ** 4) : P(d, d % 180 === 0 ? 112 : 104)
        return (
          <g key={d}>
            {q > 0 && (
              <>
                <path d={`M${from.x},${from.y} A${r},${r} 0 0 ${d > axis ? 0 : 1} ${to.x},${to.y}`} fill="none" stroke="var(--color-hi)" strokeWidth={1.6} />
                <Angle d={alpha} rad={rad} x={mid.x} y={mid.y} size={11} color="var(--color-hi)" />
              </>
            )}
            <line x1={c} y1={c} x2={tip.x} y2={tip.y} stroke="var(--color-side-c)" strokeWidth={2.6} strokeLinecap="round" />
            <circle cx={tip.x} cy={tip.y} r={3.6} fill="var(--color-side-c)" />
            {list.map((s, i) => (
              <Angle key={s} d={s} rad={rad} x={end.x + (q ? 0 : d % 180 === 0 ? (d ? -4 : 4) : 22)} y={end.y + (i - (list.length - 1) / 2) * (rad ? 28 : 17) - (q ? 0 : d % 180 === 0 ? (list.length > 1 ? 0 : 14) : 0)} size={14} bold color="var(--color-side-c)" />
            ))}
          </g>
        )
      })}
      <circle cx={c} cy={c} r={2.5} fill="var(--color-muted)" />
      {impossible.map((l, i) => (
        <text key={i} x={c} y={300 + i * 16} textAnchor="middle" fontSize={12} fill="var(--color-side-b)">
          {l.fn} {x} = {l.v < 0 ? '−' : ''}{Math.round(Math.abs(l.v) * 100) / 100}: no solution
        </text>
      ))}
    </svg>
  )
}

/** an angle centred on (x, y): degrees, or a stacked multiple of π (plain SVG, so it prints everywhere) */
function Angle({ d, rad, x, y, size, color, bold }: { d: number; rad: boolean; x: number; y: number; size: number; color: string; bold?: boolean }) {
  const base = { textAnchor: 'middle' as const, fontSize: size, fontWeight: bold ? 700 : 600, fill: color, stroke: 'var(--color-panel-2)', strokeWidth: 3.5, paintOrder: 'stroke' as const }
  const minus = d < 0 ? '−' : ''
  if (!rad) return <text x={x} y={y + size * 0.35} {...base}>{minus}{Math.round(Math.abs(d) * 10) / 10}°</text>
  const g = gcd(Math.round(Math.abs(d)), 180) || 1, n = Math.round(Math.abs(d)) / g, k = 180 / g, top = n === 0 ? '0' : n === 1 ? 'π' : `${n}π`
  if (k === 1 || n === 0) return <text x={x} y={y + size * 0.35} {...base}>{minus}{top}</text>
  const w = top.length * size * 0.34 + 1
  return (
    <g>
      <text x={x} y={y - size * 0.22} {...base}>{top}</text>
      <text x={x} y={y + size * 0.98} {...base}>{k}</text>
      <line x1={x - w} x2={x + w} y1={y} y2={y} stroke={color} strokeWidth={1.3} />
    </g>
  )
}
