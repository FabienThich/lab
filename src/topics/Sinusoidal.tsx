import { useEffect, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num, round, toRad } from '../lib/math'

const M = 8 // px per metre (wheel and graph share it, so heights line up)
const GROUND = 240 // height 0: the graph runs from −10 m (below ground) to 26 m
const LOW = -10, HIGH = 26
const W0 = { x: 130 }
const GX0 = 280
const GX1 = 550

function Wheel({ a, c, T, t }: { a: number; c: number; T: number; t: number }) {
  const ang = (360 * t) / T // degrees turned since boarding at the bottom
  const cy = GROUND - c * M
  const rider = { x: W0.x + a * M * Math.sin(toRad(ang)), y: cy + a * M * Math.cos(toRad(ang)) }
  const height = c - a * Math.cos(toRad(ang))
  const span = 2 * T
  // graph paper: square boxes of 2 m up and a friendly number of seconds across (5, 10, 15, 20 or 30)
  const BOX = 2 * M
  const nBoxes = Math.floor((GX1 - GX0) / BOX)
  const secs = [5, 10, 15, 20, 30].find((v) => span / v <= nBoxes) ?? 30
  const gx = (time: number) => GX0 + (time / secs) * BOX
  const curve = (to: number) =>
    Array.from({ length: 241 }, (_, i) => {
      const time = (to * i) / 240
      return `${i ? 'L' : 'M'}${gx(time)},${GROUND - (c - a * Math.cos(toRad((360 * time) / T))) * M}`
    }).join(' ')

  return (
    <svg viewBox="0 0 560 360">
      {/* below the ground: heights here are impossible, so the region is tinted red */}
      <rect x={10} y={GROUND} width={GX1 - 10} height={-LOW * M} fill="var(--color-bad)" fillOpacity={c - a < 0 ? 0.12 : 0.05} />
      <text x={16} y={GROUND - LOW * M - 6} fontSize={10} fill="var(--color-bad)">below the ground</text>
      <line x1={10} y1={GROUND} x2={GX1} y2={GROUND} stroke="var(--color-muted)" strokeWidth={2} />
      {/* wheel */}
      <line x1={W0.x - 30} y1={GROUND} x2={W0.x} y2={cy} stroke="var(--color-line)" strokeWidth={4} />
      <line x1={W0.x + 30} y1={GROUND} x2={W0.x} y2={cy} stroke="var(--color-line)" strokeWidth={4} />
      <circle cx={W0.x} cy={cy} r={a * M} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={W0.x} y1={cy} x2={W0.x + a * M * Math.sin(toRad(ang + i * 45))} y2={cy + a * M * Math.cos(toRad(ang + i * 45))} stroke="var(--color-line)" />
      ))}
      <circle cx={W0.x} cy={cy} r={4} fill="var(--color-ink)" />
      {/* axle height and radius labels */}
      <line x1={W0.x} y1={cy} x2={W0.x + a * M} y2={cy} stroke="var(--color-side-a)" strokeWidth={2.5} />
      <text x={W0.x + (a * M) / 2} y={cy - 6} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-a)">a = {num(a)}</text>
      <line x1={GX0 - 4} y1={cy} x2={GX1} y2={cy} stroke="var(--color-side-c)" strokeDasharray="6 5" />
      <text x={GX1} y={cy - 6} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--color-side-c)">axis c = {num(c)} m</text>

      {/* graph */}
      {Array.from({ length: nBoxes + 1 }, (_, k) => (
        <line key={`gv${k}`} x1={GX0 + k * BOX} x2={GX0 + k * BOX} y1={GROUND - HIGH * M} y2={GROUND - LOW * M} stroke="var(--color-line)" strokeOpacity={0.6} />
      ))}
      {Array.from({ length: (HIGH - LOW) / 2 + 1 }, (_, k) => LOW + 2 * k).map((m) => (
        <line key={`gh${m}`} x1={GX0} x2={GX0 + nBoxes * BOX} y1={GROUND - m * M} y2={GROUND - m * M} stroke="var(--color-line)" strokeOpacity={0.6} />
      ))}
      <line x1={GX0} y1={GROUND - HIGH * M} x2={GX0} y2={GROUND - LOW * M} stroke="var(--color-muted)" strokeWidth={1.5} />
      {[-8, -4, 4, 8, 12, 16, 20, 24].map((m) => (
        <text key={m} x={GX0 - 5} y={GROUND - m * M + 4} textAnchor="end" fontSize={10} fill="var(--color-muted)">{num(m)}</text>
      ))}
      <text x={GX0 - 5} y={GROUND + 13} textAnchor="end" fontSize={10} fill="var(--color-muted)">0</text>
      {Array.from({ length: Math.floor(nBoxes / 2) }, (_, k) => (k + 1) * 2 * secs).map((time) => (
        <text key={time} x={gx(time)} y={GROUND + 13} textAnchor="middle" fontSize={10} fill="var(--color-muted)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>{time}</text>
      ))}
      <text x={GX0 + nBoxes * BOX} y={GROUND - HIGH * M - 4} textAnchor="end" fontSize={10} fill="var(--color-muted)">height (m) · time (s)</text>
      <path d={curve(span)} fill="none" stroke="var(--color-side-b)" strokeOpacity={0.2} strokeWidth={2} />
      <path d={curve(Math.min(t, span))} fill="none" stroke="var(--color-side-b)" strokeWidth={3.5} />
      {/* period bracket */}
      <g stroke="var(--color-hi)" strokeWidth={1.5}>
        <line x1={gx(0)} y1={GROUND - LOW * M + 14} x2={gx(T)} y2={GROUND - LOW * M + 14} />
        <line x1={gx(0)} y1={GROUND - LOW * M + 9} x2={gx(0)} y2={GROUND - LOW * M + 19} />
        <line x1={gx(T)} y1={GROUND - LOW * M + 9} x2={gx(T)} y2={GROUND - LOW * M + 19} />
      </g>
      <text x={gx(T / 2)} y={GROUND - LOW * M + 32} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-hi)">period = {T} s</text>

      {/* rider */}
      {t <= span && <line x1={rider.x} y1={rider.y} x2={gx(t)} y2={GROUND - height * M} stroke="var(--color-side-b)" strokeDasharray="3 4" />}
      {t <= span && <circle cx={gx(t)} cy={GROUND - height * M} r={5} fill="var(--color-side-b)" />}
      <circle cx={rider.x} cy={rider.y} r={8} fill="var(--color-side-b)" stroke="var(--color-page)" strokeWidth={2} />
    </svg>
  )
}

