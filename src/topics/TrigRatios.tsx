import { useState, type ReactNode } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, H, Hint, Readout, Segmented, Slider, Stage, Step } from '../components/ui'
import { sectorPath } from '../lib/geom'
import { round, toRad } from '../lib/math'

type Ratio = 'sin' | 'cos' | 'tan'
const U = 34
const V0 = { x: 40, y: 375 } // the angle θ sits here

function Triangle({ theta, hyp, ratio }: { theta: number; hyp: number; ratio: Ratio }) {
  const adj = hyp * Math.cos(toRad(theta))
  const opp = hyp * Math.sin(toRad(theta))
  const Rx = V0.x + adj * U
  const Ty = V0.y - opp * U
  const on = {
    adj: ratio === 'cos' || ratio === 'tan',
    opp: ratio === 'sin' || ratio === 'tan',
    hyp: ratio === 'sin' || ratio === 'cos',
  }
  const w = (b: boolean) => (b ? 6 : 2.5)
  const o = (b: boolean) => (b ? 1 : 0.35)

  return (
    <svg viewBox="0 0 560 400">
      {/* smaller similar triangles, to show the shape stays the same */}
      {[2, 4, 6, 8].filter((g) => g < hyp - 0.5).map((g) => (
        <polygon
          key={g}
          points={`${V0.x},${V0.y} ${V0.x + g * Math.cos(toRad(theta)) * U},${V0.y} ${V0.x + g * Math.cos(toRad(theta)) * U},${V0.y - g * Math.sin(toRad(theta)) * U}`}
          fill="none"
          stroke="var(--color-muted)"
          strokeDasharray="4 4"
          opacity={0.5}
        />
      ))}

      <polygon points={`${V0.x},${V0.y} ${Rx},${V0.y} ${Rx},${Ty}`} fill="var(--color-panel)" fillOpacity={0.6} />
      <line x1={V0.x} y1={V0.y} x2={Rx} y2={V0.y} stroke="var(--color-side-a)" strokeWidth={w(on.adj)} opacity={o(on.adj)} strokeLinecap="round" />
      <line x1={Rx} y1={V0.y} x2={Rx} y2={Ty} stroke="var(--color-side-b)" strokeWidth={w(on.opp)} opacity={o(on.opp)} strokeLinecap="round" />
      <line x1={V0.x} y1={V0.y} x2={Rx} y2={Ty} stroke="var(--color-side-c)" strokeWidth={w(on.hyp)} opacity={o(on.hyp)} strokeLinecap="round" />
      <path d={`M${Rx - 14},${V0.y} V${V0.y - 14} H${Rx}`} fill="none" stroke="var(--color-ink)" strokeWidth={1.5} />
      <path d={sectorPath(V0.x, V0.y, 44, 0, theta)} fill="var(--color-hi)" opacity={0.85} />
      <text x={V0.x + 52} y={V0.y - 10} fontSize={16} fontWeight={700} fill="var(--color-hi)">θ = {theta}°</text>

      <g fontSize={15} fontWeight={700}>
        <text x={(V0.x + Rx) / 2} y={V0.y + 20} textAnchor="middle" fill="var(--color-side-a)">adjacent {round(adj, 2)}</text>
        <text x={Rx + 10} y={(V0.y + Ty) / 2} fill="var(--color-side-b)">opposite {round(opp, 2)}</text>
        <text
          x={(V0.x + Rx) / 2 - 12}
          y={(V0.y + Ty) / 2 - 10}
          textAnchor="end"
          fill="var(--color-side-c)"
        >
          hypotenuse {round(hyp, 2)}
        </text>
      </g>
    </svg>
  )
}

