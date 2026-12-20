import { useState, type ReactNode } from 'react'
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

/* ---------- expand, then match each part to standard form (one step at a time) ---------- */
type Tone = 'a' | 'b' | 'c' | 'hi' | 'ink'
const TONE: Record<Tone, string> = {
  a: 'border-side-a/70 bg-side-a/10 text-side-a',
  b: 'border-side-b/70 bg-side-b/10 text-side-b',
  c: 'border-side-c/70 bg-side-c/10 text-side-c',
  hi: 'border-hi/70 bg-hi/10 text-hi',
  ink: 'border-line bg-panel text-ink',
}
const Pill = ({ tone, children, delay = 0 }: { tone: Tone; children: ReactNode; delay?: number }) => (
  <span className={`anim-pop math inline-block rounded-lg border-2 px-2.5 py-1 text-xl font-semibold ${TONE[tone]}`} style={{ animationDelay: `${delay}s` }}>
    {children}
  </span>
)
const Arrow = ({ delay = 0 }: { delay?: number }) => (
  <span className="anim-pop block text-2xl text-muted" style={{ animationDelay: `${delay}s` }} aria-hidden>
    ↓
  </span>
)
const Cols = ({ children }: { children: ReactNode }) => <div className="inline-grid grid-cols-[repeat(3,auto)] items-center justify-items-center gap-x-6 gap-y-1">{children}</div>
const Label = ({ children }: { children: ReactNode }) => <div className="mb-1 text-xs font-bold tracking-wider text-muted uppercase">{children}</div>

type Form = 'simple' | 'leading' | 'two'
const STEPS: Record<Form, number> = { simple: 5, leading: 7, two: 7 }

function MatchForm() {
  const [form, setForm] = useState<Form>('simple')
  const [stage, setStage] = useState(1)
  const [n, setN] = useState(3)
  const [m, setM] = useState(4)
  const last = STEPS[form]
  const pick = (f: Form) => {
    setForm(f)
    setStage(1)
  }
  const show = (k: number) => stage >= k

  return (
    <div className="rounded-xl border border-line bg-panel-2 p-4 sm:p-5">
      <Segmented
        value={form}
        onChange={pick}
        options={[
          { value: 'simple', label: '(x + n)(x + m)' },
          { value: 'leading', label: '(px + q)(rx + s)' },
          { value: 'two', label: '(px + qy)(rx + sy)' },
        ]}
      />

      <div key={form} className="mt-5 space-y-5">
        {form === 'simple' && (
          <>
            <div className="anim-rise">
              <Label>Start</Label>
              <div className="math text-2xl">(x + <B>n</B>)(x + <B>m</B>)</div>
            </div>
            {show(2) && (
              <div className="anim-rise">
                <Label>Multiply every term by every term</Label>
                <div className="math text-2xl">
                  x² + <span className="text-side-c">mx + nx</span> + <B>nm</B>
                </div>
              </div>
            )}
            {show(3) && (
              <div className="anim-rise">
                <Label>Collect the x terms, then match to standard form</Label>
                <Cols>
                  <Pill tone="a">x²</Pill>
                  <Pill tone="c" delay={0.1}>(n + m)x</Pill>
                  <Pill tone="b" delay={0.2}>nm</Pill>
                  <Arrow delay={0.35} />
                  <Arrow delay={0.45} />
                  <Arrow delay={0.55} />
                  <Pill tone="a" delay={0.6}>x²</Pill>
                  <Pill tone="c" delay={0.7}>bx</Pill>
                  <Pill tone="b" delay={0.8}>c</Pill>
                </Cols>
              </div>
            )}
            {show(4) && (
              <div className="anim-rise flex flex-wrap items-center gap-3">
                <Pill tone="c">b = n + m</Pill>
                <Pill tone="b" delay={0.15}>c = n × m</Pill>
                <span className="text-lg">
                  So look for two numbers that <strong className="text-side-b">multiply to c</strong> and <strong className="text-side-c">add to b</strong>.
                </span>
              </div>
            )}
            {show(5) && (
              <div className="anim-rise space-y-3 rounded-lg border border-line p-3">
                <Label>Try it: pick n and m</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Slider label={<B>n</B>} value={n} min={1} max={9} onChange={setN} color="var(--color-side-b)" />
                  <Slider label={<B>m</B>} value={m} min={1} max={9} onChange={setM} color="var(--color-side-b)" />
                </div>
                <div className="math text-2xl">
                  (x + {n})(x + {m}) = x² + <span className="text-side-c">{n + m}</span>x + <B>{n * m}</B>
                </div>
                <div className="text-muted">
                  <span className="text-side-c">{n} + {m} = {n + m}</span> and <span className="text-side-b">{n} × {m} = {n * m}</span>
                </div>
              </div>
            )}
          </>
        )}

        {form !== 'simple' && <LeadingProof y={form === 'two'} show={show} />}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {stage < last ? (
          <>
            <Button onClick={() => setStage(stage + 1)}>Next step →</Button>
            <Button variant="secondary" onClick={() => setStage(last)}>Show all</Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => setStage(1)}>Start over</Button>
        )}
      </div>
    </div>
  )
}

