import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Handle, Hint, Readout, Row, Segmented, Sqrt, Stage, Step } from '../components/ui'
import { sectorPath } from '../lib/geom'
import { useSvgDrag } from '../lib/hooks'
import { num, toRad } from '../lib/math'

const O = { x: 130, y: 190 }
const R = 100
const GX = 270 // where the wave graph starts
const GW = 300 // width for 0°..360°: square boxes of 30° across and 0.25 up (25 px each)

const r2 = <Frac n="√2" d={2} />
const r3 = <Frac n="√3" d={2} />
const half = <Frac n={1} d={2} />
const EXACT: Record<number, { s: ReactNode; c: ReactNode }> = {
  0: { s: '0', c: '1' },
  30: { s: half, c: r3 },
  45: { s: r2, c: r2 },
  60: { s: r3, c: half },
  90: { s: '1', c: '0' },
}
function exact(theta: number, which: 's' | 'c') {
  const t = ((theta % 360) + 360) % 360
  const q = Math.floor(t / 90)
  const ref = [t, 180 - t, t - 180, 360 - t][q]
  const base = EXACT[ref]
  if (!base) return null
  const v = which === 's' ? Math.sin(toRad(t)) : Math.cos(toRad(t))
  const val = base[which]
  if (val === '0') return '0'
  return <>{v < 0 ? '−' : ''}{val}</>
}

type Fn = 'sin' | 'cos'

