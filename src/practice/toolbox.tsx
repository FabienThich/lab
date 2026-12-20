/* oxlint-disable react/only-export-components -- a lookup of toolbox sections */
import { useState, type ReactNode } from 'react'
import { Derivation, Frac, Slider } from '../components/ui'

/* ---------- Grade 11 identities: everything comes from the unit circle ---------- */
function UnitCircleProof() {
  const [deg, setDeg] = useState(35)
  const t = (deg * Math.PI) / 180
  const c = Math.cos(t), s = Math.sin(t)
  const cx = 130, cy = 130, R = 100
  const px = cx + R * c, py = cy - R * s
  return (
    <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div>
        <svg viewBox="0 0 260 260">
          <line x1={10} y1={cy} x2={250} y2={cy} stroke="var(--color-line)" />
          <line x1={cx} y1={10} x2={cx} y2={250} stroke="var(--color-line)" />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--color-muted)" strokeWidth={2} />
          <line x1={cx} y1={cy} x2={px} y2={cy} stroke="var(--color-side-a)" strokeWidth={5} />
          <line x1={px} y1={cy} x2={px} y2={py} stroke="var(--color-side-b)" strokeWidth={5} />
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--color-side-c)" strokeWidth={4} />
          <circle cx={px} cy={py} r={7} fill="var(--color-hi)" />
          <text x={(cx + px) / 2} y={cy + (s >= 0 ? 18 : -8)} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-side-a)">cos θ</text>
          <text x={px + (c >= 0 ? 8 : -8)} y={(cy + py) / 2} textAnchor={c >= 0 ? 'start' : 'end'} fontSize={13} fontWeight={700} fill="var(--color-side-b)">sin θ</text>
          <text x={(cx + px) / 2 - 10 * s} y={(cy + py) / 2 - 8 * c} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-side-c)">1</text>
        </svg>
        <Slider label="θ" value={deg} min={0} max={360} onChange={setDeg} display={`${deg}°`} color="var(--color-hi)" />
      </div>
      <div className="space-y-2 text-lg">
        <div className="math">
          <span className="text-side-a">cos² θ</span> + <span className="text-side-b">sin² θ</span> = {(c * c).toFixed(3)} + {(s * s).toFixed(3)} = <span className="text-side-c">{(c * c + s * s).toFixed(3)}</span>
        </div>
        <p className="text-base text-muted">
          Drag θ anywhere: the total never moves. The point on the unit circle is (cos θ, sin θ), and Pythagoras in the triangle says the two legs squared add to the
          hypotenuse squared, 1² = 1.
        </p>
      </div>
    </div>
  )
}

const identityLines = [
  { math: <><span className="text-side-a">cos² θ</span> + <span className="text-side-b">sin² θ</span> = 1</>, note: 'Pythagoras on the unit circle (the picture above)' },
  { math: <>tan θ = <Frac n="y" d="x" /> = <Frac n="sin θ" d="cos θ" /></>, note: 'slope of the radius: rise over run' },
  { math: <>csc θ = <Frac n="1" d="sin θ" />, sec θ = <Frac n="1" d="cos θ" />, cot θ = <Frac n="cos θ" d="sin θ" /></>, note: 'the reciprocals are definitions' },
  { math: <><Frac n="sin² θ" d="cos² θ" /> + <Frac n="cos² θ" d="cos² θ" /> = <Frac n="1" d="cos² θ" /></>, note: 'divide sin² + cos² = 1 by cos²' },
  { math: <>tan² θ + 1 = sec² θ</>, note: 'so 1 + tan² = sec² is not new: it is Pythagoras divided by cos²' },
  { math: <>1 + cot² θ = csc² θ</>, note: 'divide by sin² instead' },
  { math: <>(1 − sin θ)(1 + sin θ) = 1 − sin² θ = cos² θ</>, note: 'the conjugate trick: a difference of squares turns into one term' },
]

/* ---------- trig equations: CAST ---------- */
function Cast({ rad }: { rad: boolean }) {
  const q = [
    { x: 190, y: 75, l: 'A', w: 'All positive', a: rad ? 'α' : 'α' },
    { x: 70, y: 75, l: 'S', w: 'sin positive', a: rad ? 'π − α' : '180° − α' },
    { x: 70, y: 185, l: 'T', w: 'tan positive', a: rad ? 'π + α' : '180° + α' },
    { x: 190, y: 185, l: 'C', w: 'cos positive', a: rad ? '2π − α' : '360° − α' },
  ]
  return (
    <svg viewBox="0 0 260 260" className="max-w-xs">
      <line x1={10} y1={130} x2={250} y2={130} stroke="var(--color-line)" />
      <line x1={130} y1={10} x2={130} y2={250} stroke="var(--color-line)" />
      <circle cx={130} cy={130} r={100} fill="none" stroke="var(--color-muted)" strokeWidth={2} />
      {q.map((p) => (
        <g key={p.l}>
          <text x={p.x} y={p.y} textAnchor="middle" fontSize={34} fontWeight={800} fill="var(--color-side-c)">{p.l}</text>
          <text x={p.x} y={p.y + 20} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{p.w}</text>
          <text x={p.x} y={p.y + 38} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-hi)">{p.a}</text>
        </g>
      ))}
    </svg>
  )
}
const equationLines = (rad: boolean) => [
  { math: <>Get one trig function alone: sin x = (a number)</>, note: 'move terms, divide, or factor first' },
  { math: <>A square like 2sin² x − sin x − 1 = 0? Let y = sin x and factor: (2y + 1)(y − 1) = 0</>, note: 'each factor gives its own equation; a value past 1 or −1 has no solution' },
  { math: <>Reference angle α: ignore the sign, use special triangles</>, note: <>α is always between 0 and {rad ? <Frac n="π" d="2" /> : '90°'}</> },
  { math: <>Use CAST to pick the two quadrants with the right sign</>, note: 'the picture: each letter says which ratio is positive there' },
  { math: <>Turn α into an angle in each quadrant</>, note: rad ? 'π − α, π + α or 2π − α' : '180° − α, 180° + α or 360° − α' },
  { math: <>Check: is each angle inside the interval? Did you list them all?</>, note: 'the spinning circle in each solution shows every one' },
]

