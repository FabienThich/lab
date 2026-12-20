import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Step } from '../components/ui'
import { fact, nCr, nPr } from '../lib/math'

const LETTERS = 'ABCDEFG'.split('')
const COLORS = ['bg-side-a', 'bg-side-b', 'bg-side-c', 'bg-hi', 'bg-accent', 'bg-side-a', 'bg-side-b']

function combos(items: string[], r: number): string[][] {
  if (r === 0) return [[]]
  return items.flatMap((x, i) => combos(items.slice(i + 1), r - 1).map((rest) => [x, ...rest]))
}
function perms(items: string[]): string[][] {
  if (items.length <= 1) return [items]
  return items.flatMap((x, i) => perms([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [x, ...rest]))
}

function Chip({ word }: { word: string[] }) {
  return (
    <span className="inline-flex gap-px rounded-md bg-page/80 p-0.5">
      {word.map((l, i) => (
        <span key={i} className={`grid size-5 place-items-center rounded text-[0.7rem] font-bold text-page ${COLORS[LETTERS.indexOf(l)]}`}>{l}</span>
      ))}
    </span>
  )
}

export function PermutationsCombinations() {
  const [n, setN] = useState(5)
  const [r, setR] = useState(3)
  const [mode, setMode] = useState<'arrange' | 'choose'>('arrange')
  const rr = Math.min(r, n)
  const pool = LETTERS.slice(0, n)
  const groups = combos(pool, rr)
  const SHOW = 10

  return (
    <TopicPage slug="permutations-combinations">
      <Step kind="hook" title="Podium or committee?">
        <p>
          Five runners race. How many ways can gold, silver and bronze be handed out? Now five students apply and <em>three</em> join a committee. How
          many committees? It's the same five people and the same three spots, but the answers are very different: <strong>60</strong> and{' '}
          <strong>10</strong>. The difference is whether <strong>order matters</strong>.
        </p>
      </Step>

      <Step kind="play" title="Fill the slots">
        <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(250px,1fr)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-panel-2 p-4">
              {Array.from({ length: rr }, (_, i) => (
                <div key={i} className="text-center">
                  <div className="grid h-16 w-16 place-items-center rounded-xl border-2 border-dashed border-accent text-2xl font-bold text-accent">{n - i}</div>
                  <div className="mt-1 text-xs text-muted">{['1st', '2nd', '3rd', '4th', '5th'][i]} pick</div>
                </div>
              ))}
              <div className="pb-6 text-xl">
                = {Array.from({ length: rr }, (_, i) => n - i).join(' × ')} = <strong className="text-side-c">{nPr(n, rr)}</strong>
              </div>
            </div>
            <div className="max-h-96 overflow-auto rounded-xl border border-line bg-panel-2 p-3">
              {groups.slice(0, SHOW).map((g) => (
                <div key={g.join('')} className="flex flex-wrap items-center gap-1.5 border-b border-line/50 py-1.5 last:border-0">
                  {mode === 'arrange' ? perms(g).map((p) => <Chip key={p.join('')} word={p} />) : <Chip word={g} />}
                  {mode === 'arrange' && <span className="ml-auto text-xs text-muted">{fact(rr)} orders of {'{'}{g.join(', ')}{'}'}</span>}
                </div>
              ))}
              {groups.length > SHOW && <div className="pt-2 text-sm text-muted">… and {groups.length - SHOW} more rows</div>}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'arrange', label: 'Order matters' },
                { value: 'choose', label: "Order doesn't" },
              ]}
            />
            <Slider label="n: items to pick from" value={n} min={3} max={7} onChange={setN} />
            <Slider label="r: spots to fill" value={rr} min={1} max={Math.min(n, 4)} onChange={setR} />
            <Readout>
              <Row label={<A>arrangements ₙPᵣ</A>} value={nPr(n, rr)} />
              <Row label={<B>orders of each group (r!)</B>} value={fact(rr)} />
              <Row label={<C>groups ₙCᵣ</C>} value={nCr(n, rr)} />
            </Readout>
            <Hint>
              Each row holds one group. With order mattering, every group shows up <B>r! = {fact(rr)}</B> times, once for each way to line it up.
              Switch to "Order doesn't" and each row collapses to one.
            </Hint>
          </div>
        </div>
      </Step>

      <Step kind="reveal" title="The formulas from the slots">
        <h3 className="font-semibold">Permutations: order matters</h3>
        <Derivation
          lines={[
            { math: <>ₙPᵣ = n × (n − 1) × … × (n − r + 1)</>, note: 'each pick has one fewer option than the last' },
            { math: <>ₙPᵣ = <Frac n={<>n × (n − 1) × … × 1</>} d={<>(n − r) × … × 1</>} /></>, note: 'multiply and divide by the missing factors' },
            { math: <>ₙPᵣ = <Frac n="n!" d="(n − r)!" /></>, note: 'n! means n × (n − 1) × … × 1' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Combinations: order doesn't matter</h3>
        <Derivation
          lines={[
            { math: <>each group is counted r! times in ₙPᵣ</>, note: 'its r items can be lined up in r! orders' },
            { math: <>ₙCᵣ = <Frac n="ₙPᵣ" d="r!" /></>, note: 'divide out the repeats' },
            { math: <>ₙCᵣ = <Frac n="n!" d="r!(n − r)!" /></>, note: 'these are the numbers in Pascal’s triangle!' },
          ]}
        />
        <Callout>
          Why is <H>0! = 1</H>? Arranging all n items gives n!, and the formula says <Eq>ₙPₙ = <Frac n="n!" d="0!" /></Eq>. That only works if 0! = 1.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A lock uses 3 different digits from 0–9, in order. How many codes?', choices: ['120', '720', '1000', '30'], answer: 1, explain: '10 × 9 × 8 = 720 (order matters: ₁₀P₃).' },
            { q: 'Choose 2 pizza toppings from 6. How many choices?', choices: ['12', '15', '30', '36'], answer: 1, explain: <>₆C₂ = <Frac n={<>6 × 5</>} d={2} /> = 15.</>, hint: 'Pepperoni + mushroom is the same pizza as mushroom + pepperoni.' },
            { q: 'Why is ₙCᵣ always smaller than or equal to ₙPᵣ?', choices: ['It divides by r!', 'It uses fewer items', 'It allows repeats'], answer: 0, explain: 'Each group of r items is one combination but r! permutations.' },
            { q: 'How many ways can 5 books be arranged on a shelf?', choices: ['25', '60', '120', '3125'], answer: 2, explain: '5! = 5 × 4 × 3 × 2 × 1 = 120.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
