import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the foot's distance x is side-a (sky), the top's height y side-b (amber), the ladder (fixed length, the
   hypotenuse) side-c (green). */

const L = 10 // ladder length, m
const DX = 1 // the foot slides away at 1 m/s
const XMAX = 9.6

function Ladder({ x }: { x: number }) {
  const y = Math.sqrt(L * L - x * x)
  const s = 22, ox = 50, oy = 250 // px per metre and where the corner of the wall and floor sits
  const fx = ox + x * s, ty = oy - y * s
  const dy = -(x / y) * DX // m/s, negative: the top slides down
  const arrow = Math.min(90, Math.abs(dy) * 22)
  return (
    <svg viewBox="0 0 320 280">
      <defs>
        <marker id="rr-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--color-hi)" />
        </marker>
      </defs>
      <line x1={ox} y1={20} x2={ox} y2={oy} stroke="var(--color-ink)" strokeWidth={4} />
      <line x1={ox} y1={oy} x2={310} y2={oy} stroke="var(--color-ink)" strokeWidth={4} />
      {/* x and y measured along the floor and the wall */}
      <line x1={ox} y1={oy + 14} x2={fx} y2={oy + 14} stroke="var(--color-side-a)" strokeWidth={3} />
      <text x={(ox + fx) / 2} y={oy + 28} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-side-a)">x = {num(x, 1)}</text>
      <line x1={ox - 14} y1={oy} x2={ox - 14} y2={ty} stroke="var(--color-side-b)" strokeWidth={3} />
      <text x={ox - 20} y={(oy + ty) / 2} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--color-side-b)" transform={`rotate(-90 ${ox - 20} ${(oy + ty) / 2})`} dx={30}>y = {num(y, 1)}</text>
      <line x1={fx} y1={oy} x2={ox} y2={ty} stroke="var(--color-side-c)" strokeWidth={6} strokeLinecap="round" />
      <text x={(fx + ox) / 2 + 10} y={(oy + ty) / 2 - 6} fontSize={13} fontWeight={700} fill="var(--color-side-c)">10 m</text>
      {/* velocity arrows: the foot at a steady 1 m/s, the top faster and faster */}
      <line x1={fx + 4} y1={oy - 10} x2={fx + 30} y2={oy - 10} stroke="var(--color-hi)" strokeWidth={2.5} markerEnd="url(#rr-head)" />
      {arrow > 4 && <line x1={ox + 12} y1={ty} x2={ox + 12} y2={ty + arrow} stroke="var(--color-hi)" strokeWidth={2.5} markerEnd="url(#rr-head)" />}
      <circle cx={fx} cy={oy} r={5} fill="var(--color-side-a)" />
      <circle cx={ox} cy={ty} r={5} fill="var(--color-side-b)" />
    </svg>
  )
}