export function Sinusoidal() {
  const [a, setA] = useState(8)
  const [c, setC] = useState(10)
  const [T, setT] = useState(60)
  const [t, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setTime((v) => {
        const next = v + dt * (T / 6) // a full turn takes about 6 real seconds
        return next > 2 * T ? 0 : next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, T])

  const k = 360 / T
  const h = c - a * Math.cos(toRad(k * t))
  const reset = (f: (v: number) => void) => (v: number) => {
    f(v)
    setTime(0)
  }

  return (
    <TopicPage slug="sinusoidal">
      <Step kind="hook" title="Ride the Ferris wheel">
        <p>
          You board a Ferris wheel at the bottom. As it turns, you rise to the top, sink back down, and do it again. If you graph your height over
          time, you get a wave, and you can write its equation from three facts: how big the wheel is, how high its centre is, and how long one turn takes.
        </p>
      </Step>

      <Step kind="play" title="Height vs. time">
        <Stage visual={<Wheel a={a} c={c} T={T} t={t} />}>
          <div className="flex gap-2">
            <Button onClick={() => setPlaying(!playing)}>{playing ? '❚❚ Pause' : '▶ Ride'}</Button>
            <Button variant="secondary" onClick={() => { setPlaying(false); setTime(0) }}>↺ Reset</Button>
          </div>
          <Slider label={<A>radius (amplitude a)</A>} value={a} min={3} max={12} step={0.5} onChange={reset(setA)} display={`${num(a)} m`} color="var(--color-side-a)" />
          <Slider label={<C>axle height (axis c)</C>} value={c} min={2} max={14} step={0.5} onChange={reset(setC)} display={`${num(c)} m`} color="var(--color-side-c)" />
          <Slider label={<H>one turn takes (period)</H>} value={T} min={20} max={120} step={10} onChange={reset(setT)} display={`${T} s`} color="var(--color-hi)" />
          <Readout>
            <Row label="time" value={`${round(t, 1)} s`} />
            <Row label={<B>your height</B>} value={`${num(h)} m`} />
          </Readout>
          {c - a < 0 ? (
            <div className="anim-rise rounded-lg border border-bad/50 bg-bad/10 px-4 py-3 text-base leading-relaxed">
              Part of the ride is underground! The lowest point is <Eq><C>c</C> − <A>a</A> = {num(c)} − {num(a)} = {num(c - a)}</Eq> m, and a height
              can't be negative. Shift the wave up: raise the axle until <Eq><C>c</C> ≥ <A>a</A></Eq>.
            </div>
          ) : (
            <Hint>Lowest point: c − a = {num(c - a)} m. What happens if the axle is lower than the radius?</Hint>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Reading the equation off the wheel">
        <Derivation
          lines={[
            { math: <><A>a</A> = <Frac n="max − min" d={2} /></>, note: 'the amplitude is the radius: half the distance from top to bottom' },
            { math: <><C>c</C> = <Frac n="max + min" d={2} /></>, note: 'the axis is the axle: halfway between top and bottom' },
            { math: <>angle turned after t seconds = <Frac n="360°" d={<H>T</H>} /> × t</>, note: 'one full turn (360°) takes one period T' },
            { math: <>k = <Frac n={360} d={<H>T</H>} /> = <Frac n={360} d={T} /> = {round(k, 2)}</>, note: 'so k sets the period' },
            {
              math: (
                <>
                  ℎ(t) = −<A>{num(a)}</A> cos({round(k, 2)}t) + <C>{num(c)}</C>
                </>
              ),
              note: 'you start at the bottom, which is a cosine flipped upside down',
            },
          ]}
        />
        <Callout>
          The same graph can be written with sine, shifted right by a quarter turn: <Eq>ℎ(t) = a sin(k(t − <Frac n="T" d={4} />)) + c</Eq>. Sine and cosine
          are the same wave, just started at different points.
        </Callout>
        <p>
          In general, <Eq>y = a sin(k(x − d)) + c</Eq> uses the same four numbers as any transformation: <A>a</A> stretches vertically, <H>k</H> stretches
          horizontally (period <Frac n="360°" d="k" />), d shifts right, and <C>c</C> shifts up.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A Ferris wheel is 2 m off the ground at its lowest and 30 m at its highest. What is the amplitude?', choices: ['14 m', '16 m', '28 m', '30 m'], answer: 0, explain: <><Frac n="30 − 2" d={2} /> = 14 m.</> },
            { q: 'For the same wheel, what is the axis (centre height)?', choices: ['14 m', '15 m', '16 m', '28 m'], answer: 2, explain: <><Frac n="30 + 2" d={2} /> = 16 m.</> },
            { q: <>What is the period of <Eq>y = sin(4x)</Eq>?</>, choices: ['4°', '90°', '360°', '1440°'], answer: 1, explain: <>Period = <Frac n="360°" d="k" /> = <Frac n="360°" d={4} /> = 90°.</> },
            { q: 'Which number in y = a sin(k(x − d)) + c moves the graph up?', choices: ['a', 'k', 'd', 'c'], answer: 3, explain: 'c is the vertical shift: it sets the axis.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
