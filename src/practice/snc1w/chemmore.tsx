/* oxlint-disable react/only-export-components -- question data file: small drawings live beside the generators */
import type { Rng } from '../../lib/rng'
import { bank, one, prob, type Fact } from '../common'
import { subs } from '../fmt'
import type { Kind, Problem } from '../types'

/* Grade 9 science (SNC1W), Chemistry: subatomic particles, periodic trends, household compounds, molecule pictures and
   product life cycles. In their own file so the old codes from chemistry.tsx still rebuild the same questions. */

const cap = (t: string) => t[0].toUpperCase() + t.slice(1)

/* =================== Subatomic particles =================== */
const PARTICLES = {
  proton: { place: 'in the nucleus', charge: 'positive (1+)', mass: 'about 1' },
  neutron: { place: 'in the nucleus', charge: 'no charge (0)', mass: 'about 1' },
  electron: { place: 'in shells around the nucleus', charge: 'negative (1−)', mass: 'almost 0' },
} as const
const PROPS = {
  place: { ask: 'Where in the atom is', all: ['in the nucleus', 'in shells around the nucleus', 'outside the atom', 'it has no fixed place in any atom'], head: 'Its location:' },
  charge: { ask: 'What is the charge of', all: ['positive (1+)', 'negative (1−)', 'no charge (0)', 'it depends on the element'], head: 'Its charge:' },
  mass: { ask: 'If a proton has a relative mass of 1, what is the relative mass of', all: ['about 1', 'almost 0', 'about 2', 'about 1000'], head: 'Its relative mass:' },
} as const
const CLUES: [string, keyof typeof PARTICLES, string][] = [
  ['It is in the nucleus and has a positive charge.', 'proton', 'the only positive particle in an atom'],
  ['It is in the nucleus and has no charge.', 'neutron', 'neutral, so its name is easy to remember'],
  ['It moves around the nucleus and has a negative charge.', 'electron', 'electrons fill the shells'],
  ['It has almost no mass compared with the other two.', 'electron', 'it takes about 1840 electrons to match one proton'],
  ['The number of these decides which element an atom is.', 'proton', 'the atomic number counts the protons'],
  ['An atom gains or loses these to become an ion.', 'electron', 'the nucleus stays the same'],
  ['It has about the same mass as a proton, but no charge.', 'neutron', 'both have a relative mass of about 1'],
]
const PARTICLE_FACTS: Fact[] = [
  { q: 'Which particles make up almost all of an atom’s mass?', a: 'protons and neutrons', wrong: [['protons and electrons', 'Electrons have almost no mass.'], ['neutrons only', 'Protons have about the same mass as neutrons.'], ['electrons only', 'Electrons have almost no mass.']], why: 'so almost all the mass is in the nucleus' },
  { q: 'What takes up most of the space in an atom?', a: 'the region where the electrons move', wrong: [['the nucleus', 'The nucleus is tiny compared with the atom.'], ['the protons', 'They are packed into the tiny nucleus.'], ['the neutrons', 'They are packed into the tiny nucleus.']], why: 'an atom is mostly empty space' },
  { q: 'Why does an atom have no overall charge?', a: 'it has equal numbers of protons and electrons', wrong: [['it has equal numbers of protons and neutrons', 'Neutrons have no charge, so they can’t cancel anything.'], ['none of its particles are charged', 'Protons and electrons are charged.'], ['the neutrons cancel the protons', 'Neutrons have no charge.']], why: 'the positive and negative charges cancel' },
  { q: 'What is the charge of any atom’s nucleus?', a: 'positive', wrong: [['negative', 'The negative electrons are outside the nucleus.'], ['neutral', 'It holds positive protons and neutral neutrons.'], ['it depends on the electrons', 'The electrons are outside the nucleus.']], why: 'protons are positive and neutrons have no charge' },
  { q: 'In a Bohr–Rutherford diagram, what is written in the centre?', a: 'the numbers of protons and neutrons', wrong: [['the number of electrons', 'Electrons go on the rings.'], ['the valence electrons', 'They go on the outer ring.'], ['the element’s symbol only', 'The nucleus shows its particles.']], why: 'the centre is the nucleus' },
]
const particleFact = bank(PARTICLE_FACTS)
const NAMES = ['proton', 'neutron', 'electron'] as const
function particles9(rng: Rng): Problem {
  const mode = rng.pick(['prop', 'prop', 'clue', 'clue', 'fact'] as const)
  if (mode === 'fact') return particleFact(rng)
  if (mode === 'clue') {
    const [text, who, why] = rng.pick(CLUES)
    return prob(<>Which particle is described?<span className="mt-2 block text-lg">{text}</span></>, [one(rng, 'The particle:', who, [...NAMES.filter((n) => n !== who), 'nucleus'].map((n) => [n, n === 'nucleus' ? 'The nucleus is the centre of the atom, not a single particle.' : `${cap(n)}: ${PARTICLES[n as 'proton'].place}, ${PARTICLES[n as 'proton'].charge}.`]))], [{ math: <>{who}</>, note: why }])
  }
  // the mass question compares with a proton, so it never asks about the proton itself
  const key = rng.pick(['place', 'charge', 'mass'] as const), who = rng.pick(key === 'mass' ? NAMES.slice(1) : NAMES), p = PROPS[key], right = PARTICLES[who][key]
  return prob(<>{p.ask} {who === 'electron' ? 'an' : 'a'} <strong>{who}</strong>?</>, [one(rng, p.head, right, p.all.filter((x) => x !== right).map((x) => {
    const own = NAMES.filter((n) => PARTICLES[n][key] === x)
    return [x, own.length ? `That describes the ${own.join(' and the ')}.` : `Compare the three particles in a Bohr–Rutherford diagram.`]
  }))], [{ math: <>{who}: {right}</>, note: `${PARTICLES[who].place}; charge: ${PARTICLES[who].charge}; relative mass: ${PARTICLES[who].mass}` }])
}

