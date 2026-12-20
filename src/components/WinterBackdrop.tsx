import type { CSSProperties } from 'react'

/**
 * Decorations for the Christmas Pines theme: falling snow, hanging ornaments, stars and pine trees.
 * It sits behind every card (the cards are opaque), so it only shows in the margins and never under the
 * math. Low contrast on purpose; the snow holds still when the device asks for reduced motion.
 */

// fixed pseudo-random layout so it looks the same on every visit
const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}
const FLAKES = Array.from({ length: 42 }, (_, i) => ({
  left: rand(i + 1) * 100,
  size: 4 + rand(i + 50) * 8,
  dur: 9 + rand(i + 100) * 10,
  delay: -rand(i + 150) * 19,
  drift: (rand(i + 200) - 0.5) * 60,
  opacity: 0.25 + rand(i + 250) * 0.45,
}))
const STARS = Array.from({ length: 18 }, (_, i) => ({
  x: rand(i + 300) < 0.5 ? rand(i + 310) * 14 : 86 + rand(i + 320) * 14,
  y: 12 + rand(i + 330) * 60,
  s: 0.6 + rand(i + 340) * 0.8,
  delay: rand(i + 350) * 4,
}))

/** one hanging ornament: string from the top, cap, bauble with a shine */
function Ornament({ x, len, r, color }: { x: number; len: number; r: number; color: string }) {
  return (
    <g>
      <line x1={x} y1={0} x2={x} y2={len} stroke="var(--color-muted)" strokeWidth={1} opacity={0.5} />
      <rect x={x - r * 0.35} y={len - 2} width={r * 0.7} height={r * 0.45} rx={1} fill="var(--color-side-b)" opacity={0.8} />
      <circle cx={x} cy={len + r} r={r} fill={color} opacity={0.55} />
      <circle cx={x - r * 0.35} cy={len + r * 0.6} r={r * 0.25} fill="var(--color-ink)" opacity={0.35} />
    </g>
  )
}

function Tree({ x, h }: { x: number; h: number }) {
  const w = h * 0.62
  const tiers = [0, 0.28, 0.52]
  return (
    <g opacity={0.5}>
      <rect x={x - h * 0.05} y={-h * 0.12} width={h * 0.1} height={h * 0.14} fill="var(--color-line)" />
      {tiers.map((t, i) => {
        const base = -h * (0.1 + t)
        const half = (w / 2) * (1 - i * 0.22)
        return <polygon key={i} points={`${x - half},${base} ${x + half},${base} ${x},${base - h * 0.42}`} fill="var(--color-side-c)" opacity={0.55 + i * 0.12} />
      })}
      <polygon points={starPoints(x, -h * 1.0, h * 0.06)} fill="var(--color-side-b)" />
      {[0.2, 0.4, 0.6].map((t, i) => (
        <circle key={t} cx={x + (i % 2 ? 1 : -1) * w * 0.15} cy={-h * (0.18 + t * 0.9)} r={h * 0.025} fill={i === 1 ? 'var(--color-hi)' : 'var(--color-accent)'} />
      ))}
    </g>
  )
}

function starPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}

export function WinterBackdrop() {
  return (
    <div className="winter-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* twinkling stars in the side margins */}
      {STARS.map((s, i) => (
        <svg key={i} viewBox="-10 -10 20 20" className="winter-twinkle absolute hidden h-4 w-4 xl:block" style={{ left: `${s.x}%`, top: `${s.y}%`, scale: `${s.s}`, animationDelay: `${s.delay}s` }}>
          <polygon points={starPoints(0, 0, 9)} fill="var(--color-side-b)" />
        </svg>
      ))}

      {/* ornaments hanging from the top corners: wide screens only, where the side margins are empty */}
      <svg viewBox="0 0 220 200" className="absolute top-14 left-0 hidden w-40 xl:block 2xl:w-56">
        <Ornament x={24} len={60} r={13} color="var(--color-accent)" />
        <Ornament x={70} len={100} r={10} color="var(--color-side-b)" />
        <Ornament x={112} len={45} r={9} color="var(--color-side-a)" />
        <Ornament x={160} len={80} r={12} color="var(--color-hi)" />
      </svg>
      <svg viewBox="0 0 220 200" className="absolute top-14 right-0 hidden w-40 -scale-x-100 xl:block 2xl:w-56">
        <Ornament x={24} len={75} r={12} color="var(--color-side-c)" />
        <Ornament x={68} len={40} r={10} color="var(--color-accent)" />
        <Ornament x={115} len={95} r={11} color="var(--color-side-a)" />
        <Ornament x={165} len={55} r={9} color="var(--color-side-b)" />
      </svg>

      {/* pine trees and a snow bank along the bottom corners */}
      <svg viewBox="0 -240 300 240" className="absolute bottom-0 left-0 w-48 sm:w-72">
        <Tree x={70} h={200} />
        <Tree x={170} h={140} />
        <Tree x={240} h={95} />
        <ellipse cx={120} cy={0} rx={190} ry={22} fill="var(--color-ink)" opacity={0.12} />
      </svg>
      <svg viewBox="0 -240 300 240" className="absolute right-0 bottom-0 w-48 -scale-x-100 sm:w-72">
        <Tree x={80} h={180} />
        <Tree x={185} h={120} />
        <ellipse cx={120} cy={0} rx={190} ry={22} fill="var(--color-ink)" opacity={0.12} />
      </svg>

      {/* falling snow */}
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="winter-flake absolute -top-4 rounded-full bg-ink"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            '--drift': `${f.drift}px`,
          } as CSSProperties}
        />
      ))}
    </div>
  )
}