export function TrigRatios() {
  const [theta, setTheta] = useState(35)
  const [hyp, setHyp] = useState(7)
  const [ratio, setRatio] = useState<Ratio>('tan')
  const [log, setLog] = useState<{ hyp: number; theta: number; value: number }[]>([])

  const adj = hyp * Math.cos(toRad(theta))
  const opp = hyp * Math.sin(toRad(theta))
  const values: Record<Ratio, number> = { sin: opp / hyp, cos: adj / hyp, tan: opp / adj }
  const parts: Record<Ratio, [ReactNode, ReactNode]> = {
    sin: [<B key="o">opposite</B>, <C key="h">hypotenuse</C>],
    cos: [<A key="a">adjacent</A>, <C key="h">hypotenuse</C>],
    tan: [<B key="o">opposite</B>, <A key="a">adjacent</A>],
  }

  return (
    <TopicPage slug="trig-ratios">
      <Step kind="hook" title="Measure a tree without climbing it">
        <p>
          You stand 20 m from a tree and look up at its top. Your eyes tilt up <H>35°</H>. That one angle, plus the distance,
          is enough to work out the tree's height. Why? Because every right triangle with a 35° angle has the <strong>same shape</strong>.
        </p>
      </Step>

      <Step kind="play" title="Same angle, any size">
        <Stage visual={<Triangle theta={theta} hyp={hyp} ratio={ratio} />}>
          <Slider label={<H>angle θ</H>} value={theta} min={10} max={80} onChange={setTheta} display={`${theta}°`} color="var(--color-hi)" />
          <Slider label="size of triangle" value={hyp} min={2.5} max={10} step={0.5} onChange={setHyp} display={`×${hyp}`} />
          <Segmented
            value={ratio}
            onChange={setRatio}
            options={[
              { value: 'sin', label: 'sin θ' },
              { value: 'cos', label: 'cos θ' },
              { value: 'tan', label: 'tan θ' },
            ]}
          />
          <Readout>
            <div className="text-center">
              {ratio} {theta}° = <Frac n={parts[ratio][0]} d={parts[ratio][1]} />
            </div>
            <div className="text-center text-2xl font-bold">{round(values[ratio], 3)}</div>
          </Readout>
          <Button variant="secondary" onClick={() => setLog([{ hyp, theta, value: values[ratio] }, ...log].slice(0, 6))}>
            📋 Record this measurement
          </Button>
          {log.length > 0 && (
            <table className="w-full text-sm tabular-nums">
              <thead className="text-muted">
                <tr><th className="text-left">size</th><th className="text-left">angle</th><th className="text-right">{ratio}</th></tr>
              </thead>
              <tbody>
                {log.map((r, i) => (
                  <tr key={i}><td>×{r.hyp}</td><td>{r.theta}°</td><td className="text-right">{round(r.value, 3)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          <Hint>Change only the size and record a few times. Then change the angle. What do you notice?</Hint>
        </Stage>
        <Callout>
          Making the triangle bigger stretches <strong>every side by the same factor</strong>, so the ratio between any two sides doesn't
          change. Only the <H>angle</H> changes the ratios.
        </Callout>
      </Step>

      <Step kind="reveal" title="SOH CAH TOA">
        <p>
          Because the ratios depend only on the angle, mathematicians gave them names. The sides are named from the angle's point of view:
          <B> opposite</B> faces it, <A>adjacent</A> is next to it, and the <C>hypotenuse</C> is the longest side, across from the right angle.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {(['sin', 'cos', 'tan'] as Ratio[]).map((r) => (
            <div key={r} className="rounded-xl bg-page/70 p-4 text-center">
              <div className="text-2xl font-extrabold text-accent">{r === 'sin' ? 'SOH' : r === 'cos' ? 'CAH' : 'TOA'}</div>
              <div className="mt-1">
                {r} θ = <Frac n={parts[r][0]} d={parts[r][1]} />
              </div>
            </div>
          ))}
        </div>
        <p className="pt-2">Now the tree:</p>
        <Derivation
          lines={[
            { math: <>tan 35° = <Frac n={<B>height</B>} d={<A>20</A>} /></>, note: 'opposite and adjacent, so use TOA' },
            { math: <><B>height</B> = <A>20</A> × tan 35°</>, note: 'multiply both sides by 20' },
            { math: <><B>height</B> ≈ 20 × 0.700 ≈ 14.0 m</>, note: 'tan 35° from a calculator' },
          ]}
        />
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'In a right triangle, the side opposite θ is 3 and the hypotenuse is 5. What is sin θ?',
              choices: [<Frac n={3} d={5} />, <Frac n={4} d={5} />, <Frac n={3} d={4} />, <Frac n={5} d={3} />],
              answer: 0,
              explain: <>SOH: sin θ = <Frac n="opposite" d="hypotenuse" /> = <Frac n={3} d={5} />.</>,
            },
            {
              q: 'You double every side of a right triangle. What happens to tan θ?',
              choices: ['It doubles', 'It halves', 'It stays the same'],
              answer: 2,
              explain: 'Both sides of the ratio double, so the ratio is unchanged.',
            },
            {
              q: 'A ramp is 10 m long and makes a 30° angle with the ground. How high does it go? (sin 30° = 0.5)',
              choices: ['5 m', '8.7 m', '10 m', '20 m'],
              answer: 0,
              explain: 'height = 10 × sin 30° = 5 m.',
              hint: 'The ramp is the hypotenuse; you want the opposite side.',
            },
            {
              q: 'Which ratio uses the adjacent side and the hypotenuse?',
              choices: ['sin', 'cos', 'tan'],
              answer: 1,
              explain: <>CAH: cos θ = <Frac n="adjacent" d="hypotenuse" />.</>,
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