/**
 * (px + q)(rx + s), or with y: (px + qy)(rx + sy). Expanding splits the middle term into two pieces, ps and qr. Those
 * pieces add to b and multiply to (ps)(qr) = (pr)(qs) = ac. So to factor, find two numbers that add to b and multiply to
 * ac: they ARE ps and qr, and splitting bx into them and grouping in pairs runs the expansion backwards.
 */
function LeadingProof({ y, show }: { y: boolean; show: (k: number) => boolean }) {
  const Y = (t: string) => (y ? t : '') // the y that rides along in the two-variable version
  const mid = y ? 'xy' : 'x'
  const end = y ? 'y²' : ''
  const one = y ? 'y' : '1'
  return (
    <>
      <div className="anim-rise">
        <Label>Start</Label>
        <div className="math text-2xl">(<A>p</A>x + <B>q</B>{Y('y')})(<A>r</A>x + <B>s</B>{Y('y')})</div>
        <p className="mt-1 text-sm text-muted">
          p and r are the numbers in front of x; q and s are the {y ? 'numbers in front of y' : 'constants'}. Goal: see why factoring {y ? 'ax² + bxy + cy²' : 'ax² + bx + c'} means finding two numbers that add to b and multiply to ac.
        </p>
      </div>
      {show(2) && (
        <div className="anim-rise">
          <Label>1. Expand: the middle term comes out already split into two pieces</Label>
          <div className="math text-2xl">
            <A>pr</A>x² + <span className="text-side-c">ps{mid} + qr{mid}</span> + <B>qs</B>{end}
          </div>
        </div>
      )}
      {show(3) && (
        <div className="anim-rise">
          <Label>Match to standard form</Label>
          <Cols>
            <Pill tone="a">prx²</Pill>
            <Pill tone="c" delay={0.1}>(ps + qr){mid}</Pill>
            <Pill tone="b" delay={0.2}>qs{end}</Pill>
            <Arrow delay={0.35} />
            <Arrow delay={0.45} />
            <Arrow delay={0.55} />
            <Pill tone="a" delay={0.6}>ax²</Pill>
            <Pill tone="c" delay={0.7}>b{mid}</Pill>
            <Pill tone="b" delay={0.8}>c{end}</Pill>
          </Cols>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Pill tone="a">a = pr</Pill>
            <Pill tone="c" delay={0.1}>b = ps + qr</Pill>
            <Pill tone="b" delay={0.2}>c = qs</Pill>
          </div>
        </div>
      )}
      {show(4) && (
        <div className="anim-rise space-y-2">
          <Label>2. The two pieces, ps and qr, are the two numbers</Label>
          <div className="flex flex-wrap items-center gap-3">
            <Pill tone="c">ps + qr = b</Pill>
            <Pill tone="hi" delay={0.15}>(pr)(qs) = ac</Pill>
          </div>
          <p className="text-lg">
            They <strong className="text-side-c">add to b</strong>. Multiply them and the same four letters regroup into (pr)(qs): they <strong className="text-hi">multiply to ac</strong>.
            So the two numbers you look for are exactly the two pieces the middle term was made from.
          </p>
        </div>
      )}
      {show(5) && (
        <div className="anim-rise space-y-2">
          <Label>3. Grouping runs the expansion backwards</Label>
          <div className="math text-xl">
            <A>pr</A>x² + <span className="text-side-c">ps{mid} + qr{mid}</span> + <B>qs</B>{end}
          </div>
          <div className="math text-xl">
            = px(rx + s{Y('y')}) + q{Y('y')}(rx + s{Y('y')}) = <span className="text-side-c">(px + q{Y('y')})(rx + s{Y('y')})</span>
          </div>
          <p className="text-lg">Split b{mid} into those two pieces and you are back at step 1, so grouping in pairs must give the brackets back.</p>
        </div>
      )}
      {show(6) && (
        <div className="anim-rise space-y-2">
          <Label>4. When a = 1 (p = r = 1)</Label>
          <p className="text-lg">
            The pieces are just s and q: they add to b and multiply to qs = c. That is the rule on the first tab: two numbers that <strong className="text-side-b">multiply to c</strong> and <strong className="text-side-c">add to b</strong>. It is the same rule, since ac = c when a = 1.
          </p>
        </div>
      )}
      {show(7) && (
        <div className="anim-rise space-y-1 rounded-lg border border-line p-3">
          <Label>Example: 6x² + 7{mid} + 2{end}</Label>
          <div className="math text-xl">
            a = 6, b = 7, c = 2: &nbsp;<span className="text-hi">ac = 12 = 3 × 4</span>, &nbsp;<span className="text-side-c">3 + 4 = 7</span>
          </div>
          <div className="math text-xl">
            6x² + 3{mid} + 4{mid} + 2{end} = 3x(2x + {one}) + 2{Y('y')}(2x + {one}) = (3x + 2{Y('y')})(2x + {one})
          </div>
          <div className="text-sm text-muted">
            split 7{mid} into 3{mid} + 4{mid}, then group in pairs. Check: p = 3, q = 2, r = 2, s = 1 gives the pieces ps = 3 and qr = 4.
          </div>
        </div>
      )}
    </>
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
        <h3 className="pt-3 font-semibold">The same rule, with algebra</h3>
        <p>Expand the brackets one step at a time, then line each part up with standard form.</p>
        <MatchForm />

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