/* =================== Patterns in the periodic table =================== */
const GROUPS: { name: string; group: number; els: string[]; clue: string }[] = [
  { name: 'alkali metals', group: 1, els: ['lithium', 'sodium', 'potassium'], clue: 'soft, shiny metals that react strongly with water' },
  { name: 'alkaline earth metals', group: 2, els: ['beryllium', 'magnesium', 'calcium'], clue: 'reactive metals with 2 valence electrons' },
  { name: 'halogens', group: 17, els: ['fluorine', 'chlorine', 'bromine'], clue: 'very reactive non-metals with 7 valence electrons' },
  { name: 'noble gases', group: 18, els: ['helium', 'neon', 'argon'], clue: 'colourless gases that hardly ever react' },
]
const ORDER: { family: string; els: string[]; most: string; why: string }[] = [
  { family: 'alkali metals (group 1)', els: ['lithium', 'sodium', 'potassium', 'rubidium'], most: 'rubidium', why: 'going down group 1, the outer electron is farther from the nucleus and easier to lose' },
  { family: 'alkaline earth metals (group 2)', els: ['beryllium', 'magnesium', 'calcium', 'strontium'], most: 'strontium', why: 'going down group 2, the outer electrons are easier to lose' },
  { family: 'halogens (group 17)', els: ['fluorine', 'chlorine', 'bromine', 'iodine'], most: 'fluorine', why: 'going up group 17, the outer shell is closer to the nucleus and pulls in an electron more strongly' },
]
const MYSTERY: [string, string, string][] = [
  ['It is shiny, bends without breaking, and conducts electricity.', 'a metal', 'metals are malleable, shiny and good conductors'],
  ['It is a dull yellow solid that crumbles and does not conduct electricity.', 'a non-metal', 'solid non-metals are dull, brittle and poor conductors'],
  ['It is shiny but brittle, and conducts electricity only a little.', 'a metalloid', 'metalloids have some properties of metals and some of non-metals'],
  ['It is a gas that glows in signs and never reacts.', 'a noble gas', 'noble gases have full outer shells'],
  ['It is a silvery liquid at room temperature and conducts electricity.', 'a metal', 'this is mercury, the only metal that is liquid at room temperature'],
  ['It is a shiny solid that can be pulled into wire.', 'a metal', 'being ductile is a property of metals'],
]
const TREND_FACTS: Fact[] = [
  { q: 'Why do elements in the same group have similar chemical properties?', a: 'they have the same number of valence electrons', wrong: [['they have the same number of shells', 'That is true across a period (a row).'], ['they have the same mass', 'Masses increase down a group.'], ['they have the same number of protons', 'Every element has a different number of protons.']], why: 'valence electrons are the ones that react' },
  { q: 'Why do atoms get bigger as you go down a group?', a: 'each period adds another electron shell', wrong: [['they have more neutrons', 'Neutrons are in the tiny nucleus.'], ['they lose electrons', 'Going down, atoms have more electrons.'], ['they have more valence electrons', 'The number of valence electrons stays the same in a group.']], why: 'more shells means the outer electrons are farther out' },
  { q: 'Going from left to right across a period, how do the elements change?', a: 'from metals to metalloids to non-metals', wrong: [['from non-metals to metals', 'Metals are on the left.'], ['from gases to solids', 'The gases are mostly on the right.'], ['they all stay metals', 'Only the left and centre are metals.']], why: 'the staircase line separates metals from non-metals' },
  { q: 'Why do noble gases hardly ever react?', a: 'their outer shell is full', wrong: [['they have no electrons', 'Helium has 2, neon has 10.'], ['they are metals', 'They are non-metals.'], ['they are too heavy', 'Helium is one of the lightest elements.']], why: 'they don’t need to gain, lose or share electrons' },
  { q: 'What did Mendeleev do when a property didn’t fit his periodic table?', a: 'he left a gap for an element not yet discovered', wrong: [['he threw the element out', 'He kept the pattern and trusted it.'], ['he put the elements in alphabetical order', 'He used mass and properties.'], ['he counted the protons', 'Protons weren’t known yet.']], why: 'elements such as gallium were later found, and they matched his predictions' },
]
const trendFact = bank(TREND_FACTS)
function trends9(rng: Rng): Problem {
  const mode = rng.pick(['react', 'react', 'like', 'like', 'family', 'mystery', 'fact'] as const)
  if (mode === 'fact') return trendFact(rng)
  if (mode === 'mystery') {
    const [text, a, why] = rng.pick(MYSTERY)
    const rest = ['a metal', 'a non-metal', 'a metalloid', 'a noble gas'].filter((x) => x !== a && !(a === 'a noble gas' && x === 'a non-metal') && !(a === 'a non-metal' && x === 'a noble gas'))
    return prob(<>Which of these is the unknown element most likely to be?<span className="mt-2 block text-lg">{text}</span></>, [one(rng, 'It is most likely:', a, [...rest, 'a compound'].slice(0, 3).map((x) => [x, x === 'a compound' ? 'The question says it is an element.' : 'Compare its shine, how it bends, and how well it conducts.']))], [{ math: <>{a}</>, note: why }])
  }
  if (mode === 'family') {
    const g = rng.pick(GROUPS)
    return prob(<>Which family of elements is described?<span className="mt-2 block text-lg">{cap(g.clue)}.</span></>, [one(rng, 'The family:', g.name, GROUPS.filter((x) => x !== g).map((x) => [x.name, `${cap(x.name)} are ${x.clue}.`]))], [{ math: <>{g.name} (group {g.group})</>, note: g.clue }])
  }
  if (mode === 'like') {
    const g = rng.pick(GROUPS), [a, b] = rng.shuffle(g.els)
    const others = rng.shuffle(GROUPS.filter((x) => x !== g)).map((x): [string, string] => { const el = rng.pick(x.els); return [el, `${cap(el)} is in group ${x.group}, not group ${g.group}.`] })
    return prob(<>Which element has chemical properties most like <strong>{a}</strong>?</>, [one(rng, 'Most similar:', b, others)], [{ math: <>{a} and {b}: group {g.group}</>, note: `both are ${g.name}, with the same number of valence electrons` }])
  }
  const o = rng.pick(ORDER), most = rng.chance(0.6)
  const least = o.most === o.els[0] ? o.els[3] : o.els[0], right = most ? o.most : least
  return prob(<>These {o.family} are listed from top to bottom: {o.els.join(', ')}. Which is the <strong>{most ? 'most' : 'least'}</strong> reactive?</>, [one(rng, `The ${most ? 'most' : 'least'} reactive:`, right, o.els.filter((e) => e !== right).map((e) => [e, o.family.startsWith('halogens') ? 'Halogens are most reactive at the TOP of the group.' : 'These metals are most reactive at the BOTTOM of the group.']))], [{ math: <>{right}</>, note: o.why }])
}

