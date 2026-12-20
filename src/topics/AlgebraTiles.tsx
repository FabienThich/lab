import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Eq, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { signed } from '../lib/math'

const XL = 110 // length of "x"
const UL = 26 // length of 1
const O = { x: 60, y: 50 }

function TileRect({ p, q }: { p: number; q: number }) {
  const tiles = []
  const edge = 'var(--color-panel-2)'
  tiles.push(<rect key="x2" x={O.x} y={O.y} width={XL} height={XL} fill="var(--color-side-a)" fillOpacity={0.85} stroke={edge} strokeWidth={2} />)
  tiles.push(<text key="x2t" x={O.x + XL / 2} y={O.y + XL / 2 + 8} textAnchor="middle" fontSize={22} fontWeight={700} fill="var(--color-page)" className="math">x²</text>)
  for (let i = 0; i < p; i++)
    tiles.push(<rect key={`r${i}`} x={O.x + XL + i * UL} y={O.y} width={UL} height={XL} fill="var(--color-side-c)" fillOpacity={0.85} stroke={edge} strokeWidth={2} />)
  for (let j = 0; j < q; j++)
    tiles.push(<rect key={`b${j}`} x={O.x} y={O.y + XL + j * UL} width={XL} height={UL} fill="var(--color-side-c)" fillOpacity={0.85} stroke={edge} strokeWidth={2} />)
  for (let i = 0; i < p; i++)
    for (let j = 0; j < q; j++)
      tiles.push(<rect key={`u${i}-${j}`} x={O.x + XL + i * UL} y={O.y + XL + j * UL} width={UL} height={UL} fill="var(--color-side-b)" stroke={edge} strokeWidth={2} />)

  const W = XL + p * UL
  const Hh = XL + q * UL
  return (
    <svg viewBox="0 0 340 340">
      {/* dimension labels */}
      <g fontSize={16} fontWeight={700} textAnchor="middle" className="math">
        <text x={O.x + XL / 2} y={O.y - 12} fill="var(--color-ink)">x</text>
        {p > 0 && <text x={O.x + XL + (p * UL) / 2} y={O.y - 12} fill="var(--color-side-b)">+{p}</text>}
        <text x={O.x - 16} y={O.y + XL / 2 + 5} fill="var(--color-ink)">x</text>
        {q > 0 && <text x={O.x - 20} y={O.y + XL + (q * UL) / 2 + 5} fill="var(--color-side-b)">+{q}</text>}
      </g>
      <line x1={O.x} y1={O.y - 4} x2={O.x + W} y2={O.y - 4} stroke="var(--color-muted)" />
      <line x1={O.x - 4} y1={O.y} x2={O.x - 4} y2={O.y + Hh} stroke="var(--color-muted)" />
      {tiles}
    </svg>
  )
}

const PUZZLES: [number, number][] = [
  [5, 6], [7, 12], [6, 8], [8, 15], [4, 4], [9, 20], [7, 10], [6, 9], [9, 14], [8, 12], [5, 4], [10, 21],
]

function trinomial(b: number, c: number) {
  return `x² ${b ? `+ ${b === 1 ? '' : b}x ` : ''}${c ? `+ ${c}` : ''}`
}

