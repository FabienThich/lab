import { useEffect, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { round } from '../lib/math'

/* Force colours on the Grade 11 force pages: the push or pull that drives the motion = sky (side-a), weight and normal
   force = amber (side-b), friction and anything that resists = pink (hi), the net force and the result = green (side-c). */

const g = 9.8
const F = (s: string) => <>F<sub>{s}</sub></>
type Pt = { f: number; a: number; m: number }

/* graph of a against the net force: square boxes, 5 N across and 1 m/s² up */
const GX = 190, GY = 380, BOX = 21
const gx = (f: number) => GX + (f / 5) * BOX
const gy = (a: number) => GY - a * BOX

function Arrow({ x1, y1, x2, y2, col }: { x1: number; y1: number; x2: number; y2: number; col: string }) {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * 8} y2={y2 - uy * 8} stroke={col} strokeWidth={3.5} />
      <path d={`M${x2},${y2} l${-ux * 11 - uy * 6},${-uy * 11 + ux * 6} l${uy * 12},${-ux * 12} z`} fill={col} />
    </g>
  )
}
const Lbl = ({ x, y, s, col, end }: { x: number; y: number; s: string; col: string; end?: boolean }) => (
  <text x={x} y={y} textAnchor={end ? 'end' : 'start'} fontSize={15} fontWeight={600} fill={col}>F<tspan fontSize={11} dy={4}>{s}</tspan></text>
)

function Scene({ Fa, fr, m, mu, x, net, a, pts }: { Fa: number; fr: number; m: number; mu: number; x: number; net: number; a: number; pts: Pt[] }) {
  const W = m * g
  const w = 44 + m * 3
  const cx = 30 + ((x * 8) % (300 - w)), cy = 40
  const fx = 92, fy = 250 // free-body diagram centre
  const len = (f: number) => 14 + f * 0.9
  const mine = pts.filter((p) => p.m === m)
  return (
    <svg viewBox="0 0 420 420">
      {/* the floor and the cart */}
      <line x1={10} x2={410} y1={cy + 34} y2={cy + 34} stroke="var(--color-muted)" strokeWidth={2} />
      {mu > 0 && Array.from({ length: 40 }, (_, i) => <line key={i} x1={14 + i * 10} x2={8 + i * 10} y1={cy + 36} y2={cy + 44} stroke="var(--color-hi)" strokeOpacity={0.5} />)}
      <rect x={cx} y={cy} width={w} height={34} rx={4} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={1.5} />
      <text x={cx + w / 2} y={cy + 22} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--color-ink)">{m} kg</text>
      <Arrow x1={cx + w} y1={cy + 12} x2={cx + w + Fa * 1.6} y2={cy + 12} col="var(--color-side-a)" />
      {fr > 0 && <Arrow x1={cx} y1={cy + 26} x2={cx - fr * 1.6} y2={cy + 26} col="var(--color-hi)" />}

      {/* free-body diagram */}
      <text x={fx} y={130} textAnchor="middle" fontSize={13} fill="var(--color-muted)">free-body diagram</text>
      <rect x={fx - 16} y={fy - 16} width={32} height={32} fill="none" stroke="var(--color-muted)" />
      <Arrow x1={fx} y1={fy} x2={fx} y2={fy - Math.min(85, 20 + W / 2)} col="var(--color-side-b)" />
      <Arrow x1={fx} y1={fy} x2={fx} y2={fy + Math.min(85, 20 + W / 2)} col="var(--color-side-b)" />
      <Arrow x1={fx} y1={fy} x2={fx + len(Fa)} y2={fy} col="var(--color-side-a)" />
      {fr > 0 && <Arrow x1={fx} y1={fy} x2={fx - len(fr)} y2={fy} col="var(--color-hi)" />}
      <circle cx={fx} cy={fy} r={3.5} fill="var(--color-ink)" />
      <Lbl x={fx + 8} y={fy - Math.min(85, 20 + W / 2) + 10} s="N" col="var(--color-side-b)" />
      <Lbl x={fx + 8} y={fy + Math.min(85, 20 + W / 2)} s="g" col="var(--color-side-b)" />
      {Fa > 0 && <Lbl x={fx + len(Fa) + 4} y={fy + 5} s="a" col="var(--color-side-a)" />}
      {fr > 0 && <Lbl x={fx - len(fr) - 4} y={fy + 5} s="f" col="var(--color-hi)" end />}

      {/* a against the net force */}
      {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={gx(i * 5)} x2={gx(i * 5)} y1={gy(0)} y2={gy(10)} stroke="var(--color-line)" strokeWidth={0.8} />)}
      {Array.from({ length: 11 }, (_, j) => <line key={`h${j}`} x1={gx(0)} x2={gx(50)} y1={gy(j)} y2={gy(j)} stroke="var(--color-line)" strokeWidth={0.8} />)}
      <line x1={gx(0)} x2={gx(50)} y1={gy(0)} y2={gy(0)} stroke="var(--color-muted)" strokeWidth={1.5} />
      <line x1={gx(0)} x2={gx(0)} y1={gy(0)} y2={gy(10)} stroke="var(--color-muted)" strokeWidth={1.5} />
      {[10, 20, 30, 40, 50].map((f) => <text key={f} x={gx(f)} y={gy(0) + 15} textAnchor="middle" fontSize={12} fill="var(--color-muted)">{f}</text>)}
      {[2, 4, 6, 8, 10].map((v) => <text key={v} x={gx(0) - 5} y={gy(v) + 4} textAnchor="end" fontSize={12} fill="var(--color-muted)">{v}</text>)}
      <text x={gx(50)} y={gy(0) + 32} textAnchor="end" fontSize={13} fill="var(--color-side-c)">net force (N)</text>
      <text x={gx(0)} y={gy(10) - 8} fontSize={13} fill="var(--color-side-c)">a (m/s²)</text>
      {mine.length >= 2 && <line x1={gx(0)} y1={gy(0)} x2={gx(Math.min(50, 10 * m))} y2={gy(Math.min(10, 50 / m))} stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="6 4" />}
      {pts.map((p, i) => <circle key={i} cx={gx(p.f)} cy={gy(p.a)} r={5} fill={p.m === m ? 'var(--color-side-c)' : 'var(--color-muted)'} opacity={p.m === m ? 1 : 0.45} />)}
      <circle cx={gx(net)} cy={gy(Math.min(10, a))} r={7} fill="none" stroke="var(--color-ink)" strokeWidth={1.5} />
    </svg>
  )
}

