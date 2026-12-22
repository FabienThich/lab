import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Handle, Par, Readout, Row, Segmented, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num } from '../lib/math'

/* Colours: the first reading is side-a (sky), the second side-b (amber), how many times stronger (the answer) side-c
   (green), the exponent hi (pink). */

type ScaleId = 'quake' | 'sound' | 'ph'
type Scale = {
  name: string
  /** what one reading is called, and its unit */
  reading: (v: number) => string
  max: number
  snap: number
  /** scale units for each ×10, with a minus sign when bigger readings mean less (pH) */
  per: number
  /** the exponent of 10 at reading 0 */
  zero: number
  quantity: string
  stronger: string
  marks: [number, string][]
  start: [number, number]
}
const SCALES: Record<ScaleId, Scale> = {
  quake: {
    name: 'Earthquakes', reading: (v) => `magnitude ${num(v)}`, max: 10, snap: 0.1, per: 1, zero: 0, quantity: 'shaking, compared with I₀',
    stronger: 'times the shaking', marks: [[3, 'barely felt'], [6, 'damage'], [9, 'devastating']], start: [5, 7],
  },
  sound: {
    name: 'Sound', reading: (v) => `${num(v)} dB`, max: 140, snap: 1, per: 10, zero: -12, quantity: 'sound intensity in W/m²',
    stronger: 'times the intensity', marks: [[30, 'whisper'], [60, 'talking'], [110, 'rock concert']], start: [60, 90],
  },
  ph: {
    name: 'pH', reading: (v) => `pH ${num(v)}`, max: 14, snap: 0.1, per: -1, zero: 0, quantity: 'hydrogen ions in mol/L',
    stronger: 'times as acidic', marks: [[2, 'lemon juice'], [7, 'pure water'], [13, 'bleach']], start: [5, 2],
  },
}
const SUP: Record<string, string> = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
const ten = (n: number) => `10${String(n).split('').map((c) => SUP[c]).join('')}`
/** a "how many times" number: decimals when small, spaced thousands when large, a power of ten when huge */
function times(r: number): string {
  if (r < 100) return num(r, 1)
  if (r < 1e4) return num(Number(r.toPrecision(3)))
  if (r < 1e7) return Number(r.toPrecision(3)).toLocaleString('en-CA').replaceAll(',', ' ')
  const [m, e] = r.toExponential(1).split('e')
  return `${m} × ${ten(Number(e))}`
}