function BoxMethod() {
  const [p, setP] = useState(3)
  const [q, setQ] = useState(-5)
  const cell = 'border border-line px-3 py-2 text-center math italic text-lg'
  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <div className="space-y-3">
        <Slider label={<>first number</>} value={p} min={-6} max={6} onChange={setP} display={signed(p)} color="var(--color-side-b)" />
        <Slider label={<>second number</>} value={q} min={-6} max={6} onChange={setQ} display={signed(q)} color="var(--color-side-b)" />
        <Eq big>
          (x {signed(p)})(x {signed(q)}) = x² {signed(p + q)}x {signed(p * q)}
        </Eq>
      </div>
      <table className="mx-auto border-collapse">
        <tbody>
          <tr>
            <td className={`${cell} border-0`}>×</td>
            <td className={`${cell} text-ink`}>x</td>
            <td className={`${cell} text-side-b`}>{signed(p)}</td>
          </tr>
          <tr>
            <td className={`${cell} text-ink`}>x</td>
            <td className={`${cell} bg-side-a/20 text-side-a`}>x²</td>
            <td className={`${cell} bg-side-c/20 text-side-c`}>{p < 0 ? '−' : ''}{Math.abs(p)}x</td>
          </tr>
          <tr>
            <td className={`${cell} text-side-b`}>{signed(q)}</td>
            <td className={`${cell} bg-side-c/20 text-side-c`}>{q < 0 ? '−' : ''}{Math.abs(q)}x</td>
            <td className={`${cell} bg-side-b/20 text-side-b`}>{p * q < 0 ? '−' : ''}{Math.abs(p * q)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function AlgebraTiles() {
  const [mode, setMode] = useState<'expand' | 'factor'>('expand')
  const [p, setP] = useState(3)
  const [q, setQ] = useState(2)
  const [puzzle, setPuzzle] = useState(0)
  const [tb, tc] = PUZZLES[puzzle]
  const solved = mode === 'factor' && p + q === tb && p * q === tc

  return (
    <TopicPage slug="algebra-tiles">
      <Step kind="hook" title="Multiplication is area">
        <p>
          A 3 × 4 rectangle has area 12. So what's the area of a rectangle that is <Eq>x + 3</Eq> wide and <Eq>x + 2</Eq> tall?
          If you can find that, you can expand <Eq>(x + 3)(x + 2)</Eq> without memorizing any rules.
        </p>
      </Step>

      <Step kind="play" title="Build the rectangle">
        <Stage visual={<TileRect p={p} q={q} />}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'expand', label: 'Expand' },
              { value: 'factor', label: 'Factor (puzzle)' },
            ]}
          />
          {mode === 'factor' && (
            <div className="rounded-xl border border-hi/40 bg-hi/10 p-3">
              <div className="text-sm text-muted">Make a rectangle from exactly these tiles:</div>
              <Eq big>{trinomial(tb, tc)}</Eq>
              <div className="text-center text-sm">
                1 <A>x²</A> tile, {tb} <C>x</C> tiles, {tc} <B>unit</B> tiles
              </div>
            </div>
          )}
          <Slider label={<>width: x + <B>{p}</B></>} value={p} min={0} max={6} onChange={setP} color="var(--color-side-b)" />
          <Slider label={<>height: x + <B>{q}</B></>} value={q} min={0} max={6} onChange={setQ} color="var(--color-side-b)" />
          <Readout>
            <Row label={<A>x² tiles</A>} value={1} />
            <Row label={<C>x tiles</C>} value={<>{p} + {q} = {p + q}{mode === 'factor' && (p + q === tb ? ' ✓' : ` (need ${tb})`)}</>} />
            <Row label={<B>unit tiles</B>} value={<>{p} × {q} = {p * q}{mode === 'factor' && (p * q === tc ? ' ✓' : ` (need ${tc})`)}</>} />
          </Readout>
          {mode === 'expand' ? (
            <Eq big>
              (x + {p})(x + {q}) = {trinomial(p + q, p * q)}
            </Eq>
          ) : solved ? (
            <Callout>
              <strong>Solved!</strong> <Eq>{trinomial(tb, tc)} = (x + {p})(x + {q})</Eq>
              <div className="mt-2">
                <Button variant="secondary" onClick={() => setPuzzle((puzzle + 1) % PUZZLES.length)}>Next puzzle →</Button>
              </div>
            </Callout>
          ) : (
            <Hint>Change the width and height until every tile fits exactly.</Hint>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="The pattern hiding in the rectangle">
        <p>Look at where each kind of tile comes from:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            The <C>x tiles</C> are the two strips along the edges: <B>p</B> of them plus <B>q</B> of them. That's <strong>p + q</strong>.
          </li>
          <li>
            The <B>unit tiles</B> fill the corner, a <B>p</B> by <B>q</B> block. That's <strong>p × q</strong>.
          </li>
        </ul>
        <Eq big>
          (x + p)(x + q) = x² + <span className="text-side-c">(p + q)</span>x + <span className="text-side-b">pq</span>
        </Eq>
        <Callout>
          So to <strong>factor</strong> <Eq>x² + bx + c</Eq>, look for two numbers that <strong>multiply to c</strong> (the corner) and{' '}
          <strong>add to b</strong> (the strips). That rule is just the rectangle, written in words.
        </Callout>
        <h3 className="pt-3 font-semibold">Negative numbers? Use the box method</h3>
        <p className="text-muted">
          Tiles get tricky with negatives, but the same rectangle idea works as a table. Each cell is width × height.
        </p>
        <BoxMethod />
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: <>Expand <Eq>(x + 4)(x + 5)</Eq></>,
              choices: ['x² + 9x + 20', 'x² + 20x + 9', 'x² + 9x + 9', 'x² + 20'],
              answer: 0,
              explain: 'Strips: 4 + 5 = 9. Corner: 4 × 5 = 20.',
            },
            {
              q: <>Factor <Eq>x² + 8x + 12</Eq></>,
              choices: ['(x + 3)(x + 4)', '(x + 2)(x + 6)', '(x + 1)(x + 12)', '(x + 8)(x + 12)'],
              answer: 1,
              explain: '2 × 6 = 12 and 2 + 6 = 8.',
              hint: 'Which pair multiplies to 12 and adds to 8?',
            },
            {
              q: <>Factor <Eq>x² − x − 6</Eq></>,
              choices: ['(x − 3)(x + 2)', '(x + 3)(x − 2)', '(x − 6)(x + 1)', '(x − 1)(x − 6)'],
              answer: 0,
              explain: '−3 × 2 = −6 and −3 + 2 = −1.',
              hint: 'You need a product of −6 and a sum of −1.',
            },
            {
              q: <>Is <Eq>(x + 3)² = x² + 9</Eq>?</>,
              choices: ['Yes', 'No'],
              answer: 1,
              explain: 'The rectangle has two strips of 3x too: (x + 3)² = x² + 6x + 9.',
              hint: 'Build it with width x + 3 and height x + 3. Count the green tiles.',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