/* ---------- quadratic sequences: why the second difference is 2a ---------- */
const quadSeqLines = [
  { math: <>tₙ = an² + bn + c</>, note: 'a quadratic explicit formula' },
  { math: <>tₙ₊₁ − tₙ = a(n + 1)² − an² + b(n + 1) − bn = 2an + a + b</>, note: 'first difference: expand (n + 1)² = n² + 2n + 1; it still has n in it, so it changes' },
  { math: <>(2a(n + 1) + a + b) − (2an + a + b) = 2a</>, note: 'second difference: the n’s cancel, so it is the same every time' },
  { math: <>second difference = 2a, so a = <Frac n="second difference" d="2" /></>, note: 'then substitute n = 1 and n = 2 to find b and c' },
  { math: <>tₙ = tₙ₋₁ + a(2n − 1) + b</>, note: 'the same first difference written for tₙ − tₙ₋₁ gives the recursive formula' },
]

/* ---------- exponential equations: why equal bases mean equal exponents ---------- */
function OneToOne() {
  const [y, setY] = useState(8)
  const x = Math.log2(y)
  const X = (v: number) => 30 + (v + 2) * 40, Y = (v: number) => 210 - v * 11
  const pts = Array.from({ length: 61 }, (_, i) => -2 + (i * 6.3) / 60).map((v) => `${X(v).toFixed(1)},${Y(2 ** v).toFixed(1)}`)
  return (
    <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <svg viewBox="0 0 300 230">
        <line x1={10} y1={Y(0)} x2={295} y2={Y(0)} stroke="var(--color-line)" />
        <line x1={X(0)} y1={8} x2={X(0)} y2={225} stroke="var(--color-line)" />
        <polyline points={pts.join(' ')} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />
        <line x1={10} y1={Y(y)} x2={295} y2={Y(y)} stroke="var(--color-side-b)" strokeWidth={2} strokeDasharray="6 4" />
        <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(0)} stroke="var(--color-side-a)" strokeWidth={2} />
        <circle cx={X(x)} cy={Y(y)} r={6} fill="var(--color-hi)" />
        <text x={X(x)} y={Y(0) + 16} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-a)">x = {Math.round(x * 100) / 100}</text>
        <text x={290} y={Y(y) - 6} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--color-side-b)">y = {y}</text>
        <text x={X(3.6)} y={Y(2 ** 3.6) + 2} textAnchor="end" fontSize={12} fill="var(--color-side-c)">y = 2ˣ</text>
      </svg>
      <div className="space-y-3">
        <Slider label="output y" value={y} min={1} max={16} step={1} onChange={setY} />
        <p className="text-muted">
          Slide the line up and down: it always hits y = 2ˣ <strong className="text-ink">exactly once</strong>, because the curve only ever goes up. So
          one output comes from one exponent, and 2<sup>m</sup> = 2<sup>n</sup> means m = n.
        </p>
      </div>
    </div>
  )
}
const expEqLines = [
  { math: <>(b<sup>m</sup>)<sup>n</sup> = b<sup>m</sup> × b<sup>m</sup> × … × b<sup>m</sup> (n copies) = b<sup>mn</sup></>, note: 'add m to itself n times: a power of a power multiplies the exponents' },
  { math: <>b<sup>n</sup> × b<sup>−n</sup> = b<sup>0</sup> = 1, so <Frac n="1" d={<>b<sup>n</sup></>} /> = b<sup>−n</sup></>, note: 'that’s how 1 over 4 becomes 2 to the power −2' },
  { math: <>8<sup>x</sup> = 4<sup>x + 1</sup> → (2³)<sup>x</sup> = (2²)<sup>x + 1</sup> → 2<sup>3x</sup> = 2<sup>2x + 2</sup></>, note: 'write both sides with the same base, then multiply the exponents' },
  { math: <>3x = 2x + 2, so x = 2</>, note: 'same base, so the exponents are equal (the graph above shows why)' },
]