/* =================== Household compounds =================== */
const HOUSE: { name: string; formula: string; use: string }[] = [
  { name: 'baking soda', formula: 'NaHCO₃', use: 'a white powder that makes muffins rise by releasing carbon dioxide' },
  { name: 'table salt', formula: 'NaCl', use: 'white crystals used to season food and melt ice on roads' },
  { name: 'table sugar', formula: 'C₁₂H₂₂O₁₁', use: 'sweet white crystals that turn brown when heated' },
  { name: 'vinegar (acetic acid in water)', formula: 'C₂H₄O₂', use: 'a sour liquid used in pickles and to clean kettles' },
  { name: 'ammonia', formula: 'NH₃', use: 'a strong-smelling gas dissolved in water to clean windows' },
  { name: 'hydrogen peroxide', formula: 'H₂O₂', use: 'a liquid that bubbles on cuts and breaks down into water and oxygen' },
  { name: 'chalk (calcium carbonate)', formula: 'CaCO₃', use: 'a white solid used for writing and in some stomach tablets' },
  { name: 'natural gas (methane)', formula: 'CH₄', use: 'a flammable gas that heats many homes' },
]
const HOUSE_PROPS: [string, 'chemical' | 'physical', string][] = [
  ['Baking soda fizzes when vinegar is added.', 'chemical', 'a new substance, carbon dioxide, forms'],
  ['Table salt dissolves in water.', 'physical', 'evaporate the water and the salt is still there'],
  ['Natural gas burns in air.', 'chemical', 'it changes into carbon dioxide and water'],
  ['Vinegar has a sour smell.', 'physical', 'you can smell it without changing it into something new'],
  ['Hydrogen peroxide breaks down into water and oxygen in light.', 'chemical', 'new substances form, so it is kept in a dark bottle'],
  ['Table sugar is made of white crystals.', 'physical', 'colour and crystal shape are seen without changing it'],
  ['Vinegar removes the scale inside a kettle by reacting with it.', 'chemical', 'the scale turns into new substances'],
  ['Pure table salt melts at 801 °C.', 'physical', 'melting changes the state, not the substance'],
]
const HOUSE_FACTS: Fact[] = [
  { q: 'Why must bleach never be mixed with ammonia or vinegar?', a: 'the reaction makes a poisonous gas', wrong: [['the bleach stops cleaning', 'The real danger is to your lungs.'], ['the mixture freezes', 'No: it reacts and gives off gas.'], ['it only smells bad', 'The gas can kill.']], why: 'read the hazard symbols and labels, and never mix cleaners' },
  { q: 'Baking soda and vinegar are mixed. Which gas makes the bubbles?', a: 'carbon dioxide', wrong: [['oxygen', 'Hydrogen peroxide gives off oxygen.'], ['hydrogen', 'Some metals in acid give off hydrogen.'], ['chlorine', 'That is the danger when bleach meets an acid.']], why: 'it puts out a burning match held above the cup' },
  { q: 'Sodium is a metal that reacts with water, and chlorine is a poisonous gas. Why is table salt (NaCl) safe to eat?', a: 'a compound has different properties from its elements', wrong: [['there is very little of each element', 'It is 100% sodium and chlorine, joined together.'], ['the elements cancel out by mass', 'Bonding changes the properties, not the mass.'], ['the salt has been cooked', 'It is safe because the elements are bonded.']], why: 'bonding makes a new substance' },
  { q: 'Which household product is a strong base that can burn skin?', a: 'drain cleaner', wrong: [['vinegar', 'Vinegar is a weak acid.'], ['lemon juice', 'Lemon juice is a weak acid.'], ['table salt', 'Salt is neutral.']], why: 'its label has the corrosive hazard symbol' },
  { q: 'A splint that is glowing bursts into flame in a test tube of gas. Which gas is it?', a: 'oxygen', wrong: [['carbon dioxide', 'Carbon dioxide puts a flame out.'], ['hydrogen', 'Hydrogen makes a “pop” with a burning splint.'], ['nitrogen', 'Nitrogen puts a flame out.']], why: 'things burn faster in oxygen' },
  { q: 'A burning splint makes a “pop” in a test tube of gas. Which gas is it?', a: 'hydrogen', wrong: [['oxygen', 'Oxygen relights a glowing splint.'], ['carbon dioxide', 'Carbon dioxide puts the flame out.'], ['helium', 'Helium doesn’t burn.']], why: 'the pop is a tiny explosion of hydrogen with oxygen' },
]
const houseFact = bank(HOUSE_FACTS)
function household(rng: Rng): Problem {
  const mode = rng.pick(['formula', 'use', 'prop', 'fact'] as const)
  if (mode === 'fact') return houseFact(rng)
  if (mode === 'prop') {
    const [text, kind, why] = rng.pick(HOUSE_PROPS)
    return prob(<>Which kind of property is this?<span className="mt-2 block text-lg">{text}</span></>, [one(rng, 'It is a:', `${kind} property`, [
      [`${kind === 'chemical' ? 'physical' : 'chemical'} property`, 'Ask: does a new substance form?'], ['quantitative observation only', 'Decide first if a new substance forms.'], ['property of a mixture, not a substance', 'It describes how the substance itself behaves.'],
    ])], [{ math: <>{kind} property</>, note: why }])
  }
  const s = rng.pick(HOUSE), others = rng.shuffle(HOUSE.filter((x) => x !== s)).slice(0, 3)
  if (mode === 'formula') return prob(<>Which household product contains the compound <strong className="math">{s.formula}</strong>?</>, [one(rng, 'The product:', s.name, others.map((o) => [o.name, `Its formula is ${o.formula}.`]))], [{ math: <>{s.formula}: {s.name}</>, note: s.use }])
  return prob(<>Which household compound is described?<span className="mt-2 block text-lg">{cap(s.use)}.</span></>, [one(rng, 'The compound:', s.name, others.map((o) => [o.name, `That is ${o.use}.`]))], [{ math: <>{s.name}: {s.formula}</>, note: s.use }])
}

