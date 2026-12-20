import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { B, Button, C, Callout, Derivation, Frac, H, Hint, Readout, Row, Segmented, Stage, Step } from '../components/ui'

type Phase = 'pick' | 'decide' | 'done'
type Tally = { stayW: number; stayN: number; switchW: number; switchN: number }
const EMPTY: Tally = { stayW: 0, stayN: 0, switchW: 0, switchN: 0 }

function Door({ n, open, car, picked, onClick, small }: { n: number; open: boolean; car: boolean; picked: boolean; onClick?: () => void; small: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`relative grid cursor-pointer place-items-center rounded-t-xl border-4 font-bold transition disabled:cursor-default ${
        small ? 'h-20 w-12 text-sm' : 'h-36 w-24 text-2xl'
      } ${picked ? 'border-accent' : 'border-line'} ${open ? (car ? 'bg-side-c/25' : 'bg-page') : 'bg-side-b/80 text-page hover:brightness-110'}`}
    >
      {open ? <span className={small ? 'text-xl' : 'text-4xl'}>{car ? '🚗' : '🐐'}</span> : n}
      {picked && <span className="absolute -bottom-6 text-xs font-semibold text-accent">your pick</span>}
    </button>
  )
}

export function MontyHall() {
  const [doors, setDoors] = useState<3 | 10>(3)
  const [car, setCar] = useState(() => Math.floor(Math.random() * 3))
  const [pick, setPick] = useState<number | null>(null)
  const [left, setLeft] = useState<number | null>(null) // the one other door the host leaves closed
  const [final, setFinal] = useState<number | null>(null)
  const [tally, setTally] = useState<Tally>(EMPTY)

  const phase: Phase = pick === null ? 'pick' : final === null ? 'decide' : 'done'

  const newGame = (d = doors) => {
    setCar(Math.floor(Math.random() * d))
    setPick(null)
    setLeft(null)
    setFinal(null)
  }
  const choose = (i: number) => {
    setPick(i)
    // The host opens every other door except one, never revealing the car.
    let keep = car
    if (i === car) {
      keep = Math.floor(Math.random() * (doors - 1))
      if (keep >= i) keep++
    }
    setLeft(keep)
  }
  const decide = (switched: boolean) => {
    const f = switched ? left! : pick!
    setFinal(f)
    const win = f === car
    setTally((t) =>
      switched ? { ...t, switchN: t.switchN + 1, switchW: t.switchW + (win ? 1 : 0) } : { ...t, stayN: t.stayN + 1, stayW: t.stayW + (win ? 1 : 0) },
    )
  }
  const simulate = () => {
    const t = { ...tally }
    for (let g = 0; g < 1000; g++) {
      const c = Math.floor(Math.random() * doors)
      const p = Math.floor(Math.random() * doors)
      t.stayN++
      t.switchN++
      if (p === c) t.stayW++
      else t.switchW++ // switching wins exactly when the first pick was wrong
    }
    setTally(t)
  }

  const pct = (w: number, n: number) => (n ? `${w} of ${n} = ${Math.round((100 * w) / n)}%` : '–')
  const isOpen = (i: number) => phase === 'done' || (phase === 'decide' && i !== pick && i !== left)

  return (
    <TopicPage slug="monty-hall">
      <Step kind="hook" title="Three doors, one car">
        <p>
          On a game show, a car is behind one of three doors and goats are behind the other two. You pick a door. The host, who <em>knows</em> where
          the car is, opens a different door to show a goat. Then he asks: <strong>do you want to switch?</strong> Most people say it doesn't matter.
          It does, a lot.
        </p>
      </Step>

      <Step kind="play" title="Play the game">
        <Stage
          visual={
            <div className="flex min-h-72 flex-col items-center justify-center gap-10 p-6">
              <div className={`flex flex-wrap justify-center ${doors === 3 ? 'gap-6' : 'gap-2'}`}>
                {Array.from({ length: doors }, (_, i) => (
                  <Door
                    key={i}
                    n={i + 1}
                    small={doors === 10}
                    open={isOpen(i)}
                    car={i === car}
                    picked={i === (final ?? pick)}
                    onClick={phase === 'pick' ? () => choose(i) : undefined}
                  />
                ))}
              </div>
              <div className="text-center text-lg">
                {phase === 'pick' && 'Pick a door.'}
                {phase === 'decide' && (
                  <div className="flex flex-col items-center gap-3">
                    <span>
                      The host opened {doors === 3 ? 'a door' : `${doors - 2} doors`} with a goat. Stay with door {pick! + 1}, or switch to door {left! + 1}?
                    </span>
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => decide(false)}>Stay</Button>
                      <Button onClick={() => decide(true)}>Switch</Button>
                    </div>
                  </div>
                )}
                {phase === 'done' && (
                  <div className="flex flex-col items-center gap-3">
                    <span className={final === car ? 'font-bold text-good' : 'font-bold text-bad'}>{final === car ? 'You won the car!' : 'A goat. Better luck next time.'}</span>
                    <Button onClick={() => newGame()}>Play again</Button>
                  </div>
                )}
              </div>
            </div>
          }
        >
          <Segmented
            value={String(doors) as '3' | '10'}
            onChange={(v) => {
              const d = Number(v) as 3 | 10
              setDoors(d)
              setTally(EMPTY)
              newGame(d)
            }}
            options={[
              { value: '3', label: '3 doors' },
              { value: '10', label: '10 doors' },
            ]}
          />
          <Readout>
            <Row label={<B>stayed and won</B>} value={pct(tally.stayW, tally.stayN)} />
            <Row label={<C>switched and won</C>} value={pct(tally.switchW, tally.switchN)} />
          </Readout>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={simulate}>Play 1,000 of each</Button>
            <Button variant="secondary" onClick={() => setTally(EMPTY)}>↺</Button>
          </div>
          <Hint>Play a few rounds both ways, then let the computer play 1,000 games of each. Try 10 doors: switching feels much more obvious there.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why switching wins">
        <p>Everything depends on your <strong>first</strong> pick. The host's goat-reveal can't change whether that pick was right.</p>
        <div className="overflow-x-auto">
          <table className="mx-auto border-collapse text-center">
            <thead>
              <tr className="text-muted">
                <th className="border border-line px-3 py-2">car is behind</th>
                <th className="border border-line px-3 py-2">you picked</th>
                <th className="border border-line px-3 py-2">host opens</th>
                <th className="border border-line px-3 py-2"><B>stay</B></th>
                <th className="border border-line px-3 py-2"><C>switch</C></th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3].map((c) => (
                <tr key={c}>
                  <td className="border border-line px-3 py-2">door {c}</td>
                  <td className="border border-line px-3 py-2">door 1</td>
                  <td className="border border-line px-3 py-2">{c === 1 ? 'door 2 or 3' : `door ${5 - c}`}</td>
                  <td className="border border-line px-3 py-2">{c === 1 ? '🚗 win' : '🐐 lose'}</td>
                  <td className="border border-line px-3 py-2">{c === 1 ? '🐐 lose' : '🚗 win'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Derivation
          lines={[
            { math: <>P(first pick is right) = <Frac n={1} d={3} /></>, note: 'one car, three equally likely doors' },
            { math: <>P(<B>stay</B> wins) = P(first pick right) = <Frac n={1} d={3} /></>, note: 'staying only wins if you were right all along' },
            { math: <>P(<C>switch</C> wins) = P(first pick wrong) = 1 − <Frac n={1} d={3} /> = <Frac n={2} d={3} /></>, note: 'if you were wrong, the host was forced to leave the car closed' },
            { math: <>with n doors: P(<C>switch</C> wins) = <Frac n="n − 1" d="n" /></>, note: '10 doors: switching wins 9 times out of 10' },
          ]}
        />
        <Callout>
          The key is that the host <H>isn't random</H>. He must avoid the car, so the door he leaves closed carries all the probability of the doors you
          didn't pick.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'With 3 doors, how often does switching win?', choices: [<Frac n={1} d={3} />, <Frac n={1} d={2} />, <Frac n={2} d={3} />, '100%'], answer: 2, explain: 'Switching wins whenever your first pick was wrong, which happens 2 times in 3.' },
            { q: 'With 100 doors (host opens 98 goats), how often does staying win?', choices: [<Frac n={1} d={100} />, <Frac n={1} d={2} />, <Frac n={99} d={100} />], answer: 0, explain: 'Staying wins only if your first pick was right: 1 in 100.' },
            { q: 'Suppose the host opens a door at random and it happens to show a goat. Now what?', choices: ['Switching still wins 2 of 3', 'It really is 50/50', 'Staying wins 2 of 3'], answer: 1, explain: 'A random host gives no information, so the two closed doors are equally likely. The host’s knowledge is what makes switching better.', hint: 'The whole trick relies on the host avoiding the car on purpose.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
