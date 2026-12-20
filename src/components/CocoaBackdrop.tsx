/**
 * Decorations for the Cozy Cocoa theme: steaming mugs in the bottom corners, marshmallows drifting up, and cinnamon
 * stars in the side margins. Same rules as WinterBackdrop: behind the opaque cards, low contrast, and still under
 * reduced motion.
 */

const rand = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}
const MARSH = Array.from({ length: 22 }, (_, i) => ({
  left: rand(i + 7) * 100,
  w: 10 + rand(i + 60) * 8,
  dur: 26 + rand(i + 110) * 22,
  delay: -rand(i + 160) * 48,
  opacity: 0.18 + rand(i + 210) * 0.25,
}))
const STARS = Array.from({ length: 14 }, (_, i) => ({
  x: rand(i + 400) < 0.5 ? 2 + rand(i + 410) * 11 : 87 + rand(i + 420) * 11,
  y: 10 + rand(i + 430) * 55,
  r: rand(i + 440) * 360,
}))

function starPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.42 : r
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}

/** a mug of cocoa with marshmallows on top and three curls of steam */
function Mug({ x, s, body }: { x: number; s: number; body: string }) {
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      {[-16, 0, 16].map((dx, i) => (
        <path
          key={dx}
          className="cocoa-steam"
          style={{ animationDelay: `${i * 0.9}s` }}
          d={`M${dx} -78 q -7 -12 0 -24 q 7 -12 0 -24`}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
      <path d="M40 -52 a 18 18 0 0 1 0 36" fill="none" stroke={body} strokeWidth={9} opacity={0.75} />
      <rect x={-42} y={-70} width={84} height={70} rx={12} fill={body} opacity={0.75} />
      <ellipse cx={0} cy={-70} rx={42} ry={7} fill="#5a3526" opacity={0.85} />
      <rect x={-26} y={-80} width={18} height={14} rx={4} fill="var(--color-ink)" opacity={0.8} transform="rotate(-12 -17 -73)" />
      <rect x={-4} y={-82} width={18} height={14} rx={4} fill="var(--color-ink)" opacity={0.75} />
      <rect x={14} y={-79} width={16} height={13} rx={4} fill="var(--color-ink)" opacity={0.7} transform="rotate(14 22 -72)" />
      <path d="M-30 -36 q 30 12 60 0" fill="none" stroke="var(--color-accent)" strokeWidth={3} opacity={0.5} />
    </g>
  )
}

export function CocoaBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* cinnamon stars in the side margins (wide screens only, where the margins are empty) */}
      {STARS.map((s, i) => (
        <svg key={i} viewBox="-10 -10 20 20" className="absolute hidden h-5 w-5 opacity-35 xl:block" style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg` }}>
          <polygon points={starPoints(0, 0, 9)} fill="#b86b3c" />
          <circle r={2} fill="var(--color-accent)" />
        </svg>
      ))}

      {/* marshmallows drifting up */}
      {MARSH.map((m, i) => (
        <span
          key={i}
          className="cocoa-marsh absolute top-full rounded-[30%] bg-ink"
          style={{ left: `${m.left}%`, width: m.w, height: m.w * 0.85, opacity: m.opacity, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }}
        />
      ))}

      {/* mugs in the bottom corners */}
      <svg viewBox="-80 -140 200 140" className="absolute bottom-0 left-0 w-40 sm:w-60">
        <Mug x={0} s={1} body="#8a5a44" />
      </svg>
      <svg viewBox="-120 -140 200 140" className="absolute right-0 bottom-0 w-36 sm:w-52">
        <Mug x={0} s={0.85} body="#a0674e" />
      </svg>
    </div>
  )
}
