import { useRef, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Eq, Frac, FracNum, Handle, Hint, Readout, Row, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, gcd, num, type Pt } from '../lib/math'

const U = 30
const O = { x: 270, y: 210 }
const X = (x: number) => O.x + x * U
const Y = (y: number) => O.y - y * U

function Grid() {
  const lines = []
  for (let i = -8; i <= 8; i++)
    lines.push(<line key={`v${i}`} x1={X(i)} y1={Y(6.5)} x2={X(i)} y2={Y(-6.5)} stroke="var(--color-line)" strokeWidth={i === 0 ? 2 : 1} strokeOpacity={i === 0 ? 1 : 0.6} />)
  for (let j = -6; j <= 6; j++)
    lines.push(<line key={`h${j}`} x1={X(-8.5)} y1={Y(j)} x2={X(8.5)} y2={Y(j)} stroke="var(--color-line)" strokeWidth={j === 0 ? 2 : 1} strokeOpacity={j === 0 ? 1 : 0.6} />)
  return <g>{lines}</g>
}

function SlopeGraph({ P, Q, setP, setQ, steps }: { P: Pt; Q: Pt; setP: (p: Pt) => void; setQ: (p: Pt) => void; steps: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const toGrid = (p: Pt) => ({ x: clamp(Math.round((p.x - O.x) / U), -8, 8), y: clamp(Math.round((O.y - p.y) / U), -6, 6) })
  const dragP = useSvgDrag(svgRef, (p) => {
    const g = toGrid(p)
    if (g.x !== Q.x || g.y !== Q.y) setP(g)
  })
  const dragQ = useSvgDrag(svgRef, (p) => {
    const g = toGrid(p)
    if (g.x !== P.x || g.y !== P.y) setQ(g)
  })

  const run = Q.x - P.x
  const rise = Q.y - P.y

  // extend the line across the whole grid
  let line
  if (run === 0) line = { x1: X(P.x), y1: Y(7), x2: X(P.x), y2: Y(-7) }
  else {
    const m = rise / run
    line = { x1: X(-9), y1: Y(P.y + m * (-9 - P.x)), x2: X(9), y2: Y(P.y + m * (9 - P.x)) }
  }

  // small stairs: split into gcd(rise, run) identical steps
  const k = run !== 0 && rise !== 0 ? gcd(rise, run) : 1
  const stairs = []
  if (steps && k > 1) {
    for (let i = 0; i < k; i++) {
      const sx = P.x + (run / k) * i
      const sy = P.y + (rise / k) * i
      stairs.push(
        <g key={i}>
          <line x1={X(sx)} y1={Y(sy)} x2={X(sx + run / k)} y2={Y(sy)} stroke="var(--color-side-a)" strokeWidth={3} />
          <line x1={X(sx + run / k)} y1={Y(sy)} x2={X(sx + run / k)} y2={Y(sy + rise / k)} stroke="var(--color-side-b)" strokeWidth={3} />
        </g>,
      )
    }
  }

  return (
    <svg ref={svgRef} viewBox="0 0 540 420">
      <Grid />
      <clipPath id="slope-clip">
        <rect x={X(-8.5)} y={Y(6.5)} width={17 * U} height={13 * U} />
      </clipPath>
      <line {...line} stroke="var(--color-ink)" strokeWidth={3} clipPath="url(#slope-clip)" />

      {steps && k > 1 ? (
        stairs
      ) : (
        <>
          <line x1={X(P.x)} y1={Y(P.y)} x2={X(Q.x)} y2={Y(P.y)} stroke="var(--color-side-a)" strokeWidth={4} />
          <line x1={X(Q.x)} y1={Y(P.y)} x2={X(Q.x)} y2={Y(Q.y)} stroke="var(--color-side-b)" strokeWidth={4} />
        </>
      )}
      {run !== 0 && (
        <text x={(X(P.x) + X(Q.x)) / 2} y={Y(P.y) + (rise >= 0 ? 22 : -10)} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-side-a)">
          run {num(run)}
        </text>
      )}
      {rise !== 0 && (
        <text x={X(Q.x) + (run >= 0 ? 10 : -10)} y={(Y(P.y) + Y(Q.y)) / 2 + 5} textAnchor={run >= 0 ? 'start' : 'end'} fontSize={15} fontWeight={700} fill="var(--color-side-b)">
          rise {num(rise)}
        </text>
      )}

      <Handle x={X(P.x)} y={Y(P.y)} onPointerDown={dragP} label={`(${num(P.x)}, ${num(P.y)})`} />
      <Handle x={X(Q.x)} y={Y(Q.y)} color="var(--color-hi)" onPointerDown={dragQ} label={`(${num(Q.x)}, ${num(Q.y)})`} />
    </svg>
  )
}

function describe(rise: number, run: number) {
  if (run === 0) return { text: 'Vertical: undefined slope. You cannot walk up a wall!', color: 'text-bad' }
  if (rise === 0) return { text: 'Flat: slope 0. No climbing at all.', color: 'text-muted' }
  const m = Math.abs(rise / run)
  const steep = m > 2 ? 'very steep' : m > 1 ? 'steep' : m > 0.4 ? 'moderate' : 'gentle'
  return rise / run > 0
    ? { text: `Uphill (positive), ${steep}.`, color: 'text-side-c' }
    : { text: `Downhill (negative), ${steep}.`, color: 'text-hi' }
}

