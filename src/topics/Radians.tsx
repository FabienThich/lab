import { useState, type ReactNode } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { gcd, num } from '../lib/math'

/* Colours: the radius is side-a (sky), the arc and the radius-long pieces of tape side-b (amber), the angle hi (pink),
   area side-c (green). */

/** an angle in degrees as a multiple of π: 135° → 3π over 4 */
function piForm(deg: number): ReactNode {
  if (deg === 0) return '0'
  const g = gcd(deg, 180)
  const n = deg / g, d = 180 / g
  const top = n === 1 ? 'π' : `${n}π`
  return d === 1 ? top : <Frac n={top} d={d} />
}

function Wheel({ deg, r }: { deg: number; r: number }) {
  const cx = 150, cy = 140
  const R = 40 + r * 18 // the drawing grows with r, but the angle in radians never changes
  const th = (deg * Math.PI) / 180
  const P = (t: number, rr = R) => ({ x: cx + rr * Math.cos(t), y: cy - rr * Math.sin(t) })
  const arcPath = (t0: number, t1: number, rr = R) => {
    const a = P(t0, rr), b = P(t1, rr)
    return `M${a.x},${a.y} A${rr},${rr} 0 ${t1 - t0 > Math.PI ? 1 : 0} 0 ${b.x},${b.y}`
  }
  // pieces of "radius tape": each one is exactly one radius long, so each covers 1 radian
  const pieces = Math.floor(th)
  const tip = P(th)
  return (
    <svg viewBox="0 0 300 280">
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--color-line)" strokeWidth={1.5} />
      {th > 0 && (() => {
        const e = P(Math.min(th, 2 * Math.PI - 0.0001))
        return <path d={`M${cx},${cy} L${P(0).x},${P(0).y} A${R},${R} 0 ${th > Math.PI ? 1 : 0} 0 ${e.x},${e.y} Z`} fill="var(--color-side-c)" fillOpacity={0.12} />
      })()}
      {Array.from({ length: pieces }, (_, i) => (
        <path key={i} d={arcPath(i, i + 1, R)} fill="none" stroke="var(--color-side-b)" strokeWidth={5} strokeOpacity={i % 2 ? 0.55 : 1} />
      ))}
      {th > pieces && <path d={arcPath(pieces, th, R)} fill="none" stroke="var(--color-side-b)" strokeWidth={5} strokeOpacity={pieces % 2 ? 0.55 : 1} strokeDasharray="2 3" />}
      {Array.from({ length: pieces }, (_, i) => {
        const m = P(i + 0.5, R + 14)
        return (
          <text key={i} x={m.x} y={m.y + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--color-side-b)">
            {i + 1}
          </text>
        )
      })}
      <line x1={cx} y1={cy} x2={P(0).x} y2={P(0).y} stroke="var(--color-side-a)" strokeWidth={2.5} />
      <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke="var(--color-side-a)" strokeWidth={2.5} />
      <text x={(cx + P(0).x) / 2} y={cy + 14} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-side-a)">r = {num(r)}</text>
      {th > 0 && <path d={arcPath(0, Math.min(th, 2 * Math.PI - 0.0001), 16)} fill="none" stroke="var(--color-hi)" strokeWidth={2} />}
      <circle cx={tip.x} cy={tip.y} r={4} fill="var(--color-hi)" />
    </svg>
  )
}