export function NewtonsSecondLaw() {
  const [Fa, setFa] = useState(20)
  const [m, setM] = useState(4)
  const [mu, setMu] = useState(0)
  const [x, setX] = useState(0)
  const [run, setRun] = useState(false)
  const [pts, setPts] = useState<Pt[]>([])
  const W = m * g
  const fsMax = (mu + 0.1) * W
  const slides = Fa > fsMax || (mu === 0 && Fa > 0)
  const fr = mu === 0 ? 0 : slides ? mu * W : Fa
  const net = slides ? Fa - fr : 0
  const a = net / m

  useEffect(() => {
    if (!run) return
    let raf = 0, last = performance.now(), v = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      v += a * dt
      setX((p) => p + v * dt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const stop = setTimeout(() => setRun(false), 2500)
    return () => { cancelAnimationFrame(raf); clearTimeout(stop) }
  }, [run, a])

  const record = () => {
    if (pts.some((p) => p.m === m && round(p.f, 1) === round(net, 1))) return
    setPts([...pts, { f: net, a, m }])
  }

  return (
    <TopicPage slug="newtons-second-law">
      <Step kind="hook" title="Why is a full shopping cart harder to start?">
        <p>
          Push an empty cart and it shoots off. Push a full one just as hard and it barely moves. Push harder and it speeds up faster. There is one exact rule
          connecting the <A>push</A>, the <B>mass</B> and the <C>acceleration</C>. You can find it yourself with a cart and a graph.
        </p>
      </Step>

      <Step kind="play" title="Push the cart, record the result">
        <Stage visual={<Scene Fa={Fa} fr={fr} m={m} mu={mu} x={x} net={net} a={a} pts={pts} />}>
          <Slider label={<A>applied force F<sub>a</sub></A>} value={Fa} min={0} max={50} onChange={setFa} display={`${Fa} N`} color="var(--color-side-a)" />
          <Slider label={<B>mass m</B>} value={m} min={1} max={10} onChange={setM} display={`${m} kg`} color="var(--color-side-b)" />
          <Slider label={<H>friction μ<sub>k</sub></H>} value={mu} min={0} max={0.5} step={0.05} onChange={setMu} display={round(mu, 2)} color="var(--color-hi)" />
          <Readout>
            <Row label={<H>friction F<sub>f</sub></H>} value={`${round(fr, 1)} N`} />
            <Row label={<C>net force F<sub>net</sub></C>} value={`${round(net, 1)} N`} />
            <Row label={<C>acceleration a</C>} value={`${round(a, 2)} m/s²`} />
          </Readout>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => { setX(0); setRun(true) }}>▶ Push</Button>
            <Button variant="secondary" onClick={record}>● Record point</Button>
            <Button variant="secondary" onClick={() => setPts([])}>↺</Button>
          </div>
          <Hint>Keep the mass fixed and record points at several pushes. Then change the mass and do it again. With friction on, a small push doesn’t move the cart at all.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Net force = ma, read from the graph">
        <Derivation
          lines={[
            { math: <>for one mass, the points lie on a straight line through (0, 0)</>, note: 'double the net force, double the acceleration: a is proportional to the net force' },
            { math: <>a bigger mass gives a flatter line</>, note: 'double the mass, half the acceleration: a is proportional to 1 over m' },
            { math: <>slope = <Frac n={<C>a</C>} d={<C>{F('net')}</C>} /> = <Frac n="1" d={<B>m</B>} /></>, note: 'check it: for 4 kg the slope is 0.25, and 1 over 4 = 0.25' },
            { math: <><C>a</C> = <Frac n={<C>{F('net')}</C>} d={<B>m</B>} /> ⇒ <C>{F('net')}</C> = <B>m</B><C>a</C></>, note: 'Newton’s second law' },
            { math: <>1 N = 1 kg·m/s²</>, note: 'one newton is the net force that gives 1 kg an acceleration of 1 m/s²' },
            { math: <><C>{F('net')}</C> = <A>{F('a')}</A> − <H>{F('f')}</H>, with <H>{F('k')}</H> = μ<sub>k</sub><B>{F('N')}</B> = μ<sub>k</sub><B>mg</B></>, note: 'the push is not the net force: friction takes its share first' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Callout>Find a: <Eq><C>a</C> = <Frac n={F('net')} d="m" /></Eq></Callout>
          <Callout>Find the net force: <Eq>{F('net')} = ma</Eq></Callout>
          <Callout>Find the mass: <Eq>m = <Frac n={F('net')} d="a" /></Eq></Callout>
        </div>
        <p>
          With friction on, the cart only moves once the push beats the maximum static friction. Then kinetic friction takes over. If the push equals friction
          exactly, the net force is zero: the cart stays at rest, or keeps going at constant velocity. That is Newton’s first law, the special case F<sub>net</sub> = 0.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A net force of 30 N acts on a 6.0 kg cart. What is its acceleration?', choices: ['5.0 m/s²', '180 m/s²', '0.20 m/s²', '36 m/s²'], answer: 0, explain: <>a = <Frac n="30" d="6.0" /> = 5.0 m/s².</> },
            { q: 'You double the net force on a cart and keep its mass the same. Its acceleration…', choices: ['doubles', 'halves', 'stays the same', 'quadruples'], answer: 0, explain: 'a is proportional to the net force: the points lie on a straight line through the origin.' },
            { q: 'A 20 kg box is pushed with 80 N while friction is 60 N. What is its acceleration?', choices: ['1.0 m/s²', '4.0 m/s²', '7.0 m/s²', '3.0 m/s²'], answer: 0, explain: <>F<sub>net</sub> = 80 − 60 = 20 N, so a = <Frac n="20" d="20" /> = 1.0 m/s².</>, hint: 'Use the net force, not the push.' },
            { q: 'On a graph of a against the net force, the line for cart P is steeper than for cart Q. Which cart has more mass?', choices: ['Q', 'P', 'They are equal'], answer: 0, explain: 'The slope is 1 over m, so the flatter line has the bigger mass.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