export function Slope() {
  const [P, setP] = useState<Pt>({ x: -3, y: -2 })
  const [Q, setQ] = useState<Pt>({ x: 3, y: 2 })
  const [steps, setSteps] = useState(true)

  const run = Q.x - P.x
  const rise = Q.y - P.y
  const d = describe(rise, run)
  const g = run !== 0 ? gcd(rise, run) : 1
  const mNum = (Math.sign(run) * rise) / g // reduced slope, sign kept on top
  const mDen = Math.abs(run) / g
  const bTop = P.y * run - rise * P.x // y-intercept = bTop ÷ run
  const slope = <FracNum n={rise} d={run} />

  return (
    <TopicPage slug="slope">
      <Step kind="hook" title="How steep is too steep?">
        <p>
          Building code says a wheelchair ramp can rise at most <B>1 cm</B> for every <A>12 cm</A> it goes forward. A ski hill
          for beginners rises about <B>1 m</B> for every <A>6 m</A>. Both rules use the same idea: <strong>steepness</strong> is how
          much you go <B>up</B> compared to how much you go <A>across</A>.
        </p>
      </Step>

      <Step kind="play" title="Stretch the stairs">
        <Stage visual={<SlopeGraph P={P} Q={Q} setP={setP} setQ={setQ} steps={steps} />}>
          <Hint>Drag the two points. The line between them is like a hill, and the coloured path is the staircase up it.</Hint>
          <Readout>
            <Row label={<B>rise (up / down)</B>} value={num(rise)} />
            <Row label={<A>run (across)</A>} value={num(run)} />
            <div className="my-1 border-t border-line" />
            <Row
              label={<C>slope = <Frac n="rise" d="run" /></C>}
              value={run === 0 ? 'undefined' : <>{slope}{mDen !== 1 && <> ≈ {num(rise / run, 2)}</>}</>}
            />
          </Readout>
          <p className={`text-sm font-semibold ${d.color}`}>{d.text}</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={steps} onChange={(e) => setSteps(e.target.checked)} className="accent-accent" />
            Split into identical small steps
          </label>
          <Callout>
            Big staircase or many small steps, the <strong>ratio is the same</strong>. That's why a line has <em>one</em> slope everywhere.
          </Callout>
        </Stage>
      </Step>

      <Step kind="reveal" title="The slope formula">
        <p>
          The <B>rise</B> is the change in <em>y</em> and the <A>run</A> is the change in <em>x</em>. Using your two points:
        </p>
        <Eq big>
          m = <Frac n={<span className="text-side-b">y₂ − y₁</span>} d={<span className="text-side-a">x₂ − x₁</span>} /> ={' '}
          <Frac n={<span className="text-side-b">{num(Q.y)} − ({num(P.y)})</span>} d={<span className="text-side-a">{num(Q.x)} − ({num(P.x)})</span>} /> ={' '}
          {run === 0 ? 'undefined' : slope}
        </Eq>
        <p>
          Every line (except a vertical one) can be written as <Eq>y = mx + b</Eq>, where <Eq>m</Eq> is the slope and <Eq>b</Eq> is
          where the line crosses the <em>y</em>-axis. Your line:
        </p>
        <Eq big>
          {run === 0 ? (
            <>x = {num(P.x)}</>
          ) : (
            <>
              y = {rise !== 0 && (mNum === mDen ? 'x' : mNum === -mDen ? '−x' : <>{slope}x</>)}
              {rise === 0 ? (
                <FracNum n={bTop} d={run} />
              ) : (
                bTop !== 0 && (
                  <>
                    {' '}
                    {bTop / run < 0 ? '−' : '+'} <FracNum n={Math.abs(bTop)} d={Math.abs(run)} />
                  </>
                )
              )}
            </>
          )}
        </Eq>
        <Callout tone="warn">
          Common mistake: <strong>run over rise</strong>. Remember: you have to <A>walk to</A> the stairs before you <B>climb</B> them, but the climb goes on top: <Frac n="rise" d="run" />.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'What is the slope between (1, 2) and (4, 8)?',
              choices: [<Frac n={1} d={2} />, '2', '3', '6'],
              answer: 1,
              explain: <>rise = 8 − 2 = 6, run = 4 − 1 = 3, so m = <Frac n={6} d={3} /> = 2.</>,
              hint: 'Subtract the y-values for the rise and the x-values for the run.',
            },
            {
              q: 'A line goes down 3 for every 4 it goes right. Its slope is…',
              choices: [<Frac n={3} d={4} />, <>−<Frac n={3} d={4} /></>, <Frac n={4} d={3} />, <>−<Frac n={4} d={3} /></>],
              answer: 1,
              explain: <>Going down makes the rise negative: m = <Frac n="−3" d={4} />.</>,
            },
            {
              q: 'Which line is steeper?',
              choices: ['y = 3x + 1', <>y = <Frac n={1} d={2} />x + 5</>],
              answer: 0,
              explain: <>A slope of 3 climbs more per step than <Frac n={1} d={2} />. The +1 and +5 only move the line up or down.</>,
            },
            {
              q: 'The ramp rule is "1 up for every 12 across". Is a ramp that rises 50 cm over 5 m OK?',
              choices: ['Yes', 'No'],
              answer: 1,
              explain: <>5 m = 500 cm, so the slope is <Frac n={50} d={500} /> = <Frac n={1} d={10} />. That is steeper than <Frac n={1} d={12} /> (about 42 cm would be the limit).</>,
              hint: <>Convert 5 m to cm first, then compare the slope with <Frac n={1} d={12} />.</>,
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
