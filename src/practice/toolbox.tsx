/* oxlint-disable react/only-export-components -- a lookup of toolbox sections */
import { useState, type ReactNode } from 'react'
import { Plane } from '../components/Plane'
import { Derivation, Frac, Slider, Par, Sqrt } from '../components/ui'
import { MORE_PROOFS } from './moreProofs'
import { BohrDiagram, ELEMENTS } from './snc1w/chemistry'

/* ---------- Grade 11 identities: everything comes from the unit circle ---------- */
/** Exact values on the unit circle at the special angles. Keys name a value; the sign comes from the quadrant. */
type Ex = 'z' | 'one' | 'half' | 'r2' | 'r3'
const EXACT_REF: Record<number, [Ex, Ex]> = { 0: ['one', 'z'], 30: ['r3', 'half'], 45: ['r2', 'r2'], 60: ['half', 'r3'], 90: ['z', 'one'] }
const exNode = (e: Ex): ReactNode =>
  ({ z: '0', one: '1', half: <Frac n="1" d="2" />, r2: <Frac n="√2" d="2" />, r3: <Frac n="√3" d="2" /> })[e]
/** the square of each exact value, for sin² θ + cos² θ */
const exSquare = (e: Ex): ReactNode => ({ z: '0', one: '1', half: <Frac n="1" d="4" />, r2: <Frac n="1" d="2" />, r3: <Frac n="3" d="4" /> })[e]

/** every multiple of 30° and 45° from 0° to 330° */
const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]

function UnitCircleProof() {
  const [deg, setDeg] = useState(35)
  const t = (deg * Math.PI) / 180
  const c = Math.cos(t), s = Math.sin(t)
  const cx = 130, cy = 130, R = 100
  const px = cx + R * c, py = cy - R * s
  // the principal angle: measured counterclockwise from the positive x-axis, 0° ≤ θ < 360°
  const theta = deg % 360
  const fmt = (v: number) => {
    const t = Math.abs(v).toFixed(2).replace(/\.?0+$/, '') // 1.00 → 1, 0.50 → 0.5
    return t === '0' ? '0' : `${v < 0 ? '−' : ''}${t}`
  }
  // exact form at the special angles (multiples of 30° and 45°): reference angle from the quadrant, sign from the point
  const special = theta % 30 === 0 || theta % 45 === 0
  const ref = [theta, 180 - theta, theta - 180, 360 - theta][Math.floor(theta / 90)]
  const ex = special ? EXACT_REF[ref] : undefined
  const signed = (e: Ex, v: number): ReactNode => (e === 'z' ? '0' : <>{v < 0 ? '−' : ''}{exNode(e)}</>)
  const xNode = ex ? signed(ex[0], c) : fmt(c)
  const yNode = ex ? signed(ex[1], s) : fmt(s)

  const ra = 18
  const arc = theta > 0 ? `M${cx + ra},${cy} A${ra},${ra} 0 ${theta > 180 ? 1 : 0} 0 ${cx + ra * c},${cy - ra * s}` : ''
  const mid = (theta / 2) * (Math.PI / 180)
  // the point's label sits just outside it, kept inside the picture
  const lx = Math.max(cx - R + 36, Math.min(cx + R - 36, px))
  const lh = ex ? 34 : 18
  const ly = s >= 0 ? py - 8 - lh : py + 8
  const label = { paintOrder: 'stroke', stroke: 'var(--color-panel)', strokeWidth: 3 } as const
  return (
    <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div>
        <svg viewBox="0 0 260 260">
          {/* graph paper: square boxes of 0.25, numbered on the axes */}
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i} stroke="var(--color-line)" strokeWidth={0.5}>
              <line x1={cx - 125 + i * 25} x2={cx - 125 + i * 25} y1={cy - 125} y2={cy + 125} />
              <line x1={cx - 125} x2={cx + 125} y1={cy - 125 + i * 25} y2={cy - 125 + i * 25} />
            </g>
          ))}
          <line x1={cx - 125} y1={cy} x2={cx + 125} y2={cy} stroke="var(--color-muted)" strokeWidth={1} />
          <line x1={cx} y1={cy - 125} x2={cx} y2={cy + 125} stroke="var(--color-muted)" strokeWidth={1} />
          {[-1, -0.5, 0.5, 1].map((v) => (
            <g key={v} fontSize={8.5} fill="var(--color-muted)" {...label}>
              <text x={cx + v * R + (v === 1 ? 6 : v === -1 ? -6 : 0)} y={cy + 11} textAnchor="middle">{v < 0 ? `−${-v}` : v}</text>
              <text x={cx - 3} y={cy - v * R + (v === 1 ? -4 : v === -1 ? 10 : 3)} textAnchor="end">{v < 0 ? `−${-v}` : v}</text>
            </g>
          ))}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--color-muted)" strokeWidth={1.5} />
          {/* the special angles (multiples of 30° and 45°): tap one to jump there */}
          {SPECIAL_ANGLES.map((a) => {
            const r = (a * Math.PI) / 180
            const x = cx + R * Math.cos(r), y = cy - R * Math.sin(r)
            return (
              <g key={a} onClick={() => setDeg(a)} className="cursor-pointer">
                <title>{`${a}°`}</title>
                <circle cx={x} cy={y} r={7} fill="transparent" />
                <circle cx={x} cy={y} r={2.6} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={1.2} />
              </g>
            )
          })}
          {/* the legs are bands that sit inside the triangle, so they meet in a clean right angle and never spill past the axis */}
          <rect x={Math.min(cx, px)} y={s >= 0 ? cy - 2.2 : cy} width={Math.abs(px - cx)} height={2.2} fill="var(--color-side-a)" />
          <rect x={c >= 0 ? px - 2.2 : px} y={Math.min(cy, py)} width={2.2} height={Math.abs(py - cy)} fill="var(--color-side-b)" />
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="var(--color-side-c)" strokeWidth={1.8} strokeLinecap="round" />
          <path d={arc} fill="none" stroke="var(--color-hi)" strokeWidth={1.5} />
          {theta >= 15 && (
            <text x={cx + 32 * Math.cos(mid)} y={cy - 32 * Math.sin(mid) + 3} textAnchor="middle" fontSize={9} fontWeight={700} fill="var(--color-hi)" {...label}>
              {theta}°
            </text>
          )}
          <circle cx={px} cy={py} r={4} fill="var(--color-hi)" />
          {/* HTML inside the SVG, so exact values can use real stacked fractions */}
          <foreignObject x={lx - 50} y={ly} width={100} height={lh} overflow="visible">
            <div className="math flex h-full items-center justify-center text-[10px] leading-none font-bold whitespace-nowrap text-hi">
              <span className="rounded bg-panel/85 px-1">
                ({xNode}, {yNode})
              </span>
            </div>
          </foreignObject>
          <text x={(cx + px) / 2} y={cy + (s >= 0 ? 24 : -8)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--color-side-a)" {...label}>cos θ</text>
          <text x={px + (c >= 0 ? 6 : -6)} y={(cy + py) / 2 + 3} textAnchor={c >= 0 ? 'start' : 'end'} fontSize={10} fontWeight={700} fill="var(--color-side-b)" {...label}>sin θ</text>
          <text x={(cx + px) / 2 - 8 * s} y={(cy + py) / 2 - 6 * c + 3} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--color-side-c)" {...label}>1</text>
        </svg>
        <Slider label="θ" value={deg} min={0} max={360} onChange={setDeg} display={`${deg}°`} color="var(--color-hi)" />
      </div>
      <div className="space-y-2 text-lg">
        <div className="text-base">
          principal angle <span className="font-bold text-hi">θ = {theta}°</span>
        </div>
        <div className="math">
          (<span className="text-side-a">cos θ</span>, <span className="text-side-b">sin θ</span>) = <span className="text-hi">({xNode}, {yNode})</span>
          {ex && !(ex[0] === 'z' || ex[0] === 'one') && <span className="text-muted"> ≈ ({fmt(c)}, {fmt(s)})</span>}
        </div>
        <div className="math">
          <span className="text-side-b">sin² θ</span> + <span className="text-side-a">cos² θ</span> ={' '}
          {ex ? <>{exSquare(ex[1])} + {exSquare(ex[0])}</> : <>{(s * s).toFixed(3)} + {(c * c).toFixed(3)}</>} = <span className="text-side-c">1</span>
        </div>
        <p className="text-base text-muted">
          Drag θ anywhere, or tap a dot on the circle to jump to a special angle: the total never moves. The point on the unit circle is (cos θ, sin θ), and Pythagoras in the triangle says the two legs squared add to the
          hypotenuse squared, 1² = 1. At the special angles (multiples of 30° and 45°) the values come out exact.
        </p>
      </div>
    </div>
  )
}