function Ruler({ s, a, b, setA, setB }: { s: Scale; a: number; b: number; setA: (v: number) => void; setB: (v: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const L = 34, W = 492, axis = 96
  const X = (v: number) => L + (v / s.max) * W
  const at = (px: number) => clamp(Math.round((((px - L) / W) * s.max) / s.snap) * s.snap, 0, s.max)
  const dragA = useSvgDrag(svgRef, (p) => setA(at(p.x)))
  const dragB = useSvgDrag(svgRef, (p) => setB(at(p.x)))
  const step = Math.abs(s.per)
  const ticks = Array.from({ length: Math.round(s.max / step) + 1 }, (_, i) => i * step)
  const every = ticks.length > 11 ? 2 : 1
  const exp = (v: number) => s.zero + v / s.per
  const top = Math.max(exp(a), exp(b))
  const bar = (v: number) => 10 ** (exp(v) - top) * W
  return (
    <svg ref={svgRef} viewBox="0 0 560 330">
      {s.marks.map(([v, t]) => (
        <g key={v}>
          <text x={X(v)} y={28} textAnchor="middle" fontSize={15} fill="var(--color-muted)">{t}</text>
          <line x1={X(v)} x2={X(v)} y1={34} y2={axis - 26} stroke="var(--color-line)" strokeDasharray="3 3" />
        </g>
      ))}
      <line x1={L} x2={L + W} y1={axis} y2={axis} stroke="var(--color-ink)" strokeWidth={2} />
      {ticks.map((v, i) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={axis - 7} y2={axis + 7} stroke="var(--color-ink)" />
          {i % every === 0 && (
            <>
              <text x={X(v)} y={axis + 27} textAnchor="middle" fontSize={15} fill="var(--color-ink)">{num(v)}</text>
              <text x={X(v)} y={axis + 50} textAnchor="middle" fontSize={15} fill="var(--color-hi)">{ten(exp(v))}</text>
            </>
          )}
        </g>
      ))}
      <text x={280} y={axis + 74} textAnchor="middle" fontSize={14} fill="var(--color-hi)">{s.quantity}: one tick over is 10 times more or less</text>
      <Handle x={X(a)} y={axis} size={8} color="var(--color-side-a)" onPointerDown={dragA} label="A" />
      <Handle x={X(b)} y={axis} size={8} color="var(--color-side-b)" onPointerDown={dragB} label="B" />

      <text x={L} y={212} fontSize={15} fill="var(--color-muted)">the same two, drawn to size:</text>
      <text x={L - 8} y={242} textAnchor="end" fontSize={16} fontWeight={700} fill="var(--color-side-a)">A</text>
      <rect x={L} y={224} width={Math.max(0.8, bar(a))} height={26} rx={Math.min(4, bar(a) / 2)} fill="var(--color-side-a)" />
      <text x={L - 8} y={286} textAnchor="end" fontSize={16} fontWeight={700} fill="var(--color-side-b)">B</text>
      <rect x={L} y={268} width={Math.max(0.8, bar(b))} height={26} rx={Math.min(4, bar(b) / 2)} fill="var(--color-side-b)" />
    </svg>
  )
}

export function LogScales() {
  const [id, setId] = useState<ScaleId>('quake')
  const [a, setA] = useState(SCALES.quake.start[0])
  const [b, setB] = useState(SCALES.quake.start[1])
  const s = SCALES[id]
  const pickScale = (v: ScaleId) => {
    setId(v)
    setA(SCALES[v].start[0])
    setB(SCALES[v].start[1])
  }
  const d = (b - a) / s.per // B is 10^d times A
  const aFirst = d < 0
  const work: ReactNode =
    id === 'sound' ? <Frac n={`${num(Math.max(a, b))} − ${num(Math.min(a, b))}`} d="10" /> : <>{num(Math.max(a, b))} − {num(Math.min(a, b))}</>

  return (
    <TopicPage slug="log-scales">
      <Step kind="hook" title="Is a magnitude 8 twice as bad as a 4?">
        <p>
          A magnitude 8 earthquake doesn’t shake the ground twice as much as a magnitude 4. It shakes it <strong>10 000 times</strong> as much. Loudness
          and acidity work the same way: small steps on the scale hide enormous jumps. Why would anyone build a scale like that?
        </p>
      </Step>

      <Step kind="play" title="Small steps, giant jumps">
        <Stage visual={<Ruler s={s} a={a} b={b} setA={setA} setB={setB} />}>
          <Segmented value={id} onChange={pickScale} options={(Object.keys(SCALES) as ScaleId[]).map((k) => ({ value: k, label: SCALES[k].name }))} />
          <Readout>
            <Row label={<A>A</A>} value={<A>{s.reading(a)}</A>} />
            <Row label={<B>B</B>} value={<B>{s.reading(b)}</B>} />
            <Row label={<H>powers of 10 apart</H>} value={<H>{work} = {num(Math.abs(d), 1)}</H>} />
            <Row label={<C>{aFirst ? 'A' : 'B'} has</C>} value={<C>{times(10 ** Math.abs(d))} {s.stronger}</C>} />
          </Readout>
          <p className="text-base text-muted">
            Drag A and B. The pink row shows what is really being measured. The bars show why we don’t use it directly: past two or three steps apart,
            the smaller bar disappears.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="A log scale records the exponent">
        <h3 className="text-lg font-semibold">Richter scale (earthquakes)</h3>
        <Derivation
          lines={[
            { math: <><Frac n="I" d="I₀" /> = 10<sup><H>M</H></sup></>, note: 'compare the shaking I with a tiny standard earthquake I₀, and write the answer as a power of 10' },
            { math: <><H>M</H> = log <Par><Frac n="I" d="I₀" /></Par></>, note: <>the <Link to="/logarithms" className="text-accent underline">logarithm</Link> gives you that exponent. The magnitude is the exponent</> },
            { math: <><Frac n={<B>I₂</B>} d={<A>I₁</A>} /> = <Frac n={<>I₀ × 10<sup>M₂</sup></>} d={<>I₀ × 10<sup>M₁</sup></>} /></>, note: 'to compare two earthquakes, divide. I₀ cancels, so you never need its value' },
            { math: <><Frac n={<B>I₂</B>} d={<A>I₁</A>} /> = <C>10<sup>M₂ − M₁</sup></C></>, note: 'dividing powers subtracts exponents. 8 against 4 gives 10⁴ = 10 000 times' },
          ]}
        />
        <h3 className="pt-3 text-lg font-semibold">Decibel scale (sound)</h3>
        <Derivation
          lines={[
            { math: <><Frac n="I" d="I₀" />, where I₀ = 10⁻¹² W/m²</>, note: 'I₀ is about the quietest sound a person can hear' },
            { math: <>log <Par><Frac n="I" d="I₀" /></Par></>, note: 'the exponent, as before. This unit is the bel, and it is large: from silence to pain is only about 13 bels' },
            { math: <><C>β = 10 log <Par><Frac n="I" d="I₀" /></Par></C></>, note: 'so cut each bel into 10 decibels. That is where the 10 in front comes from' },
            { math: <><Frac n={<B>I₂</B>} d={<A>I₁</A>} /> = <C>10<sup><Frac n="β₂ − β₁" d="10" /></sup></C></>, note: 'to go backwards, divide by 10 first: every 10 dB is one more power of 10' },
          ]}
        />
        <h3 className="pt-3 text-lg font-semibold">pH scale (acids and bases)</h3>
        <Derivation
          lines={[
            { math: <>[H⁺] = 10⁻⁷ mol/L in pure water</>, note: '[H⁺] is the concentration of hydrogen ions, which makes a liquid acidic. The exponents are almost always negative' },
            { math: <><C>pH = −log [H⁺]</C></>, note: 'the minus sign turns −7 into a friendlier 7' },
            { math: <><C>[H⁺] = 10<sup>−pH</sup></C></>, note: 'undo the log. Because of the minus sign, a lower pH means more acid' },
            { math: <><Frac n={<B>[H⁺]₂</B>} d={<A>[H⁺]₁</A>} /> = <Frac n={<>10<sup>−pH₂</sup></>} d={<>10<sup>−pH₁</sup></>} /> = <C>10<sup>pH₁ − pH₂</sup></C></>, note: 'subtract the pH values: higher minus lower tells you how many times as acidic the lower one is' },
          ]}
        />
        <h3 className="pt-3 text-lg font-semibold">One formula, four variables</h3>
        <p>
          Two sounds have two levels and two intensities. Know any three and you can find the fourth.
        </p>
        <Derivation
          lines={[
            { math: <>β₂ − β₁ = 10 log <Par><Frac n="I₂" d="I₀" /></Par> − 10 log <Par><Frac n="I₁" d="I₀" /></Par></>, note: 'write the decibel formula for each sound and subtract' },
            { math: <><C>β₂ − β₁ = 10 log <Par><Frac n="I₂" d="I₁" /></Par></C></>, note: 'quotient law: subtracting logs divides, and I₀ cancels' },
            { math: <>β₂ = β₁ + 10 log <Par><Frac n="I₂" d="I₁" /></Par></>, note: 'find the second level: add β₁' },
            { math: <>β₁ = β₂ − 10 log <Par><Frac n="I₂" d="I₁" /></Par></>, note: 'find the first level: take the log part away from β₂' },
            { math: <><Frac n="β₂ − β₁" d="10" /> = d, so <Frac n="I₂" d="I₁" /> = 10<sup>d</sup></>, note: 'for the intensities, divide by 10 first (call the result d), then use exponential form' },
            { math: <>I₂ = I₁ × 10<sup>d</sup></>, note: 'find the second intensity: multiply both sides by I₁' },
            { math: <>I₁ = <Frac n="I₂" d={<>10<sup>d</sup></>} /></>, note: 'find the first intensity: I₁ is on the bottom, so divide I₂ by the power' },
          ]}
        />
        <p className="text-base text-muted">
          Earthquakes work the same way without the 10s: M₂ − M₁ = log <Par><Frac n="I₂" d="I₁" /></Par>.
        </p>
        <Callout>
          <p className="mb-2 font-semibold">Two speakers are not twice as loud on the scale</p>
          <p>
            One speaker plays at 80 dB. Add an identical one and the intensity doubles, but the level rises by only <Eq>10 log 2 ≈ 3</Eq> dB, to 83 dB.
            On a log scale, <strong>multiplying</strong> the real quantity <strong>adds</strong> to the reading. That is the product law of logarithms.
          </p>
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'An earthquake of magnitude 7 shakes the ground how many times as much as one of magnitude 4?', choices: ['3', '30', '1000', '1.75'], answer: 2, explain: '10⁷⁻⁴ = 10³ = 1000.', hint: 'Each whole step is 10 times.' },
            { q: 'A sound has intensity 10⁻⁵ W/m². What is its level? (I₀ = 10⁻¹² W/m²)', choices: ['70 dB', '7 dB', '50 dB', '−50 dB'], answer: 0, explain: '10⁻⁵ is 10⁷ times 10⁻¹², and 10 log 10⁷ = 70.', hint: 'How many powers of 10 is it above I₀?' },
            { q: 'What is the pH of a liquid with [H⁺] = 10⁻³ mol/L?', choices: ['−3', '0.001', '11', '3'], answer: 3, explain: '−log 10⁻³ = −(−3) = 3.' },
            { q: 'Two identical machines each make 60 dB of noise. How loud are they together?', choices: ['120 dB', 'about 63 dB', '60 dB', 'about 70 dB'], answer: 1, explain: 'The intensity doubles, which adds 10 log 2 ≈ 3 dB. It would take ten machines to reach 70 dB.', hint: 'Doubling the intensity doesn’t double the decibels.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