/** sine traces the height (y, amber); cosine traces how far across the point is (x, sky) */
function CircleWave({ theta, setTheta, fn }: { theta: number; setTheta: (v: number) => void; fn: Fn }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useSvgDrag(svgRef, (p) => {
    let a = (Math.atan2(-(p.y - O.y), p.x - O.x) * 180) / Math.PI
    if (a < 0) a += 360
    setTheta(Math.round(a / 5) * 5 === 360 ? 0 : Math.round(a / 5) * 5)
  })
  const c = Math.cos(toRad(theta))
  const s = Math.sin(toRad(theta))
  const P = { x: O.x + R * c, y: O.y - R * s }
  const gx = (deg: number) => GX + (deg / 360) * GW
  const f = fn === 'sin' ? Math.sin : Math.cos
  const other = fn === 'sin' ? Math.cos : Math.sin
  const col = fn === 'sin' ? 'var(--color-side-b)' : 'var(--color-side-a)'
  const val = f(toRad(theta))
  const wave = Array.from({ length: 361 }, (_, d) => `${d ? 'L' : 'M'}${gx(d)},${O.y - R * f(toRad(d))}`).join(' ')
  const ghost = Array.from({ length: 361 }, (_, d) => `${d ? 'L' : 'M'}${gx(d)},${O.y - R * other(toRad(d))}`).join(' ')
  const traced = Array.from({ length: Math.floor(theta) + 1 }, (_, d) => `${d ? 'L' : 'M'}${gx(d)},${O.y - R * f(toRad(d))}`).join(' ')

  return (
    <svg ref={svgRef} viewBox="0 0 585 360">
      {/* quadrant labels: CAST */}
      <g fontSize={13} fontWeight={700} fill="var(--color-muted)" opacity={0.7}>
        <text x={O.x + 70} y={O.y - 70}>A</text>
        <text x={O.x - 80} y={O.y - 70}>S</text>
        <text x={O.x - 80} y={O.y + 80}>T</text>
        <text x={O.x + 70} y={O.y + 80}>C</text>
      </g>
      {/* graph paper: square boxes of 0.25 (25 px); across the wave one box is 30° */}
      <g stroke="var(--color-line)" strokeWidth={0.6}>
        {Array.from({ length: 11 }, (_, k) => (
          <line key={`cv${k}`} x1={O.x - 125 + k * 25} x2={O.x - 125 + k * 25} y1={O.y - 125} y2={O.y + 125} />
        ))}
        {Array.from({ length: 13 }, (_, k) => (
          <line key={`wv${k}`} x1={GX + k * 25} x2={GX + k * 25} y1={O.y - 125} y2={O.y + 125} />
        ))}
        {Array.from({ length: 11 }, (_, k) => (
          <g key={`h${k}`}>
            <line x1={O.x - 125} x2={O.x + 125} y1={O.y - 125 + k * 25} y2={O.y - 125 + k * 25} />
            <line x1={GX} x2={GX + GW} y1={O.y - 125 + k * 25} y2={O.y - 125 + k * 25} />
          </g>
        ))}
      </g>
      <line x1={O.x - R - 15} y1={O.y} x2={GX + GW + 10} y2={O.y} stroke="var(--color-muted)" />
      <line x1={O.x} y1={O.y - R - 15} x2={O.x} y2={O.y + R + 15} stroke="var(--color-muted)" />
      <line x1={GX} y1={O.y - R - 10} x2={GX} y2={O.y + R + 10} stroke="var(--color-muted)" />
      <circle cx={O.x} cy={O.y} r={R} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
      {[90, 180, 270, 360].map((d) => (
        <text key={d} x={gx(d)} y={O.y + 15} textAnchor="middle" fontSize={11} fill="var(--color-muted)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>{d}°</text>
      ))}
      {[1, 0.5, -0.5, -1].map((v) => (
        <text key={v} x={GX - 4} y={O.y - v * R + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>{v < 0 ? `−${-v}` : v}</text>
      ))}
      {[30, 60, 120, 150, 210, 240, 300, 330].map((d) => (
        <line key={d} x1={gx(d)} x2={gx(d)} y1={O.y - 3} y2={O.y + 3} stroke="var(--color-muted)" />
      ))}

      {/* the other wave, faint, so the 90° shift between them shows */}
      <path d={ghost} fill="none" stroke={fn === 'sin' ? 'var(--color-side-a)' : 'var(--color-side-b)'} strokeOpacity={0.18} strokeWidth={1.5} strokeDasharray="5 4" />
      <path d={wave} fill="none" stroke={col} strokeOpacity={0.2} strokeWidth={2} />
      <path d={traced} fill="none" stroke={col} strokeWidth={3.5} />

      <path d={sectorPath(O.x, O.y, 26, 0, theta)} fill="var(--color-hi)" opacity={0.6} />
      <line x1={O.x} y1={O.y} x2={P.x} y2={P.y} stroke="var(--color-side-c)" strokeWidth={3} />
      <line x1={O.x} y1={O.y} x2={P.x} y2={O.y} stroke="var(--color-side-a)" strokeWidth={4} />
      <line x1={P.x} y1={O.y} x2={P.x} y2={P.y} stroke="var(--color-side-b)" strokeWidth={4} />
      {fn === 'sin' ? (
        <line x1={P.x} y1={P.y} x2={gx(theta)} y2={P.y} stroke="var(--color-side-b)" strokeDasharray="4 4" />
      ) : (
        // cosine: the across distance x, stood upright on the graph at this angle
        <line x1={gx(theta)} y1={O.y} x2={gx(theta)} y2={O.y - R * val} stroke="var(--color-side-a)" strokeWidth={4} opacity={0.6} />
      )}
      <circle cx={gx(theta)} cy={O.y - R * val} r={6} fill={col} />
      <text x={(O.x + P.x) / 2 - 8} y={(O.y + P.y) / 2 - 6} fontSize={13} fontWeight={700} fill="var(--color-side-c)">1</text>
      <Handle x={P.x} y={P.y} color="var(--color-side-c)" onPointerDown={drag} />
    </svg>
  )
}

function SpecialTriangles() {
  return (
    <svg viewBox="0 0 520 200">
      <g transform="translate(30,20)">
        <polygon points="0,150 150,150 150,0" fill="none" stroke="var(--color-ink)" strokeWidth={2} />
        <text x={75} y={170} textAnchor="middle" fontSize={14} fill="var(--color-side-a)" fontWeight={700}>1</text>
        <text x={160} y={80} fontSize={14} fill="var(--color-side-b)" fontWeight={700}>1</text>
        <text x={60} y={65} fontSize={14} fill="var(--color-side-c)" fontWeight={700}>√2</text>
        <text x={22} y={142} fontSize={12} fill="var(--color-hi)">45°</text>
        <text x={75} y={195} textAnchor="middle" fontSize={12} fill="var(--color-muted)">half a square</text>
      </g>
      <g transform="translate(290,20)">
        <polygon points="0,150 87,150 87,0" fill="none" stroke="var(--color-ink)" strokeWidth={2} />
        <polygon points="87,150 174,150 87,0" fill="none" stroke="var(--color-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
        <text x={43} y={170} textAnchor="middle" fontSize={14} fill="var(--color-side-a)" fontWeight={700}>1</text>
        <text x={72} y={80} textAnchor="end" fontSize={14} fill="var(--color-side-b)" fontWeight={700}>√3</text>
        <text x={30} y={65} fontSize={14} fill="var(--color-side-c)" fontWeight={700}>2</text>
        <text x={12} y={142} fontSize={12} fill="var(--color-hi)">60°</text>
        <text x={80} y={30} textAnchor="end" fontSize={12} fill="var(--color-hi)">30°</text>
        <text x={87} y={195} textAnchor="middle" fontSize={12} fill="var(--color-muted)">half an equilateral triangle</text>
      </g>
    </svg>
  )
}

export function UnitCircle() {
  const [theta, setTheta] = useState(30)
  const [playing, setPlaying] = useState(false)
  const [fn, setFn] = useState<Fn>('sin')

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = now - last
      last = now
      setTheta((t) => (t + dt * 0.06) % 360)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const th = Math.round(theta)
  const s = Math.sin(toRad(th))
  const c = Math.cos(toRad(th))
  const es = exact(th, 's')
  const ec = exact(th, 'c')

  return (
    <TopicPage slug="unit-circle">
      <Step kind="hook" title="Where do waves come from?">
        <p>
          Sound, light, tides and a swinging pendulum all move in the same up-and-down pattern. Surprisingly, that pattern comes from something that
          goes <strong>around</strong>: a point spinning on a circle. Spin it and watch.
        </p>
      </Step>

      <Step kind="play" title="Spin the point">
        <Stage visual={<CircleWave theta={th} fn={fn} setTheta={(v) => { setPlaying(false); setTheta(v) }} />}>
          <Segmented<Fn> value={fn} onChange={setFn} options={[{ value: 'sin', label: <B>Sine wave</B> }, { value: 'cos', label: <A>Cosine wave</A> }]} />
          <Button onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Spin'}</Button>
          <Hint>Or drag the green point around the circle (it snaps to every 5°).</Hint>
          <Readout>
            <Row label="angle θ" value={`${th}°`} />
            <Row label={<B>sin θ (height)</B>} value={<>{num(s, 3)}{es && <span className="ml-2 text-muted">= {es}</span>}</>} />
            <Row label={<A>cos θ (across)</A>} value={<>{num(c, 3)}{ec && <span className="ml-2 text-muted">= {ec}</span>}</>} />
            <Row label="tan θ" value={Math.abs(c) < 1e-9 ? 'undefined' : num(s / c, 3)} />
          </Readout>
          <Callout>
            {fn === 'sin' ? (
              <>The <B>height</B> of the point, plotted against the angle, <strong>is</strong> the sine wave. After 360° it repeats forever.</>
            ) : (
              <>How far <A>across</A> the point is, plotted against the angle, <strong>is</strong> the cosine wave. It starts at 1 (the point begins on the right) and is the sine wave shifted 90° left.</>
            )}
          </Callout>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why sin θ is the height and cos θ is the distance across">
        <Derivation
          lines={[
            { math: <>sin θ = <Frac n={<B>opposite</B>} d={<C>hypotenuse</C>} /></>, note: 'SOH, from Grade 10' },
            { math: <>sin θ = <Frac n={<B>y</B>} d={<C>1</C>} /> = y</>, note: 'on the unit circle the hypotenuse is the radius, 1' },
            { math: <>cos θ = <Frac n={<A>x</A>} d={<C>1</C>} /> = x</>, note: 'same idea for CAH' },
            { math: <>point on the circle = (cos θ, sin θ)</>, note: 'this lets us define sin and cos for ANY angle, even past 90°' },
            { math: <>turn the point a quarter turn more: (<A>x</A>, <B>y</B>) → (−<B>y</B>, <A>x</A>)</>, note: 'rotating 90° swaps the two legs of the triangle' },
            { math: <>sin(θ + 90°) = <A>x</A> = cos θ</>, note: 'its new height is the old across distance: the cosine wave is the sine wave shifted 90° left' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Exact values from two special triangles</h3>
        <div className="grid items-center gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-xl border border-line bg-panel-2">
            <SpecialTriangles />
          </div>
          <div className="space-y-2">
            <p>
              Cut a square with side 1 along its diagonal: by Pythagoras the diagonal is <Eq>√2</Eq>, so <Eq>sin 45° = <Frac n={1} d="√2" /> = {r2}</Eq>.
            </p>
            <p>
              Cut an equilateral triangle with side 2 in half: the pieces are 1, 2 and <Eq><Sqrt>2² − 1²</Sqrt> = √3</Eq>, so <Eq>sin 30° = {half}</Eq> and{' '}
              <Eq>sin 60° = {r3}</Eq>.
            </p>
          </div>
        </div>
        <Callout>
          <strong>CAST</strong> tells you the sign in each quadrant: <strong>A</strong>ll are positive in quadrant 1, only <strong>S</strong>ine in 2,
          only <strong>T</strong>angent in 3, only <strong>C</strong>osine in 4. That's just where the point's x and y are positive or negative!
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'What is sin 90°?', choices: ['0', '1', '−1', 'undefined'], answer: 1, explain: 'At 90° the point is at the top of the circle: height 1.' },
            { q: 'In which quadrant are sine and cosine both negative?', choices: ['1', '2', '3', '4'], answer: 2, explain: 'Quadrant 3: x and y are both negative (and tan is positive: the T in CAST).' },
            { q: 'What is the exact value of cos 60°?', choices: [half, r3, r2, '1'], answer: 0, explain: 'In the half-equilateral triangle, adjacent to 60° is 1 and the hypotenuse is 2.' },
            { q: 'Switch to the cosine wave. Where does it start at 0°, and why?', choices: ['at 1: the point starts on the right, 1 across', 'at 0: the point starts at height 0', 'at −1: the point starts on the left', 'at 0.5: halfway up'], answer: 0, explain: 'At 0° the point is (1, 0): across 1, height 0. Cosine traces the across distance, so it starts at its maximum.' },
            { q: 'sin 150° equals…', choices: ['sin 30°', '−sin 30°', 'cos 30°', '−cos 150°'], answer: 0, explain: 'The reference angle is 30°, and sine is positive in quadrant 2.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
