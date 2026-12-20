import { useState } from 'react'
import { Plane } from '../components/Plane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'

/* Colours: the prize (a win) is side-a (sky), the cost side-b (amber), the expected value (the answer) side-c (green),
   the running average of real plays hi (pink). */

const MAX = 600
const money = (v: number) => `${v < 0 ? '−' : ''}$${Math.abs(v).toFixed(2)}`

function Average({ avgs, ev }: { avgs: number[]; ev: number }) {
  const pts = avgs.map((a, i) => ({ x: i + 1, y: Math.max(-3, Math.min(3, a)) }))
  return (
    <Plane xMin={0} xMax={MAX} yMin={-3} yMax={3} xStep={50} yStep={0.5} xLabelEvery={2} yLabelEvery={2} box={20}
      yLabel={(v) => (v < 0 ? `−$${-v}` : `$${v}`)}>
      {({ X, Y }) => (
        <>
          <line x1={X(0)} x2={X(MAX)} y1={Y(ev)} y2={Y(ev)} stroke="var(--color-side-c)" strokeWidth={2.5} strokeDasharray="7 4" />
          {pts.length > 1 && (
            <polyline points={pts.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')} fill="none" stroke="var(--color-hi)" strokeWidth={2} />
          )}
        </>
      )}
    </Plane>
  )
}

export function ExpectedValue() {
  const [prize, setPrize] = useState(5)
  const [cost, setCost] = useState(1)
  const [total, setTotal] = useState(0)
  const [avgs, setAvgs] = useState<number[]>([])
  const [last, setLast] = useState<number | null>(null)
  const ev = prize / 6 - cost

  const play = (k: number) => {
    let t = total
    const next = [...avgs]
    let face = 0
    for (let i = 0; i < k && next.length < MAX; i++) {
      face = 1 + Math.floor(Math.random() * 6)
      t += (face === 6 ? prize : 0) - cost
      next.push(t / (next.length + 1))
    }
    setTotal(t)
    setAvgs(next)
    setLast(face)
  }
  const reset = () => (setTotal(0), setAvgs([]), setLast(null))
  const n = avgs.length

  return (
    <TopicPage slug="expected-value">
      <Step kind="hook" title="Is this game worth playing?">
        <p>
          A fair at school: pay $1, roll a die, and win $5 if you roll a 6. Some players walk away with money. Is the game good for you or for the fair?
          You can’t tell from one roll. You can tell from what happens on average over many rolls.
        </p>
      </Step>

      <Step kind="play" title="Play the game hundreds of times">
        <Stage visual={<Average avgs={avgs} ev={ev} />}>
          <Slider label={<A>prize for rolling a 6</A>} value={prize} min={0} max={12} onChange={(v) => (setPrize(v), reset())} display={`$${prize}`} color="var(--color-side-a)" />
          <Slider label={<B>cost to play</B>} value={cost} min={0.5} max={3} step={0.5} onChange={(v) => (setCost(v), reset())} display={money(cost)} color="var(--color-side-b)" />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => play(1)}>Play once</Button>
            <Button variant="secondary" onClick={() => play(100)}>Play 100 times</Button>
            <Button variant="secondary" onClick={reset}>Reset</Button>
          </div>
          <Readout>
            <Row label="last roll" value={last ?? '–'} />
            <Row label="plays" value={n} />
            <Row label={<H>your average per play</H>} value={n ? <H>{money(total / n)}</H> : '–'} />
            <Row label={<C>expected value</C>} value={<C>{money(ev)}</C>} />
          </Readout>
          <p className="text-base text-muted">The pink average jumps around at first, then settles on the green line. Change the prize until the game is fair.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="An average you can find before you play">
        <Derivation
          lines={[
            { math: <>600 plays: about 100 sixes and 500 other rolls</>, note: <>a 6 comes up <Frac n="1" d="6" /> of the time</> },
            { math: <>total ≈ 100(<A>5</A> − <B>1</B>) + 500(−<B>1</B>) = 400 − 500 = −100</>, note: 'each win nets the prize minus the cost; each loss loses the cost' },
            { math: <>average ≈ <Frac n="−100" d="600" /> ≈ −$0.17 per play</>, note: 'divide by the number of plays' },
            { math: <>= <Frac n="1" d="6" />(<A>5</A> − <B>1</B>) + <Frac n="5" d="6" />(−<B>1</B>)</>, note: 'the 600 cancels: what is left is each outcome times its probability' },
            { math: <><C>E(X) = x₁P(x₁) + x₂P(x₂) + … = Σ x · P(x)</C></>, note: 'expected value: every outcome, weighted by how often it happens' },
          ]}
        />
        <Callout>
          The game is fair when E(X) = 0. Here that means <Frac n="prize" d="6" /> = cost, so a $1 game should pay $6. Fairs and casinos pay less than
          that on purpose: a negative expected value for you is their profit, a few cents at a time.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'You win $10 with probability 0.2 and $0 otherwise. What is the expected value?', choices: ['$10', '$2', '$5', '$0.20'], answer: 1, explain: '10 × 0.2 + 0 × 0.8 = 2.', hint: 'Multiply each outcome by its probability and add.' },
            { q: 'A game costs $2. You win $8 with probability 0.25. What is the expected value of playing?', choices: ['$0', '$6', '−$2', '$2'], answer: 0, explain: '0.25(8 − 2) + 0.75(−2) = 1.5 − 1.5 = 0: a fair game.', hint: 'A win nets 8 − 2; a loss costs 2.' },
            { q: 'What does a negative expected value mean?', choices: ['You lose every time', 'On average over many plays, you lose money', 'The game is fair', 'You win more often'], answer: 1, explain: 'Individual plays can win, but the long-run average is a loss.' },
            { q: 'For a $1 die game paying on a 6, what prize makes the game fair?', choices: ['$5', '$6', '$1', '$12'], answer: 1, explain: <><Frac n="prize" d="6" /> − 1 = 0 gives prize = $6.</>, hint: 'Set the expected value to 0.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