export function Radians() {
  const [deg, setDeg] = useState(135)
  const [r, setR] = useState(3)
  const th = (deg * Math.PI) / 180

  return (
    <TopicPage slug="radians">
      <Step kind="hook" title="Why measure angles with π?">
        <p>
          360° is a choice someone made long ago: it divides nicely. But there’s an angle the circle itself picks. Take the radius, bend it, and lay it
          along the edge. The angle it covers is <strong>one radian</strong>, and it’s the same for every circle, big or small.
        </p>
      </Step>

      <Step kind="play" title="Wrap the radius around the circle">
        <Stage visual={<Wheel deg={deg} r={r} />}>
          <Slider label={<H>angle</H>} value={deg} min={0} max={360} step={15} onChange={setDeg} display={`${deg}°`} color="var(--color-hi)" />
          <Slider label={<A>radius r</A>} value={r} min={1} max={5} step={0.5} onChange={setR} display={num(r)} color="var(--color-side-a)" />
          <Readout>
            <Row label={<H>degrees</H>} value={`${deg}°`} />
            <Row label={<H>radians (exact)</H>} value={<span className="math">{piForm(deg)}</span>} />
            <Row label={<H>radians (decimal)</H>} value={num(th, 3)} />
            <Row label={<B>radius pieces that fit</B>} value={num(th, 2)} />
            <Row label={<B>arc length s = rθ</B>} value={num(r * th, 2)} />
          </Readout>
          <p className="text-base text-muted">Each amber piece is one radius long. Set the angle to 180°: just over 3 pieces fit. That “just over 3” is π.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="From the circumference to every formula">
        <Derivation
          lines={[
            { math: <>C = 2π<A>r</A></>, note: 'the whole way around is 2π radius-lengths' },
            { math: <>one full turn = 2π radians = 360°</>, note: 'each radius-length of arc is one radian, and 2π of them go around' },
            { math: <><H>π radians = 180°</H></>, note: 'halve both sides: the one fact to remember' },
            { math: <>1 radian = <Frac n="180°" d="π" /> ≈ 57.3°, and 1° = <Frac n="π" d="180" /> radians</>, note: 'divide both sides by π, or by 180' },
            { math: <>135° = 135 × <Frac n="π" d="180" /> = <Frac n="3π" d="4" /></>, note: 'to convert, multiply by π over 180 and reduce' },
            { math: <><B>s</B> = <A>r</A><H>θ</H></>, note: 'arc length: θ radians means θ radius-lengths of arc, so θ copies of r' },
            { math: <><C>A</C> = <Frac n={<H>θ</H>} d="2π" /> × π<A>r</A>² = <Frac n="1" d="2" /><A>r</A>²<H>θ</H></>, note: 'sector area: the fraction of a full turn, times the whole circle' },
          ]}
        />
        <Callout>
          Change the radius in the picture: the amber pieces grow, but the same number fit. That’s why radians have no unit: an angle in radians is a
          length divided by a length: <Eq><Frac n="arc" d="radius" /></Eq>.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'What is 60° in radians?', choices: [<Frac key="a" n="π" d="6" />, <Frac key="b" n="π" d="3" />, <Frac key="c" n="π" d="2" />, <Frac key="d" n="2π" d="3" />], answer: 1, explain: <>60 × <Frac n="π" d="180" /> = <Frac n="π" d="3" />.</>, hint: <>Multiply by <Frac n="π" d="180" />.</> },
            { q: <>What is <Frac n="5π" d="6" /> in degrees?</>, choices: ['120°', '135°', '150°', '300°'], answer: 2, explain: <>Replace π with 180°: <Frac n="5 × 180°" d="6" /> = 150°.</>, hint: 'π radians is 180°.' },
            { q: <>A circle has radius 4. How long is the arc for an angle of <Frac n="π" d="2" />?</>, choices: ['2π', '4π', <Frac key="e" n="π" d="8" />, '8'], answer: 0, explain: <>s = rθ = 4 × <Frac n="π" d="2" /> = 2π.</>, hint: 's = rθ, with θ in radians.' },
            { q: 'Why is 1 radian the same angle on every circle?', choices: ['Every circle has the same radius', 'It is defined as the arc equal to the radius, and arcs grow with the radius', 'Because π is constant', 'It is not: it depends on the circle'], answer: 1, explain: 'A bigger circle has a longer radius and longer arcs in the same proportion, so the angle stays the same.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