/* ---------- Grade 12: where cos(A − B) comes from ---------- */
const compoundLines = [
  { math: <>P = (cos A, sin A), Q = (cos B, sin B)</>, note: 'two points on the unit circle; the angle between them is A − B' },
  { math: <>PQ² = (cos A − cos B)² + (sin A − sin B)²</>, note: 'distance formula' },
  { math: <>PQ² = (cos² A + sin² A) + (cos² B + sin² B) − 2(cos A cos B + sin A sin B)</>, note: 'expand and regroup' },
  { math: <>PQ² = 2 − 2(cos A cos B + sin A sin B)</>, note: 'each bracket is 1' },
  { math: <>PQ² = (cos(A − B) − 1)² + sin²(A − B) = 2 − 2cos(A − B)</>, note: 'turn the circle so Q sits at (1, 0): the same chord, measured again' },
  { math: <>cos(A − B) = cos A cos B + sin A sin B</>, note: 'the two lengths are equal' },
  { math: <>cos(A + B) = cos A cos B − sin A sin B</>, note: 'replace B with −B: cos(−B) = cos B, sin(−B) = −sin B' },
  { math: <>sin(A + B) = sin A cos B + cos A sin B</>, note: <>use sin θ = cos(<Frac n="π" d="2" /> − θ) and the formula above</> },
  { math: <>sin 2A = 2 sin A cos A</>, note: 'put B = A' },
  { math: <>cos 2A = cos² A − sin² A = 1 − 2sin² A = 2cos² A − 1</>, note: 'put B = A, then swap using sin² + cos² = 1' },
]

/* ---------- sequences: count the jumps ---------- */
function Jumps() {
  const [n, setN] = useState(5)
  const a = 3, d = 2
  const W = 300 / 8
  return (
    <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div>
        <svg viewBox="0 0 300 200">
          <line x1={0} y1={185} x2={300} y2={185} stroke="var(--color-line)" />
          {Array.from({ length: 8 }, (_, i) => {
            const x = i * W + W * 0.15
            const on = i < n
            return (
              <g key={i} opacity={on ? 1 : 0.18}>
                <rect x={x} y={185 - a * 8} width={W * 0.7} height={a * 8} fill="var(--color-side-a)" />
                {Array.from({ length: i }, (_, j) => (
                  <rect key={j} x={x} y={185 - a * 8 - (j + 1) * d * 8} width={W * 0.7} height={d * 8 - 1.5} fill="var(--color-side-b)" />
                ))}
                <text x={x + W * 0.35} y={185 - a * 8 - i * d * 8 - 5} textAnchor="middle" fontSize={11} fill="var(--color-ink)">t{'₁₂₃₄₅₆₇₈'[i]}</text>
              </g>
            )
          })}
        </svg>
        <Slider label="n" value={n} min={1} max={8} onChange={setN} />
      </div>
      <div className="space-y-2 text-lg">
        <div className="math">
          t{'₁₂₃₄₅₆₇₈'[n - 1]} = <span className="text-side-a">{a}</span>
          {n > 1 && <> + {n - 1} × <span className="text-side-b">{d}</span></>} = <span className="text-side-c">{a + (n - 1) * d}</span>
        </div>
        <p className="text-base text-muted">
          Blue is the first term <span className="text-side-a">a = 3</span>. Each amber block is one jump of <span className="text-side-b">d = 2</span>. Term {n} has{' '}
          {n - 1} jump{n === 2 ? '' : 's'}: always one fewer than n, because t₁ has none.
        </p>
      </div>
    </div>
  )
}
const sequenceLines = [
  { math: <>t₁ = a, t₂ = a + d, t₃ = a + 2d, t₄ = a + 3d</>, note: 'arithmetic: add d each time' },
  { math: <>tₙ = a + (n − 1)d</>, note: 'the number of d’s is one less than n' },
  { math: <>t₁ = a, t₂ = ar, t₃ = ar², t₄ = ar³</>, note: 'geometric: multiply by r each time' },
  { math: <>tₙ = arⁿ⁻¹</>, note: 'the power of r is one less than n (and r⁰ = 1 gives t₁ = a)' },
  { math: <>recursive: t₁ = a, tₙ = tₙ₋₁ + d   or   tₙ = r tₙ₋₁</>, note: 'where to start, and how to get the next term from the last one' },
]

export const TOOLBOX: Record<string, { title: string; body: ReactNode }> = {
  'exponential-11': { title: 'Why equal bases mean equal exponents', body: <><OneToOne /><Derivation lines={expEqLines} /></> },
  'discrete-11': { title: 'Why tₙ = a + (n − 1)d and tₙ = arⁿ⁻¹, and why constant second differences mean a quadratic', body: <><Jumps /><Derivation lines={sequenceLines} /><Derivation lines={quadSeqLines} /></> },
  'trig-11': { title: 'Where the identities come from, and how to find every angle', body: <><UnitCircleProof /><Derivation lines={identityLines} /><Cast rad={false} /><Derivation lines={equationLines(false)} /></> },
  'trig-12': { title: 'Proving the compound angle formula', body: <><UnitCircleProof /><Derivation lines={compoundLines} /><Cast rad /><Derivation lines={equationLines(true)} /></> },
}
