import { useEffect, useState } from 'react'

export type ValueLine = { fn: 'sin' | 'cos' | 'tan'; v: number }

/**
 * The unit circle for a trig equation: a line for each value (sin = v is a horizontal line, cos = v a vertical
 * line, tan = v a line through the centre). Once the question is done, a ray sweeps once around the circle and
 * drops a dot on every solution as it passes.
 */
export function SolutionCircle({ lines, sols, rad, play }: { lines: ValueLine[]; sols: number[]; rad: boolean; play: boolean }) {
  const [a, setA] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!play) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 2600)
      setA(360 * (1 - (1 - p) ** 2))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [play, run])

  const cx = 140, cy = 140, R = 100
  const shown = play ? a : 0
  const P = (deg: number, r = R) => ({ x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy - r * Math.sin((deg * Math.PI) / 180) })
  const tip = P(shown)
  const arc = shown > 0.5 ? `M${cx + 26},${cy} A26,26 0 ${shown > 180 ? 1 : 0} 0 ${P(shown, 26).x},${P(shown, 26).y}` : ''
  const label = (v: number) => { const a = Math.abs(v); const t = Number.isInteger(a) ? `${a}` : a.toFixed(3).replace(/0+$/, ''); return v < 0 ? `−${t}` : t }

  return (
    <div>
      <svg viewBox="0 0 280 296">
        {/* graph paper: square boxes of 0.25, numbered on the axes */}
        {Array.from({ length: 11 }, (_, i) => {
          const o = (i - 5) * (R / 4)
          return (
            <g key={i}>
              <line x1={cx + o} x2={cx + o} y1={cy - 125} y2={cy + 125} stroke="var(--color-line)" strokeWidth={0.5} />
              <line x1={cx - 125} x2={cx + 125} y1={cy + o} y2={cy + o} stroke="var(--color-line)" strokeWidth={0.5} />
            </g>
          )
        })}
        <line x1={cx - 125} y1={cy} x2={cx + 125} y2={cy} stroke="var(--color-muted)" strokeWidth={1} />
        <line x1={cx} y1={cy - 125} x2={cx} y2={cy + 125} stroke="var(--color-muted)" strokeWidth={1} />
        {[-1, -0.5, 0.5, 1].map((v) => (
          <g key={v} fill="var(--color-muted)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3} fontSize={8.5}>
            <text x={cx + v * R} y={cy + 13} textAnchor="middle">{v < 0 ? `−${-v}` : v}</text>
            <text x={cx - 4} y={cy - v * R + 3.5} textAnchor="end">{v < 0 ? `−${-v}` : v}</text>
          </g>
        ))}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--color-muted)" strokeWidth={1.5} />
        {play && lines.map((l, i) => {
          if (l.fn === 'tan') {
            const t = Math.atan(l.v)
            const dx = Math.cos(t) * 130, dy = Math.sin(t) * 130
            return (
              <g key={i}>
                <line x1={cx - dx} y1={cy + dy} x2={cx + dx} y2={cy - dy} stroke="var(--color-side-b)" strokeWidth={1.4} strokeDasharray="5 4" />
                <text x={cx + dx * 0.8 + 6} y={cy - dy * 0.8 - 6} fontSize={10} fill="var(--color-side-b)">tan = {label(l.v)}</text>
              </g>
            )
          }
          if (Math.abs(l.v) > 1)
            return (
              <text key={i} x={140} y={290 - i * 13} textAnchor="middle" fontSize={10} fill="var(--color-side-b)">
                {l.fn} = {label(l.v)} is impossible: no point on the circle
              </text>
            )
          const v = l.v
          return l.fn === 'sin' ? (
            <g key={i}>
              <line x1={14} y1={cy - v * R} x2={266} y2={cy - v * R} stroke="var(--color-side-b)" strokeWidth={1.4} strokeDasharray="5 4" />
              <text x={266} y={cy - v * R - 5} textAnchor="end" fontSize={10} fill="var(--color-side-b)">
                sin = {label(l.v)}
              </text>
            </g>
          ) : (
            <g key={i}>
              <line x1={cx + v * R} y1={14} x2={cx + v * R} y2={266} stroke="var(--color-side-b)" strokeWidth={1.4} strokeDasharray="5 4" />
              <text x={cx + v * R + 4} y={24 + i * 16} fontSize={10} fill="var(--color-side-b)">
                cos = {label(l.v)}
              </text>
            </g>
          )
        })}
        {play && (
          <>
            <path d={arc} fill="none" stroke="var(--color-hi)" strokeWidth={1.5} />
            <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke="var(--color-hi)" strokeWidth={1.8} strokeLinecap="round" />
          </>
        )}
        {sols
          .filter((s) => play && s <= shown + 0.01)
          .map((s) => {
            const p = P(s)
            const lp = P(s, R + 22)
            return (
              <g key={s}>
                <circle cx={p.x} cy={p.y} r={4.5} fill="var(--color-side-c)" stroke="var(--color-page)" strokeWidth={1.5} className="anim-pop" />
                {!rad && s < 360 && (
                  <text x={lp.x} y={lp.y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-c)">
                    {s}°
                  </text>
                )}
              </g>
            )
          })}
        {!play && (
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize={12} fill="var(--color-muted)">
            solve it to see the answers here
          </text>
        )}
      </svg>
      {play && (
        <button onClick={() => setRun(run + 1)} className="cursor-pointer text-sm text-accent underline">
          ↻ spin again
        </button>
      )}
    </div>
  )
}