/* =================== From a picture to a formula =================== */
type Atom = [string, number, number]
const FILL: Record<string, string> = { H: 'var(--color-panel)', O: 'var(--color-bad)', C: 'var(--color-muted)', N: 'var(--color-side-a)', Cl: 'var(--color-side-c)' }
const SIZE: Record<string, number> = { H: 15, O: 21, C: 22, N: 21, Cl: 25 }
const MOLS: { name: string; f: [string, number][]; atoms: Atom[]; wrong: [string, string][] }[] = [
  { name: 'water', f: [['H', 2], ['O', 1]], atoms: [['O', 0, -6], ['H', -26, 14], ['H', 26, 14]], wrong: [['HO₂', 'There are two H atoms and one O atom.'], ['H₂O₂', 'Count the O atoms again.'], ['HO', 'Count the H atoms again.']] },
  { name: 'carbon dioxide', f: [['C', 1], ['O', 2]], atoms: [['C', 0, 0], ['O', -36, 0], ['O', 36, 0]], wrong: [['CO', 'There are two O atoms.'], ['C₂O', 'There is one C atom and two O atoms.'], ['CO₃', 'Count the O atoms again.']] },
  { name: 'methane', f: [['C', 1], ['H', 4]], atoms: [['C', 0, 0], ['H', 0, -33], ['H', 33, 0], ['H', 0, 33], ['H', -33, 0]], wrong: [['CH₃', 'Count the H atoms again.'], ['C₄H', 'There is one C atom and four H atoms.'], ['CH₅', 'Count the H atoms again.']] },
  { name: 'ammonia', f: [['N', 1], ['H', 3]], atoms: [['N', 0, -6], ['H', -31, 7], ['H', 0, 27], ['H', 31, 7]], wrong: [['NH₄', 'Count the H atoms again.'], ['N₃H', 'There is one N atom and three H atoms.'], ['NH₂', 'Count the H atoms again.']] },
  { name: 'oxygen gas', f: [['O', 2]], atoms: [['O', -18, 0], ['O', 18, 0]], wrong: [['O', 'The two atoms are joined into one molecule.'], ['2O', 'That means two separate atoms.'], ['O₃', 'Count the atoms again.']] },
  { name: 'nitrogen gas', f: [['N', 2]], atoms: [['N', -18, 0], ['N', 18, 0]], wrong: [['N', 'The two atoms are joined into one molecule.'], ['2N', 'That means two separate atoms.'], ['N₃', 'Count the atoms again.']] },
  { name: 'hydrogen peroxide', f: [['H', 2], ['O', 2]], atoms: [['O', -18, 0], ['O', 18, 0], ['H', -44, -16], ['H', 44, 16]], wrong: [['H₂O', 'There are two O atoms.'], ['HO', 'The formula counts every atom in the molecule.'], ['H₂O₃', 'Count the O atoms again.']] },
  { name: 'hydrogen chloride', f: [['H', 1], ['Cl', 1]], atoms: [['Cl', 6, 0], ['H', -28, 0]], wrong: [['HCl₂', 'There is only one Cl atom.'], ['H₂Cl', 'There is only one H atom.'], ['HCL', 'The second letter of a symbol is lower case.']] },
  { name: 'carbon monoxide', f: [['C', 1], ['O', 1]], atoms: [['C', -18, 0], ['O', 19, 0]], wrong: [['CO₂', 'There is only one O atom.'], ['Co', 'Co is cobalt: O needs a capital letter.'], ['C₂O', 'There is only one C atom.']] },
]
const write = (f: [string, number][]) => f.map(([s, n]) => s + (n > 1 ? subs(n) : '')).join('')
function MolPic({ atoms, n }: { atoms: Atom[]; n: number }) {
  return (
    <svg viewBox={`-72 -58 ${144 * n} 116`} className="mx-auto w-full" style={{ maxWidth: `${10 * n}rem` }} role="img" aria-label="a model of molecules">
      {Array.from({ length: n }, (_, k) => (
        <g key={k} transform={`translate(${144 * k} 0)`}>
          {atoms.map(([s, x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={SIZE[s]} fill={FILL[s]} stroke="var(--color-ink)" strokeWidth={1.5} />
              <text x={x} y={y + 5.5} textAnchor="middle" fontSize={16} fontWeight={700} fill={s === 'H' ? 'var(--color-ink)' : 'var(--color-page)'}>{s}</text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
function molpic(rng: Rng): Problem {
  const m = rng.pick(MOLS), mode = rng.pick(['formula', 'formula', 'many', 'many', 'kind'] as const)
  const f = write(m.f), per = m.f.reduce((a, [, k]) => a + k, 0)
  const read = m.f.map(([s, k]) => `${k} ${s}`).join(' and ')
  if (mode === 'formula') return prob(<>What is the chemical formula of the molecule in the picture?</>, [one(rng, 'The formula:', f, m.wrong)], [{ math: <>atoms: {read}</>, note: 'count each kind of atom' }, { math: <>{f}</>, note: `${m.name}: a small number after a symbol counts that atom; a 1 is not written` }], undefined, () => <MolPic atoms={m.atoms} n={1} />)
  if (mode === 'kind') {
    const right = m.f.length > 1 ? 'a molecule of a compound' : 'a molecule of an element'
    return prob(<>Which of these does the picture of <strong>{f}</strong> show?</>, [one(rng, 'It shows:', right, [
      [m.f.length > 1 ? 'a molecule of an element' : 'a molecule of a compound', m.f.length > 1 ? 'It has two different kinds of atoms.' : 'Both atoms are the same kind.'], ['a mixture', 'The atoms are bonded together, not just mixed.'], ['single atoms', 'The atoms are joined together.'],
    ])], [{ math: <>{f}: {right}</>, note: m.f.length > 1 ? 'different kinds of atoms joined together make a compound' : 'an element has only one kind of atom, even when the atoms are joined' }], undefined, () => <MolPic atoms={m.atoms} n={1} />)
  }
  const n = rng.pick([2, 3])
  const right = `${n}${f}`, inside = write(m.f.map(([s, k]): [string, number] => [s, k * n]))
  return prob(<>How do you write what the picture shows: <strong>{n} molecules</strong> of {m.name}?</>, [one(rng, 'Write it as:', right, [
    [inside, 'Small numbers count atoms inside ONE molecule. These are separate molecules.'], [`${f}${subs(n)}`, 'The number of molecules goes in front.'], [`${n + 1}${f}`, 'Count the molecules again.'], [f, `That is one molecule; there are ${n}.`],
  ])], [{ math: <>one molecule: {f}</>, note: `${read}, so ${per} atoms` }, { math: <>{right}</>, note: `the number in front counts molecules: ${n} × ${per} = ${n * per} atoms in all` }], () => (m.atoms.length === per ? null : 'picture and formula differ'), () => <MolPic atoms={m.atoms} n={n} />)
}

/* =================== The life of a product =================== */
const STAGES = ['getting the raw materials', 'manufacturing', 'use', 'disposal or recycling'] as const
const LIFE: [string, (typeof STAGES)[number], string][] = [
  ['Bauxite is mined to get aluminum.', STAGES[0], 'mining can destroy habitat and leave waste rock'],
  ['Oil is pumped from the ground to make plastic.', STAGES[0], 'most plastics start as fossil fuels'],
  ['Trees are cut down to make paper.', STAGES[0], 'replanting makes this stage more sustainable'],
  ['Lithium is taken from salt lakes for phone batteries.', STAGES[0], 'it uses a lot of water in dry places'],
  ['Melted plastic is shaped into bottles in a factory.', STAGES[1], 'factories use energy and can pollute air and water'],
  ['Computer chips are etched with strong acids.', STAGES[1], 'the acids must be treated before they are released'],
  ['A phone is charged every night for three years.', STAGES[2], 'using a product takes energy too'],
  ['A car burns gasoline on the way to school.', STAGES[2], 'most of a gasoline car’s emissions come from driving it'],
  ['An old laptop is taken apart to recover gold and copper.', STAGES[3], 'recovering metals means less mining'],
  ['A plastic bag sits in a landfill for hundreds of years.', STAGES[3], 'most plastics break down very slowly'],
]
const LIFE_FACTS: Fact[] = [
  { q: 'Recycling an aluminum can uses about 95% less energy than making a new one. Why?', a: 'the aluminum doesn’t have to be taken out of its ore again', wrong: [['recycled cans are smaller', 'The can is the same size.'], ['recycling needs no energy', 'It needs some, but much less.'], ['aluminum is no longer a metal after use', 'It stays the same element.']], why: 'separating aluminum from its ore takes a lot of electricity' },
  { q: 'What is a bioplastic?', a: 'a plastic made from plants such as corn', wrong: [['a plastic that is alive', 'It is made from plants, but it isn’t living.'], ['any plastic that is green', 'The colour has nothing to do with it.'], ['a plastic made from oil', 'That is ordinary plastic.']], why: 'it uses less oil, but it needs farmland, and some kinds need special composting' },
  { q: 'What are nanomaterials?', a: 'materials with parts billionths of a metre in size', wrong: [['very heavy metals', 'It is about size, not mass.'], ['materials found only in space', 'They are in sunscreen, clothing and electronics.'], ['materials with no atoms', 'All matter is made of atoms.']], why: 'at that size, a substance can have new and useful properties' },
  { q: 'Nanosilver in socks kills the bacteria that cause smells. What is a concern?', a: 'it washes out and may harm helpful bacteria in water', wrong: [['it makes the socks too heavy', 'The amount of silver is tiny.'], ['it turns water into silver', 'Elements don’t change into others in the wash.'], ['it uses up oxygen', 'The concern is its effect on living things.']], why: 'new technologies are tested for harm as well as benefits' },
  { q: 'Which choice reduces a product’s impact the most?', a: 'buying less and using it longer', wrong: [['recycling it after one use', 'Recycling helps, but it still takes energy.'], ['throwing it in the garbage', 'That wastes the materials.'], ['buying a new one every year', 'That repeats the mining and manufacturing.']], why: 'reduce comes first, then reuse, then recycle' },
  { q: 'Why are microplastics a problem?', a: 'animals eat them and they move up the food chain', wrong: [['they dissolve in water', 'They don’t dissolve; they stay as tiny pieces.'], ['they are too big to move', 'They are smaller than 5 mm.'], ['they turn into oxygen', 'They stay plastic for a very long time.']], why: 'they come from bags, tires and clothing that break into pieces' },
  { q: 'Why should old batteries go to a special drop-off, not the garbage?', a: 'metals in them can leak into soil and water', wrong: [['they are too heavy for a garbage bin', 'The problem is what is inside them.'], ['they still have enough energy to run a home', 'They have very little left.'], ['they rot and smell', 'Batteries don’t rot.']], why: 'the metals can also be used again' },
  { q: 'Which question helps you assess a product’s social impact?', a: 'Are the miners and factory workers safe and paid fairly?', wrong: [['What is its melting point?', 'That is a physical property.'], ['How much carbon dioxide does it release?', 'That is an environmental impact.'], ['How much does it cost to make?', 'That is an economic impact.']], why: 'social impacts are about people and communities' },
]
const lifeFact = bank(LIFE_FACTS)
function lifecycle(rng: Rng): Problem {
  if (rng.chance(0.5)) return lifeFact(rng)
  const [text, stage, why] = rng.pick(LIFE)
  return prob(<>Which stage of a product’s life cycle is this?<span className="mt-2 block text-lg">{text}</span></>, [one(rng, 'The stage:', stage, STAGES.filter((s) => s !== stage).map((s) => [s, 'The order is: raw materials, manufacturing, use, then disposal or recycling.']))], [{ math: <>{stage}</>, note: why }])
}

export const chemistryKinds2: Kind[] = [
  { id: 'particles9', label: 'Location, charge & mass of particles', group: 'Atoms', make: particles9 },
  { id: 'trends9', label: 'Patterns in the periodic table', group: 'Periodic table', make: trends9 },
  { id: 'household', label: 'Household compounds', group: 'Matter', make: household },
  { id: 'molpic', label: 'Picture to formula', group: 'Compounds', make: molpic },
  { id: 'lifecycle', label: 'Product life cycles & new materials', group: 'Compounds', make: lifecycle },
]