const identityLines = [
  { math: <><span className="text-side-b">sin² θ</span> + <span className="text-side-a">cos² θ</span> = 1</>, note: 'Pythagoras on the unit circle (the picture above)' },
  { math: <>tan θ = <Frac n="y" d="x" /> = <Frac n="sin θ" d="cos θ" /></>, note: 'slope of the radius: rise over run' },
  { math: <>csc θ = <Frac n="1" d="sin θ" />, sec θ = <Frac n="1" d="cos θ" />, cot θ = <Frac n="cos θ" d="sin θ" /></>, note: 'the reciprocals are definitions' },
  { math: <><Frac n="sin² θ" d="cos² θ" /> + <Frac n="cos² θ" d="cos² θ" /> = <Frac n="1" d="cos² θ" /></>, note: 'divide sin² + cos² = 1 by cos²' },
  { math: <>tan² θ + 1 = sec² θ</>, note: 'so 1 + tan² = sec² is not new: it is Pythagoras divided by cos²' },
  { math: <>1 + cot² θ = csc² θ</>, note: 'divide by sin² instead' },
  { math: <>(1 − sin θ)(1 + sin θ) = 1 − sin² θ = cos² θ</>, note: 'the conjugate trick: a difference of squares turns into one term' },
]

/* ---------- trig equations: CAST ---------- */
function Cast({ rad }: { rad: boolean }) {
  // a big circle with each quadrant's label block centred well inside it, so nothing crosses the circle
  const c = 130, R = 118, o = 52
  const q = [
    { x: c + o, y: c - o, l: 'A', w: 'All positive', a: 'α' },
    { x: c - o, y: c - o, l: 'S', w: 'sin positive', a: rad ? 'π − α' : '180° − α' },
    { x: c - o, y: c + o, l: 'T', w: 'tan positive', a: rad ? 'π + α' : '180° + α' },
    { x: c + o, y: c + o, l: 'C', w: 'cos positive', a: rad ? '2π − α' : '360° − α' },
  ]
  return (
    <svg viewBox="0 0 260 260" className="max-w-xs">
      <line x1={c - R} y1={c} x2={c + R} y2={c} stroke="var(--color-line)" />
      <line x1={c} y1={c - R} x2={c} y2={c + R} stroke="var(--color-line)" />
      <circle cx={c} cy={c} r={R} fill="none" stroke="var(--color-muted)" strokeWidth={2} />
      {q.map((p) => (
        <g key={p.l} textAnchor="middle">
          <text x={p.x} y={p.y - 8} fontSize={22} fontWeight={800} fill="var(--color-side-c)">{p.l}</text>
          <text x={p.x} y={p.y + 8} fontSize={11} fill="var(--color-muted)">{p.w}</text>
          <text x={p.x} y={p.y + 25} fontSize={13} fontWeight={700} fill="var(--color-hi)">{p.a}</text>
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
  { math: <>Check: is each angle inside the interval? Did you list them all?</>, note: 'the CAST diagram in each question shows every one' },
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
  // graph paper: square boxes, 1 across and 2 up, numbered on the axes
  return (
    <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Plane xMin={-3} xMax={5} yMin={-2} yMax={18} xStep={1} yStep={2} yLabelEvery={2} box={24}>
        {({ pt, X, Y, path }) => (
          <>
            <path d={path((v) => 2 ** v)} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />
            <line x1={X(-3)} y1={Y(y)} x2={X(5)} y2={Y(y)} stroke="var(--color-side-b)" strokeWidth={2} strokeDasharray="6 4" />
            <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(0)} stroke="var(--color-side-a)" strokeWidth={2} />
            <circle cx={X(x)} cy={Y(y)} r={pt} fill="var(--color-hi)" />
            <text x={X(x) + 6} y={Y(0) - 6} fontSize={12} fontWeight={700} fill="var(--color-side-a)" paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>x = {Math.round(x * 100) / 100}</text>
            <text x={X(5) - 4} y={Y(y) - 6} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--color-side-b)" paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>y = {y}</text>
            <text x={X(-2.8)} y={Y(3)} fontSize={12} fill="var(--color-side-c)" paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>y = 2ˣ</text>
          </>
        )}
      </Plane>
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

const chemistryLines = [
  { math: <>pure substance: element (one kind of atom) or compound (elements chemically joined)</>, note: 'mixture: a solution looks the same throughout; a mechanical mixture has parts you can see' },
  { math: <>chemical change → a new substance</>, note: 'clues: new colour, gas bubbles, heat or light, a precipitate, hard to reverse' },
  { math: <>D = <Frac n="m" d="V" />, &nbsp; m = D × V, &nbsp; V = <Frac n="m" d="D" /></>, note: 'water is 1.00 g/cm³: less dense floats, more dense sinks' },
  { math: <>protons = atomic number, &nbsp; neutrons = mass number − atomic number</>, note: 'electrons = protons in a neutral atom' },
  { math: <>shells fill 2, 8, 8</>, note: 'period (row) = number of shells; groups 1–2 and 13–18 give the valence electrons (subtract 10 for 13–18)' },
  { math: <>metals lose electrons → positive ions; non-metals gain → negative ions</>, note: 'each one ends up with a full outer shell, like a noble gas' },
  { math: <>criss-cross the charges, then reduce: Mg²⁺ + Cl⁻ → MgCl₂</>, note: 'name the metal, then the non-metal with “-ide”: magnesium chloride' },
  { math: <>Ca(OH)₂: Ca 1, O 2, H 2</>, note: 'a subscript after a bracket multiplies everything inside' },
]

const biologyLines = [
  { math: <>biotic: living or once living · abiotic: never alive</>, note: 'light, water, temperature, soil and air are abiotic' },
  { math: <>producer → primary consumer → secondary consumer → tertiary consumer</>, note: 'trophic levels 1, 2, 3, 4; the arrows show which way the energy flows' },
  { math: <>10% rule: each level keeps about 10% of the energy of the level below</>, note: 'the other 90% is used for living or lost as heat, so food chains are short' },
  { math: <>photosynthesis: carbon dioxide + water + light → glucose + oxygen</>, note: 'in the chloroplasts of plants and algae' },
  { math: <>cellular respiration: glucose + oxygen → carbon dioxide + water + energy</>, note: 'in the mitochondria of every living cell, plant or animal' },
  { math: <>mutualism +/+ · commensalism +/0 · parasitism +/− · predation +/− · competition −/−</>, note: 'how each species is affected' },
  { math: <>population change = (births + immigration) − (deaths + emigration)</>, note: 'immigration moves in; emigration moves out' },
  { math: <>biomagnification: the toxin multiplies at each step up the chain</>, note: 'top predators get the highest concentration' },
]

const spaceLines = [
  { math: <>Mercury, Venus, Earth, Mars · Jupiter, Saturn · Uranus, Neptune</>, note: 'terrestrial (rocky) · gas giants · ice giants' },
  { math: <>meteoroid (in space) → meteor (burning up) → meteorite (on the ground)</>, note: 'comets are icy with tails; asteroids are rocky, mostly between Mars and Jupiter' },
  { math: <>nebula → main sequence → red giant → white dwarf</>, note: 'a Sun-like star; a massive star becomes a red supergiant, explodes as a supernova, and leaves a neutron star or black hole' },
  { math: <>rotation (24 h) → day and night · revolution (365 days) → a year</>, note: 'the 23.5° tilt of the axis causes the seasons' },
  { math: <>solar eclipse: Sun · Moon · Earth &nbsp;&nbsp; lunar eclipse: Sun · Earth · Moon</>, note: 'the middle one casts the shadow' },
  { math: <>1 light-year = 9.46 × 10¹² km &nbsp;&nbsp; 1 AU = 1.5 × 10⁸ km</>, note: 'light from a star 50 light-years away left it 50 years ago' },
  { math: <>t = <Frac n="d" d="v" />, with the speed of light 3.0 × 10⁵ km/s</>, note: 'sunlight takes about 8.3 minutes to reach Earth' },
]

const skillsLines = [
  { math: <>scientific notation: a number from 1 to 10 × a power of 10</>, note: 'big numbers get a positive exponent, numbers less than 1 a negative one' },
  { math: <>convert by multiplying by 1: <Frac n="1000 m" d="1 km" />, <Frac n="100 cm" d="1 m" />, <Frac n="1000 mL" d="1 L" /></>, note: 'a smaller unit means a bigger number' },
  { math: <>independent variable (x-axis) → dependent variable (y-axis)</>, note: 'keep every other variable controlled: a fair test' },
  { math: <>hypothesis: If… then… because…</>, note: 'data support or refute it; they never prove it' },
]

const fma8Lines = [
  { math: <>F = m × a</>, note: 'force (N) = mass (kg) × acceleration (m/s²); push a cart on the Newton’s second law page to see why' },
  { math: <>a = <Frac n="F" d="m" /> &nbsp;&nbsp; m = <Frac n="F" d="a" /></>, note: 'cover the letter you want: the other two are either multiplied or divided' },
  { math: <>more force ⇒ more acceleration · more mass ⇒ less acceleration</>, note: 'double the force, double the acceleration; double the mass, half the acceleration' },
  { math: <>1 N = 1 kg·m/s²</>, note: 'one newton gives 1 kg an acceleration of 1 m/s²' },
]

const energyLines = [
  { math: <>W = FΔd cos θ = area under the F–Δd graph</>, note: 'θ = 0°: positive, 90°: zero, 180° (friction): negative; 1 J = 1 N·m' },
  { math: <>E<sub>k</sub> = <Frac n="1" d="2" />mv² · E<sub>g</sub> = mgΔh · W<sub>net</sub> = ΔE<sub>k</sub></>, note: 'proved on the Work & energy page from W = FΔd, F = ma and v² = 2aΔd' },
  { math: <><Frac n="1" d="2" />mv<sub>1</sub>² + mgh<sub>1</sub> = <Frac n="1" d="2" />mv<sub>2</sub>² + mgh<sub>2</sub> (+ thermal energy)</>, note: 'with no friction the mass cancels: v = √(2gΔh)' },
  { math: <>P = <Frac n="W" d="Δt" /> = <Frac n="ΔE" d="Δt" /> = Fv · E = PΔt · 1 kW·h = 3.6 × 10⁶ J</>, note: 'seconds give joules; hours give kW·h; cost = kW·h × price' },
  { math: <>efficiency = <Frac n={<>E<sub>out</sub></>} d={<>E<sub>in</sub></>} /> × 100%</>, note: 'always less than 100%' },
  { math: <>T<sub>K</sub> = T<sub>C</sub> + 273 · Q = mcΔT · Q = mL · Q<sub>lost</sub> = Q<sub>gained</sub></>, note: 'no temperature change during a change of state' },
  { math: <>alpha: A − 4, Z − 2 · beta: A same, Z + 1 · N = N<sub>0</sub> halved once per half-life</>, note: 'mass numbers and atomic numbers balance in every nuclear equation' },
  { math: <>E = mc², c = 3.00 × 10⁸ m/s</>, note: 'change grams and atomic mass units to kilograms first' },
]

const forcesLines = [
  { math: <>F<sub>net</sub> = F<sub>1</sub> + F<sub>2</sub> + ⋯ along each axis, with signs</>, note: 'draw the free-body diagram first: only forces ON the object' },
  { math: <>first law: F<sub>net</sub> = 0 ⇔ at rest or constant velocity</>, note: 'balanced forces: set the sum along each axis to 0' },
  { math: <>second law: F<sub>net</sub> = ma, so a = <Frac n={<>F<sub>net</sub></>} d="m" /> · 1 N = 1 kg·m/s²</>, note: 'proved on the Newton’s second law page: the graph of a against the net force is a line with slope 1 over m' },
  { math: <>F<sub>g</sub> = mg, g = 9.8 N/kg (Moon 1.6, Mars 3.7)</>, note: 'mass stays the same everywhere; weight changes' },
  { math: <>F<sub>N</sub>: from the vertical forces · elevator: F<sub>N</sub> = m(g + a), up positive</>, note: 'the normal force equals mg only on a level surface with no other vertical forces' },
  { math: <>F<sub>k</sub> = μ<sub>k</sub>F<sub>N</sub> · F<sub>s</sub> ≤ μ<sub>s</sub>F<sub>N</sub></>, note: 'static friction matches the push, up to its maximum' },
  { math: <>third law: F<sub>A on B</sub> = −F<sub>B on A</sub></>, note: 'equal, opposite, on two different objects, so they never cancel' },
  { math: <>connected: a = <Frac n={<>F<sub>net, external</sub></>} d={<>m<sub>total</sub></>} />, then one object’s FBD for the tension</>, note: 'Atwood: a = (m₂ − m₁)g over (m₁ + m₂); proved on the Pulleys page' },
  { math: <>forces ⇄ motion: a links F<sub>net</sub> = ma and the kinematic equations</>, note: 'keep the full value of a between the two steps' },
]

const kinematicsLines = [
  { math: <>distance d: the whole path (scalar) · displacement Δd = d<sub>2</sub> − d<sub>1</sub> (vector, with a direction)</>, note: 'pick a positive direction; turn the sign back into a direction at the end' },
  { math: <>v = <Frac n="Δd" d="Δt" /> &nbsp;&nbsp; convert by multiplying by 1: <Frac n="1000 m" d="1 km" />, <Frac n="1 h" d="60 min" />, <Frac n="1 min" d="60 s" /></>, note: 'each fraction equals 1, so only the units change; matching units on top and bottom cancel' },
  { math: <>slope of d–t = v · slope of v–t = a · area under v–t = Δd</>, note: 'proved on the Motion graphs page' },
  { math: <>a = <Frac n={<>v<sub>2</sub> − v<sub>1</sub></>} d="Δt" /></>, note: 'same signs for v and a: speeding up; opposite signs: slowing down' },
  { math: <>v<sub>2</sub> = v<sub>1</sub> + aΔt · Δd = <Frac n="1" d="2" />(v<sub>1</sub> + v<sub>2</sub>)Δt · Δd = v<sub>1</sub>Δt + <Frac n="1" d="2" />aΔt² · Δd = v<sub>2</sub>Δt − <Frac n="1" d="2" />aΔt² · v<sub>2</sub>² = v<sub>1</sub>² + 2aΔd</>, note: 'proved on the Kinematic equations page: each one leaves out one variable' },
  { math: <>free fall: a = 9.8 m/s² [down]</>, note: '“dropped” means v₁ = 0; at the top, v₂ = 0' },
  { math: <>R = √(a² + b²), θ = tan⁻¹(<Frac n="opposite" d="adjacent" />) · cosine and sine laws when the angle isn’t 90°</>, note: 'add vectors tip-to-tail; [N 30° E] means face north, turn 30° toward east' },
]

const electricityLines = [
  { math: <>only electrons move · like charges repel · opposite charges attract</>, note: 'rubbing: the material lower in the electrostatic series takes electrons and becomes negative' },
  { math: <>contact gives the same charge · induction gives the opposite charge on the near side</>, note: 'grounding lets extra charge flow away into Earth' },
  { math: <>V = IR</>, note: 'proved on the Ohm’s law page: the slope of the V–I graph is R' },
  { math: <>series: R<sub>T</sub> = R₁ + R₂ + … &nbsp;&nbsp; parallel: <Frac n="1" d={<>R<sub>T</sub></>} /> = <Frac n="1" d="R₁" /> + <Frac n="1" d="R₂" /> + …</>, note: 'series: same current, voltages add · parallel: same voltage, currents add' },
  { math: <>P = VI &nbsp;&nbsp; E = P × t &nbsp;&nbsp; cost = E × price per kWh</>, note: 'change watts to kilowatts (divide by 1000) before finding kWh' },
  { math: <>efficiency = <Frac n="useful energy out" d="total energy in" /> × 100%</>, note: 'never more than 100%: the rest is wasted, mostly as heat' },
]

const polyLines = [
  { math: <>degree n, leading coefficient a: odd n → ends go opposite ways; even n → same way; a &gt; 0 → right end up</>, note: 'for huge x the leading term axⁿ outgrows all the others' },
  { math: <>P(x) = (x − a)Q(x) + R → P(a) = 0 × Q(a) + R = R</>, note: 'the remainder theorem: put x = a into the division statement' },
  { math: <>R = 0 ⟺ (x − a) is a factor ⟺ P(a) = 0</>, note: 'the factor theorem is the remainder theorem with no remainder' },
  { math: <>sign chart: the sign flips at each zero of odd order, and the right end has the sign of a</>, note: 'how to solve a polynomial inequality' },
  { math: <>f(x) = <Frac n="ax + b" d="cx + d" /> = <Frac n={<>a + <Frac n="b" d="x" /></>} d={<>c + <Frac n="d" d="x" /></>} /> → <Frac n="a" d="c" /> as x grows</>, note: 'divide top and bottom by x: the horizontal asymptote' },
  ...MORE_PROOFS.polynomials12,
]
const logLines = [
  { math: <>log<sub>b</sub> y = x ⟺ b<sup>x</sup> = y</>, note: 'the log is the inverse of the exponential: it returns the exponent' },
  { math: <>b<sup>m</sup> × b<sup>n</sup> = b<sup>m + n</sup> → log MN = log M + log N</>, note: 'each log law is an exponent law read backwards' },
  { math: <>(b<sup>m</sup>)<sup>k</sup> = b<sup>mk</sup> → log M<sup>k</sup> = k log M</>, note: 'the power law: it brings an unknown exponent down' },
  { math: <>b<sup>x</sup> = c → x log b = log c → x = <Frac n="log c" d="log b" /></>, note: 'take log of both sides, then divide' },
  { math: <>M = log <Par><Frac n="I" d="I₀" /></Par>, β = 10 log <Par><Frac n="I" d="I₀" /></Par>, pH = −log [H⁺]</>, note: 'log scales record the exponent of 10, so equal steps mean equal multiplying (proved on the Log scales page)' },
  { math: <>check every answer: log of zero or a negative number is undefined</>, note: 'why log equations can have extraneous roots' },
  ...MORE_PROOFS.logs12,
]
const rateLines = [
  { math: <>AROC = <Frac n="f(b) − f(a)" d="b − a" /></>, note: 'the slope of the secant through two points on the graph' },
  { math: <>IROC = slope of the tangent ≈ <Frac n="f(a + h) − f(a)" d="h" /> with tiny h</>, note: 'as h shrinks the secant turns into the tangent (proved on the Rates of change page)' },
  { math: <>(f ∘ g)(x) = f(g(x))</>, note: 'inside function first, then the outer one; the order matters' },
  { math: <>domain of f(g(x)): x is allowed in g, and g(x) is allowed in f</>, note: 'x has to make it through both functions; find this before you simplify' },
  { math: <>even: f(−x) = f(x) &nbsp;&nbsp; odd: f(−x) = −f(x)</>, note: 'a polynomial with only even powers is even; only odd powers is odd' },
  ...MORE_PROOFS.rates12,
]

const quad10Lines = [
  { math: <>(px + q)(rx + s) = prx² + (ps + qr)x + qs</>, note: 'four products (the algebra tiles page draws them as four rectangles)' },
  { math: <>x² + bx + c = (x + m)(x + n) when mn = c and m + n = b</>, note: 'factoring runs the expansion backwards' },
  { math: <>x² + bx = <Par>x + <Frac n="b" d="2" /></Par>² − <Par><Frac n="b" d="2" /></Par>²</>, note: 'completing the square: the missing corner of the square' },
  { math: <>ax² + bx + c = 0 → x = <Frac n={<>−b ± √(b² − 4ac)</>} d="2a" /></>, note: 'complete the square on the general equation; b² − 4ac decides how many roots' },
  ...MORE_PROOFS.quadratics10,
]
const geo10Lines = [
  { math: <>d = √(Δx² + Δy²)</>, note: 'the segment is the hypotenuse of a right triangle with legs Δx and Δy' },
  { math: <>M = (<Frac n={<>x₁ + x₂</>} d="2" />, <Frac n={<>y₁ + y₂</>} d="2" />)</>, note: 'the midpoint averages the endpoints' },
  { math: <>m₁ × m₂ = −1</>, note: 'turn a line 90° and its rise and run swap, with one sign flipped' },
  { math: <>x² + y² = r²</>, note: 'Pythagoras for every point a distance r from the origin' },
  { math: <>add or subtract the equations to eliminate a variable</>, note: 'the solution is the point that lies on both lines' },
  ...MORE_PROOFS.lines10,
]
const trig10Lines = [
  { math: <>similar triangles → equal ratios of matching sides</>, note: 'so in every right triangle with angle θ, opposite over hypotenuse is the same number: sin θ' },
  { math: <>SOH CAH TOA</>, note: <>sin = <Frac n="opposite" d="hypotenuse" />, cos = <Frac n="adjacent" d="hypotenuse" />, tan = <Frac n="opposite" d="adjacent" /></> },
  { math: <><Frac n="a" d="sin A" /> = <Frac n="b" d="sin B" /></>, note: 'drop an altitude h: h = b sin A = a sin B' },
  { math: <>c² = a² + b² − 2ab cos C</>, note: 'Pythagoras with a correction term; when C = 90°, cos C = 0' },
  ...MORE_PROOFS.trig10,
]

const number9Lines = [
  { math: <>a<sup>m</sup> × a<sup>n</sup> = a<sup>m + n</sup></>, note: 'count the factors: m of them, then n more' },
  { math: <><Frac n={<>a<sup>m</sup></>} d={<>a<sup>n</sup></>} /> = a<sup>m − n</sup>, so a⁰ = <Frac n={<>a<sup>n</sup></>} d={<>a<sup>n</sup></>} /> = 1</>, note: 'n factors cancel; a number divided by itself is 1' },
  { math: <>(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></>, note: 'n groups of m factors' },
  { math: <>p% = <Frac n="p" d="100" /></>, note: <>percent means “out of 100”; a p% increase multiplies by 1 + <Frac n="p" d="100" /></> },
  { math: <>I = Prt</>, note: 'simple interest: the same P × r every year, for t years' },
]
const algebra9Lines = [
  { math: <>k(a + b) = ka + kb</>, note: 'the distributive property: a rectangle k wide split into two pieces' },
  { math: <>do the same thing to both sides</>, note: 'undo operations in reverse order (the opposite of BEDMAS)' },
  { math: <>m = <Frac n="rise" d="run" /></>, note: 'the slope is the same between any two points on a line (similar triangles)' },
  { math: <>y = mx + b</>, note: 'start at b when x = 0, then add m for every step of 1 in x' },
  { math: <>equal first differences ⟺ linear</>, note: 'a constant rate of change is a straight line' },
  ...MORE_PROOFS.algebra9,
]
const geometry9Lines = [
  { math: <>a² + b² = c²</>, note: 'four copies of the triangle rearranged in a square (the Pythagoras page)' },
  { math: <>triangle angles add to 180°</>, note: 'tear off the corners and they make a straight line (the angle sum page)' },
  { math: <>A = πr²</>, note: 'cut the circle into thin slices and unroll them into a rectangle πr by r' },
  { math: <>V = (base area) × h; pyramids and cones get <Frac n="1" d="3" /></>, note: 'stack copies of the base; a point-topped shape holds one third' },
  { math: <>surface area = add the areas of the net</>, note: 'unfold the shape flat and add the pieces' },
  ...MORE_PROOFS.geometry9,
]

const derivLines = [
  { math: <>AROC = <Frac n="f(x₂) − f(x₁)" d="x₂ − x₁" /> = <Frac n="f(x + h) − f(x)" d="h" /></>, note: 'call the first point x and the run h, so x₂ = x + h: the difference quotient' },
  { math: <>f′(x) = lim<sub>h→0</sub> <Frac n="f(x + h) − f(x)" d="h" /></>, note: 'the slope of a secant, as the second point slides onto the first' },
  { math: <>(x + h)ⁿ = xⁿ + nxⁿ⁻¹h + (terms with h²) → (xⁿ)′ = nxⁿ⁻¹</>, note: 'only the second term survives dividing by h and letting h → 0 (the power rule page)' },
  { math: <>(uv)′ = u′v + uv′</>, note: 'a rectangle u by v grows by two strips, u′v and uv′; the corner is too small to count' },
  { math: <><Frac n="dy" d="dx" /> = <Frac n="dy" d="du" /> × <Frac n="du" d="dx" /></>, note: 'rates multiply: if u changes 3 times as fast as x, and y 2 times as fast as u, y changes 6 times as fast as x' },
  { math: <>(eˣ)′ = eˣ</>, note: 'e is the one base whose growth rate equals its own height' },
]
const appLines = [
  { math: <>f′(x) = 0 at a local max or min</>, note: 'the tangent is flat at the top of a hill or the bottom of a valley' },
  { math: <>f′ &gt; 0 increasing, f′ &lt; 0 decreasing</>, note: 'the sign of the slope' },
  { math: <>f″ &gt; 0 concave up, f″ &lt; 0 concave down</>, note: 'the slope itself is increasing or decreasing' },
  { math: <>v = s′, a = v′ = s″</>, note: 'velocity is the rate of change of position; acceleration of velocity' },
  { math: <>related rates: differentiate the equation with respect to t</>, note: 'chain rule on every variable that changes with time' },
  ...MORE_PROOFS.applications12,
]
const countLines = [
  { math: <>n! = n × (n − 1) × … × 1</>, note: 'fill n slots: n choices, then one fewer each time' },
  { math: <><sub>n</sub>P<sub>r</sub> = <Frac n="n!" d="(n − r)!" /></>, note: 'fill only r slots: the unused (n − r)! orders cancel' },
  { math: <>arrangements with repeats = <Frac n="n!" d="a! b! …" /></>, note: 'swapping identical letters makes no new word: divide those orders out' },
  { math: <><sub>n</sub>C<sub>r</sub> = <Frac n="n!" d="r!(n − r)!" /></>, note: 'a group has no order: divide the permutations by the r! orders of each group' },
  { math: <>routes on a grid = <sub>a + b</sub>C<sub>a</sub></>, note: 'a route is an arrangement of a E’s and b S’s; the same numbers fill Pascal’s triangle' },
  { math: <>P(A) = <Frac n="favourable outcomes" d="all outcomes" />, P(not A) = 1 − P(A)</>, note: '“at least one” is easiest as 1 − P(none)' },
  { math: <>P(A or B) = P(A) + P(B) − P(A and B)</>, note: 'the overlap is counted twice otherwise' },
  { math: <>P(B | A) = <Frac n="P(A and B)" d="P(A)" />, P(A and B) = P(A) × P(B | A)</>, note: 'given A, only the outcomes in A count' },
  ...MORE_PROOFS.counting12,
]
const distLines = [
  { math: <>E(X) = Σ x · P(x)</>, note: 'the long-run average: play many times and the average settles here' },
  { math: <>P(X = k) = <sub>n</sub>C<sub>k</sub> p<sup>k</sup>(1 − p)<sup>n − k</sup>, E(X) = np</>, note: 'binomial: one order of k successes, times the number of orders; independent trials' },
  { math: <>P(X = k) = <Frac n={<><sub>r</sub>C<sub>k</sub> × <sub>N − r</sub>C<sub>n − k</sub></>} d={<><sub>N</sub>C<sub>n</sub></>} />, E(X) = <Frac n="nr" d="N" /></>, note: 'hypergeometric: choosing without replacement' },
  { math: <>68% within 1σ, 95% within 2σ, 99.7% within 3σ</>, note: 'areas under the normal curve (the Galton board builds it)' },
  { math: <>z = <Frac n="x − μ" d="σ" /></>, note: 'how many standard deviations from the mean; the z-table gives the area to the left' },
  ...MORE_PROOFS.distributions12,
]
const statLines = [
  { math: <>μ = <Frac n="Σx" d="n" />, Σ(x − μ) = 0</>, note: 'the distances from the mean always cancel' },
  { math: <>σ = <Sqrt><Frac n="Σ(x − μ)²" d="n" /></Sqrt></>, note: 'square the distances, average them, square-root back to the data’s units; a sample divides by n − 1' },
  { math: <>r = <Frac n="Σ(x − x̄)(y − ȳ)" d="√(Σ(x − x̄)² Σ(y − ȳ)²)" /></>, note: 'add the rectangles from the mean point: positive ones up-right and down-left' },
  { math: <>m = <Frac n="Σ(x − x̄)(y − ȳ)" d="Σ(x − x̄)²" />, b = ȳ − mx̄</>, note: 'the vertex of the parabola of squared residuals; the line passes through (x̄, ȳ)' },
  { math: <>residual = actual − predicted</>, note: 'interpolate inside the data; extrapolating outside it is unreliable' },
  ...MORE_PROOFS.statistics12,
]
const vecLines = [
  { math: <>|u| = √(x² + y² + z²)</>, note: 'Pythagoras twice: across the floor, then up' },
  { math: <>u · v = |u||v| cos θ = u₁v₁ + u₂v₂ + u₃v₃</>, note: 'the cosine law on the triangle u, v, u − v makes the two forms equal' },
  { math: <>|u × v| = |u||v| sin θ</>, note: 'base × height of the parallelogram' },
  { math: <>r = r₀ + tm</>, note: 'start at a point, travel any multiple of the direction' },
  { math: <>n · (r − r₀) = 0 → Ax + By + Cz + D = 0</>, note: 'every vector lying in the plane is perpendicular to the normal' },
  ...MORE_PROOFS.vectors12,
]

export const TOOLBOX: Record<string, { title: string; body: ReactNode }> = {
  'functions-11': { title: 'Why the function rules work', body: <Derivation lines={MORE_PROOFS.functions11} /> },
  'exponential-11': { title: 'Why equal bases mean equal exponents', body: <><OneToOne /><Derivation lines={expEqLines} /><Derivation lines={MORE_PROOFS.exponential11} /></> },
  'discrete-11': { title: 'Why tₙ = a + (n − 1)d and tₙ = arⁿ⁻¹, and why constant second differences mean a quadratic', body: <><Jumps /><Derivation lines={sequenceLines} /><Derivation lines={quadSeqLines} /><Derivation lines={MORE_PROOFS.finance11} /></> },
  'trig-11': { title: 'Where the identities come from, and how to find every angle', body: <><UnitCircleProof /><Derivation lines={identityLines} /><Cast rad={false} /><Derivation lines={equationLines(false)} /></> },
  'chemistry-9': { title: 'The rules these questions use', body: <><div className="grid gap-2 sm:grid-cols-2"><div><BohrDiagram el={ELEMENTS[10]} e={11} /><p className="text-center text-sm text-muted">sodium: 2, 8, 1</p></div><div><BohrDiagram el={ELEMENTS[16]} e={18} /><p className="text-center text-sm text-muted">the chloride ion Cl⁻: 2, 8, 8</p></div></div><Derivation lines={chemistryLines} /></> },
  'biology-9': { title: 'The rules these questions use', body: <Derivation lines={biologyLines} /> },
  'space-9': { title: 'The facts these questions use', body: <Derivation lines={spaceLines} /> },
  'skills-9': { title: 'The skills these questions use', body: <Derivation lines={skillsLines} /> },
  'physics-9': { title: 'The rules these questions use', body: <Derivation lines={electricityLines} /> },
  'exam-11-physics': { title: 'The rules for Units 1–3', body: <><Derivation lines={kinematicsLines} /><Derivation lines={forcesLines} /><Derivation lines={energyLines} /></> },
  'kinematics-11': { title: 'The rules these questions use', body: <Derivation lines={kinematicsLines} /> },
  'forces-8': { title: 'The rule these questions use', body: <Derivation lines={fma8Lines} /> },
  'energy-11': { title: 'The rules these questions use', body: <Derivation lines={energyLines} /> },
  'forces-11': { title: 'The rules these questions use', body: <Derivation lines={forcesLines} /> },
  'exam-9-science': { title: 'Every rule in the course', body: <><Derivation lines={skillsLines} /><Derivation lines={chemistryLines} /><Derivation lines={biologyLines} /><Derivation lines={spaceLines} /><Derivation lines={electricityLines} /></> },
  'polynomials-12': { title: 'Why these rules work', body: <Derivation lines={polyLines} /> },
  'logs-12': { title: 'Where the log laws come from', body: <Derivation lines={logLines} /> },
  'rates-12': { title: 'Secants, tangents and compositions', body: <Derivation lines={rateLines} /> },
  'exam-12-mhf4u': { title: 'The rules for the whole course', body: <><Derivation lines={polyLines} /><Derivation lines={logLines} /><Derivation lines={MORE_PROOFS.trig12} /><Derivation lines={compoundLines} /><Derivation lines={rateLines} /></> },
  'quadratics-10': { title: 'Where the quadratic tools come from', body: <Derivation lines={quad10Lines} /> },
  'geometry-10': { title: 'Distance, midpoint, slopes and circles', body: <Derivation lines={geo10Lines} /> },
  'trig-10': { title: 'Why the trig ratios and laws work', body: <Derivation lines={trig10Lines} /> },
  'exam-10': { title: 'The rules for the whole course', body: <><Derivation lines={geo10Lines} /><Derivation lines={quad10Lines} /><Derivation lines={trig10Lines} /></> },
  'number-9': { title: 'Why the number rules work', body: <Derivation lines={number9Lines} /> },
  'algebra-9': { title: 'Why the algebra rules work', body: <Derivation lines={algebra9Lines} /> },
  'data-9': { title: 'The ideas these questions use', body: <Derivation lines={MORE_PROOFS.data9} /> },
  'geometry-9': { title: 'Where the measurement formulas come from', body: <Derivation lines={geometry9Lines} /> },
  'exam-9': { title: 'The rules for the whole course', body: <><Derivation lines={number9Lines} /><Derivation lines={algebra9Lines} /><Derivation lines={MORE_PROOFS.data9} /><Derivation lines={geometry9Lines} /></> },
  'derivatives-12': { title: 'Where the derivative rules come from', body: <Derivation lines={derivLines} /> },
  'applications-12': { title: 'What the derivative tells you', body: <Derivation lines={appLines} /> },
  'counting-12': { title: 'Why the counting rules work', body: <Derivation lines={countLines} /> },
  'distributions-12': { title: 'Why the distribution formulas work', body: <Derivation lines={distLines} /> },
  'statistics-12': { title: 'Why the statistics formulas work', body: <Derivation lines={statLines} /> },
  'exam-12-mdm4u': { title: 'The rules for the whole course', body: <><Derivation lines={countLines} /><Derivation lines={distLines} /><Derivation lines={statLines} /></> },
  'vectors-12': { title: 'Why the vector formulas work', body: <Derivation lines={vecLines} /> },
  'exam-12-mcv4u': { title: 'The rules for the whole course', body: <><Derivation lines={derivLines} /><Derivation lines={appLines} /><Derivation lines={vecLines} /></> },
  'trig-12': { title: 'Radians, and proving the compound angle formula', body: <><Derivation lines={MORE_PROOFS.trig12} /><UnitCircleProof /><Derivation lines={compoundLines} /><Cast rad /><Derivation lines={equationLines(true)} /></> },
}
