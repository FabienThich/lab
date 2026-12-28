/* oxlint-disable react/only-export-components -- a lookup of toolbox sections */
import { useState, type ReactNode } from 'react'
import { Plane } from '../components/Plane'
import { Derivation, Frac, Slider } from '../components/ui'
import { BohrDiagram, ELEMENTS } from './snc1w/chemistry'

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
  { math: <>8<sup>x</sup> = 4<sup>x + 1</sup> → (2³)<sup>x</sup> = (2²)<sup>x + 1</sup> → 2<sup>3x</sup> = 2<sup>2x + 2</sup></>, note: 'write both sides with the same base, then multiply the exponents' },
  { math: <>3x = 2x + 2, so x = 2</>, note: 'same base, so the exponents are equal (the graph above shows why)' },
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

/** Rules for the science sets, plus the one math idea that has no page of its own. Math formulas are proved on the topic pages. */
export const TOOLBOX: Record<string, { title: string; body: ReactNode }> = {
  'exponential-11': { title: 'Why equal bases mean equal exponents', body: <><OneToOne /><Derivation lines={expEqLines} /></> },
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
}