export function RelatedRates() {
  const [x, setX] = useState(6)
  const [playing, setPlaying] = useState(false)
  const last = useRef(0)

  useEffect(() => {
    if (!playing) return
    let id = 0
    const step = (t: number) => {
      const dt = last.current ? (t - last.current) / 1000 : 0
      last.current = t
      let stop = false
      setX((v) => {
        const next = v + DX * dt
        if (next >= XMAX) stop = true
        return Math.min(XMAX, next)
      })
      if (stop) setPlaying(false)
      else id = requestAnimationFrame(step)
    }
    last.current = 0
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [playing])

  const y = Math.sqrt(L * L - x * x)
  const dy = -(x / y) * DX

  return (
    <TopicPage slug="related-rates">
      <Step kind="hook" title="The ladder that speeds up">
        <p>
          A 10 m ladder leans on a wall. Someone pulls its foot away from the wall at a steady 1 m/s. Does the top slide down at 1 m/s too? Press play
          and watch the top: it starts slowly and then crashes down. Two quantities tied together by one equation have rates that are tied together too.
        </p>
      </Step>

      <Step kind="play" title="Pull the foot away">
        <Stage visual={<Ladder x={x} />}>
          <div className="flex gap-2">
            <Button onClick={() => (x >= XMAX ? (setX(1), setPlaying(true)) : setPlaying((p) => !p))}>{playing ? 'Pause' : x >= XMAX ? 'Replay' : 'Play'}</Button>
            <Button variant="secondary" onClick={() => (setPlaying(false), setX(6))}>Reset</Button>
          </div>
          <Slider label={<A>foot distance x (m)</A>} value={Math.round(x * 10) / 10} min={1} max={XMAX} step={0.1} onChange={(v) => (setPlaying(false), setX(v))} display={num(x, 1)} color="var(--color-side-a)" />
          <Readout>
            <Row label={<A>foot moves out</A>} value={<A>{num(DX)} m/s</A>} />
            <Row label={<B>top moves down</B>} value={<B>{num(-dy, 2)} m/s</B>} />
            <Row label={<C>ladder length</C>} value={<C>always 10 m</C>} />
          </Readout>
          <p className="text-base text-muted">At x = 6 the top falls at 0.75 m/s. At x = 8 it falls at 1.33 m/s, faster than the foot moves.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Differentiate the equation that ties them">
        <Derivation
          lines={[
            { math: <><A>x</A>² + <B>y</B>² = <C>10</C>²</>, note: 'Pythagoras: true at every moment while the ladder slides' },
            { math: <>(x + Δx)² − x² = 2xΔx + (Δx)² ≈ 2xΔx</>, note: <>when x changes a little, x² changes by about 2x times that change (the growing square on the <Link to="/power-rule" className="text-accent underline">power rule</Link> page)</> },
            { math: <>2<A>x</A><Frac n={<A>dx</A>} d="dt" /> + 2<B>y</B><Frac n={<B>dy</B>} d="dt" /> = 0</>, note: 'divide each change by the time it took, then let the time shrink: 10² never changes, so its rate is 0' },
            { math: <><Frac n={<B>dy</B>} d="dt" /> = −<Frac n={<A>x</A>} d={<B>y</B>} /> × <Frac n={<A>dx</A>} d="dt" /></>, note: 'solve for the rate you want' },
            { math: <>x = 6, y = 8: <Frac n={<B>dy</B>} d="dt" /> = −<Frac n="6" d="8" /> × 1 = −0.75 m/s</>, note: 'the minus sign means y is shrinking: the top slides down' },
            { math: <>as y → 0, <Frac n="x" d="y" /> → ∞</>, note: 'that is why the top speeds up near the floor (a real ladder leaves the wall before this)' },
          ]}
        />
        <Callout>
          The recipe for every related rates problem: draw it, write the equation that links the quantities at every moment, differentiate both sides
          with respect to time, and only <em>then</em> put in the numbers for the moment you care about. Putting numbers in first turns the quantities into
          constants, and constants have no rate.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'The foot is 8 m from the wall (so the top is 6 m up) and moves out at 1 m/s. How fast does the top fall?', choices: ['0.75 m/s', '1 m/s', '1.33 m/s', '8 m/s'], answer: 2, explain: <><Frac n="dy" d="dt" /> = −<Frac n="8" d="6" /> × 1 ≈ −1.33, so it falls at 1.33 m/s.</>, hint: <>Use <Frac n="dy" d="dt" /> = −<Frac n="x" d="y" /> × <Frac n="dx" d="dt" />.</> },
            { q: 'Why is the derivative of 10² equal to 0?', choices: ['10 is even', 'The ladder’s length never changes', 'Because x = y', 'It is not 0'], answer: 1, explain: 'A constant has no rate of change.' },
            { q: <>A circle’s radius grows at 2 cm/s. A = πr², so <Frac n="dA" d="dt" /> = 2πr × <Frac n="dr" d="dt" />. How fast does the area grow when r = 5?</>, choices: ['10π cm²/s', '20π cm²/s', '25π cm²/s', '4π cm²/s'], answer: 1, explain: '2π(5)(2) = 20π.', hint: <>Put r = 5 and <Frac n="dr" d="dt" /> = 2 into the rate equation.</> },
            { q: 'When should you put in the numbers for the moment you care about?', choices: ['Before differentiating', 'After differentiating', 'It doesn’t matter', 'Never'], answer: 1, explain: 'Put them in first and x, y become constants with rate 0. Differentiate first, then substitute.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
