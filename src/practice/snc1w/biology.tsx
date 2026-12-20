/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 science (SNC1W), Biology: sustainable ecosystems and human activity. Practice only, test-style. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const one = (rng: Rng, ask: ReactNode, right: string, wrong: [string, ReactNode][]): PStep => ({
  ask,
  choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))),
})
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
/** a whole number with thousands separators, e.g. 50 000 kJ written 50,000 */
const big = (x: number) => (Math.abs(x - Math.round(x)) < 1e-6 ? Math.round(x).toLocaleString('en-CA') : nm(x, 4))
/** a small concentration with three significant figures, never rounded to 0 */
const ppm = (x: number) => nm(x, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)))))

/* =================== Ecosystem basics =================== */
const BIOTIC = ['grass', 'a deer', 'mould on bread', 'bacteria in the soil', 'a fallen log', 'a mushroom', 'an earthworm', 'algae in a pond', 'a hawk', 'a pine tree']
const ABIOTIC = ['sunlight', 'temperature', 'water', 'soil minerals', 'wind', 'rocks', 'the amount of rainfall', 'oxygen in the air', 'the pH of a lake', 'snow cover']
function biotic(rng: Rng): Problem {
  const wantBiotic = rng.chance(0.5)
  const right = rng.pick(wantBiotic ? BIOTIC : ABIOTIC)
  const others = rng.shuffle(wantBiotic ? ABIOTIC : BIOTIC).slice(0, 3)
  const steps = [one(rng, `Which is ${wantBiotic ? 'biotic' : 'abiotic'}?`, right, others.map((o) => [o, wantBiotic ? `${cap(o)} is not alive and never was: abiotic.` : `${cap(o)} is living, or was once living: biotic.`]))]
  return prob(<>Which of these is an <strong>{wantBiotic ? 'biotic' : 'abiotic'}</strong> factor in an ecosystem?</>, steps, [
    { math: <>{right}: {wantBiotic ? 'biotic' : 'abiotic'}</>, note: wantBiotic ? 'biotic factors are living things, or things that were once alive (a dead log, fallen leaves)' : 'abiotic factors are the non-living parts: light, water, temperature, soil, air' },
  ])
}

const CHAINS: string[][] = [
  ['grass', 'grasshopper', 'frog', 'snake', 'hawk'],
  ['phytoplankton', 'krill', 'cod', 'seal', 'polar bear'],
  ['algae', 'zooplankton', 'minnow', 'pike', 'osprey'],
  ['clover', 'rabbit', 'fox'],
  ['seeds', 'mouse', 'snake', 'owl'],
  ['maple leaves', 'caterpillar', 'robin', 'hawk'],
  ['acorns', 'squirrel', 'fox'],
  ['grass', 'deer', 'wolf'],
  ['pondweed', 'tadpole', 'dragonfly larva', 'trout', 'heron'],
]
const LEVEL = ['producer', 'primary consumer', 'secondary consumer', 'tertiary consumer', 'quaternary consumer']
const LEVEL_WHY = [
  'makes its own food by photosynthesis',
  'eats the producer: a herbivore',
  'eats the primary consumer',
  'eats the secondary consumer',
  'eats the tertiary consumer',
]
function roles(rng: Rng): Problem {
  const chain = rng.pick(CHAINS)
  const i = rng.int(0, chain.length - 1)
  const who = chain[i]
  const shown = <Big>{chain.join(' → ')}</Big>
  if (rng.chance(0.5)) {
    const wrong: [string, ReactNode][] = LEVEL.slice(0, Math.max(4, chain.length)).filter((l) => l !== LEVEL[i]).map((l, k) => [l, k < i ? 'Count the arrows: each step along the chain is one level higher.' : `Start counting at the producer (the ${chain[0]}).`])
    wrong.push(['decomposer', 'Decomposers break down dead matter; they are not part of this chain.'])
    const steps = [one(rng, `The ${who} is a…`, LEVEL[i], wrong)]
    return prob(<>In this food chain, what is the role of the <strong>{who}</strong>?{shown}</>, steps, [
      { math: <>{who}: {LEVEL[i]}</>, note: `it ${LEVEL_WHY[i]}` },
      { math: <>the arrows point the way energy flows</>, note: 'from the food to the one that eats it' },
    ])
  }
  const steps: PStep[] = [{ ask: 'Trophic level:', choices: numChoices(rng, i + 1, [[i, 'The producer is trophic level 1, not 0.'], [chain.length - i, 'Count from the producer at the start of the chain.'], [i + 2, 'Count again from the producer.']], (x) => nm(x), () => rng.int(1, chain.length)) }]
  return prob(<>What trophic level is the <strong>{who}</strong> in this food chain?{shown}</>, steps, [
    { math: <>{chain.slice(0, i + 1).map((c, k) => `${c} (${k + 1})`).join(' → ')}</>, note: 'producers are level 1; each feeding step adds 1' },
  ])
}

/* =================== Energy flow =================== */
function energy10(rng: Rng): Problem {
  const E = rng.pick([1000, 5000, 10000, 20000, 50000, 100000, 200000])
  const L = rng.int(2, 4)
  const got = E * 0.1 ** (L - 1)
  const level = LEVEL[L - 1]
  if (rng.chance(0.65)) {
    const steps: PStep[] = [{ ask: `Energy reaching the ${level}s:`, choices: numChoices(rng, got, [[E * 0.1 ** L, 'Producers are level 1: only multiply by 10% for each step AFTER them.'], [E * 0.1 ** (L - 2), `Count the steps: from level 1 to level ${L} is ${L - 1} steps.`], [E * 0.9 ** (L - 1), 'About 10% is PASSED ON at each step; 90% is used or lost as heat.'], [E - 10 * (L - 1), 'Take 10% of the energy each step (multiply by 0.1); don’t subtract 10.']], (x) => `${big(x)} kJ`, () => got * rng.pick([2, 5, 0.5, 100])) }]
    return prob(<>The producers in an ecosystem store <strong>{big(E)} kJ</strong> of energy. Using the 10% rule, about how much reaches the <strong>{level}s</strong> (trophic level {L})?</>, steps, [
      { math: <>{big(E)} × 0.1{L > 2 ? <sup>{L - 1}</sup> : ''} = {big(got)} kJ</>, note: `${L - 1} step${L > 2 ? 's' : ''} from level 1, keeping 10% each time` },
      { math: <>the other 90% each step</>, note: 'is used for life processes (moving, growing, keeping warm) or lost as heat' },
    ], () => (Math.abs(got * 10 ** (L - 1) - E) < 1e-6 * E ? null : 'energy wrong'))
  }
  const steps: PStep[] = [{ ask: 'Energy stored by the producers:', choices: numChoices(rng, E, [[got * 10 ** L, 'The producers are level 1: multiply by 10 once for each step back to them.'], [got * 10 ** (L - 2), `Count the steps back to level 1: there are ${L - 1}.`], [got / 10, 'Going back down the chain, the energy gets BIGGER: multiply by 10.']], (x) => `${big(x)} kJ`, () => E * rng.pick([2, 5, 0.5])) }]
  return prob(<>About <strong>{big(got)} kJ</strong> of energy reaches the <strong>{level}s</strong> (trophic level {L}). Using the 10% rule, about how much energy did the producers store?</>, steps, [
    { math: <>{big(got)} × 10{L > 2 ? <sup>{L - 1}</sup> : ''} = {big(E)} kJ</>, note: 'each level has only 10% of the level below, so going back down multiply by 10 for each step' },
  ])
}

function biomag(rng: Rng): Problem {
  const chain = rng.pick(CHAINS.filter((c) => c.length >= 4))
  const c0 = rng.pick([0.002, 0.005, 0.01, 0.02, 0.05])
  const k = rng.pick([5, 10, 10])
  const L = rng.int(3, chain.length)
  const top = c0 * k ** (L - 1)
  const steps: PStep[] = [{ ask: `Concentration in the ${chain[L - 1]}:`, choices: numChoices(rng, top, [[c0 * k ** L, `The ${chain[0]} is level 1: count the steps after it.`], [c0 * k * (L - 1), `It multiplies by ${k} at EACH step, not ${k} times the number of steps.`], [c0 / k ** (L - 1), 'Toxins become MORE concentrated going up the chain.']], (x) => `${ppm(x)} ppm`, () => top * rng.pick([2, 0.5, 10])) }]
  return prob(
    <>A pesticide that is not broken down builds up in this food chain. The <strong>{chain[0]}</strong> contain {ppm(c0)} ppm, and the concentration is about <strong>{k} times</strong> higher at each step up.<Big>{chain.join(' → ')}</Big>What concentration would you expect in the <strong>{chain[L - 1]}</strong>?</>,
    steps,
    [
      { math: <>{ppm(c0)} × {k}{L > 2 ? <sup>{L - 1}</sup> : ''} = {ppm(top)} ppm</>, note: `${L - 1} step${L > 2 ? 's' : ''} up from the ${chain[0]}` },
      { math: <>biomagnification</>, note: 'each consumer eats many of the organisms below it and stores the toxin, so the top predators get the highest dose' },
    ],
    () => (Math.abs(top / c0 - k ** (L - 1)) < 1e-6 * top / c0 ? null : 'concentration wrong'),
  )
}

/* =================== Cycles =================== */
type Q = { q: string; a: string; wrong: [string, string][]; why: string }
const CYCLES: Q[] = [
  { q: 'What are the products of photosynthesis?', a: 'glucose and oxygen', wrong: [['carbon dioxide and water', 'Those are the reactants (what goes in). Photosynthesis makes sugar and releases oxygen.'], ['glucose and carbon dioxide', 'Plants take IN carbon dioxide and give off oxygen.'], ['oxygen and water', 'The sugar (glucose) is the food the plant makes.']], why: 'carbon dioxide + water + light energy → glucose + oxygen' },
  { q: 'What are the reactants of photosynthesis?', a: 'carbon dioxide and water', wrong: [['glucose and oxygen', 'Those are the products: what photosynthesis makes.'], ['oxygen and water', 'Plants take in carbon dioxide, not oxygen, to make sugar.'], ['glucose and water', 'Glucose is what the plant makes.']], why: 'carbon dioxide + water + light energy → glucose + oxygen' },
  { q: 'What are the products of cellular respiration?', a: 'carbon dioxide, water and energy', wrong: [['glucose and oxygen', 'Those go IN: respiration breaks glucose down using oxygen.'], ['oxygen and energy', 'Respiration uses oxygen up; it releases carbon dioxide.'], ['glucose and energy', 'Glucose is used up to release the energy.']], why: 'glucose + oxygen → carbon dioxide + water + energy' },
  { q: 'Which organisms carry out cellular respiration?', a: 'plants and animals', wrong: [['animals only', 'Plants also need energy from glucose, so they respire too (day and night).'], ['plants only', 'Animals respire too: that is why we breathe out carbon dioxide.'], ['only decomposers', 'Every living cell respires to release energy.']], why: 'every living thing needs to release energy from food' },
  { q: 'Where in a plant cell does photosynthesis happen?', a: 'in the chloroplasts', wrong: [['in the mitochondria', 'Mitochondria are where cellular respiration happens.'], ['in the nucleus', 'The nucleus controls the cell; it doesn’t make food.'], ['in the cell wall', 'The cell wall supports the cell.']], why: 'chloroplasts hold chlorophyll, which captures light energy' },
  { q: 'Which process removes carbon dioxide from the air?', a: 'photosynthesis', wrong: [['cellular respiration', 'Respiration RELEASES carbon dioxide.'], ['burning fossil fuels', 'Combustion releases carbon dioxide.'], ['decomposition', 'Decomposers release carbon dioxide as they break matter down.']], why: 'plants and algae take in CO₂ to make glucose' },
  { q: 'Which of these adds carbon dioxide to the atmosphere?', a: 'burning fossil fuels', wrong: [['photosynthesis', 'Photosynthesis takes carbon dioxide out of the air.'], ['trees growing', 'Growing trees store carbon: they remove it from the air.'], ['carbon stored in limestone', 'Carbon in rock is locked away, not added to the air.']], why: 'combustion, respiration and decomposition all release CO₂' },
  { q: 'How does nitrogen gas from the air become usable by plants?', a: 'bacteria fix it into nitrates in the soil', wrong: [['plants absorb it through their leaves', 'Plants can’t use nitrogen gas directly.'], ['animals breathe it out', 'Animals can’t use or change nitrogen gas.'], ['it dissolves in rain as glucose', 'Glucose has no nitrogen; it comes from photosynthesis.']], why: 'nitrogen-fixing bacteria (some live in the roots of clover, beans and peas) turn N₂ into compounds plants can absorb' },
  { q: 'In the water cycle, what is transpiration?', a: 'water evaporating from plant leaves', wrong: [['water falling as rain', 'That is precipitation.'], ['water vapour forming clouds', 'That is condensation.'], ['water soaking into the ground', 'That is infiltration.']], why: 'plants pull water up from their roots and release vapour through their leaves' },
  { q: 'What is the main role of decomposers in nutrient cycles?', a: 'they return nutrients from dead matter to the soil', wrong: [['they make food from sunlight', 'That is what producers do.'], ['they eat living herbivores', 'That is what carnivores do.'], ['they remove nutrients from the ecosystem', 'They recycle nutrients so producers can use them again.']], why: 'bacteria and fungi break down dead organisms and waste' },
]
function cycles(rng: Rng): Problem {
  const it = rng.pick(CYCLES)
  return prob(<>{it.q}</>, [one(rng, 'Choose one:', it.a, it.wrong)], [{ math: <>{it.a}</>, note: it.why }])
}

/* =================== Relationships =================== */
const SYMBIOSIS: [string, string][] = [
  ['Bees collect nectar from flowers and carry pollen between them.', 'mutualism'],
  ['Clownfish live among sea anemone tentacles; the clownfish is protected and keeps the anemone clean.', 'mutualism'],
  ['Bacteria in a cow’s stomach digest grass for the cow and get food and shelter.', 'mutualism'],
  ['Lichen: a fungus gives an alga shelter and water, and the alga makes food for both.', 'mutualism'],
  ['A bird builds its nest in a tree; the tree is not affected.', 'commensalism'],
  ['Barnacles attach to a whale to travel to food; the whale is not affected.', 'commensalism'],
  ['Remoras ride on a shark and eat its leftover scraps; the shark is not affected.', 'commensalism'],
  ['A tick feeds on a deer’s blood.', 'parasitism'],
  ['A tapeworm lives in a dog’s intestine and absorbs its food.', 'parasitism'],
  ['Mistletoe grows on a tree and takes its water and nutrients.', 'parasitism'],
  ['A lynx hunts and eats a snowshoe hare.', 'predation'],
  ['An owl catches and eats a mouse.', 'predation'],
  ['Two species of birds feed on the same insects in a forest.', 'competition'],
  ['Maple trees and pine trees grow close together and both need sunlight and water.', 'competition'],
]
const SYM_WHY: Record<string, string> = {
  mutualism: 'both species benefit (+/+)',
  commensalism: 'one benefits, the other is not affected (+/0)',
  parasitism: 'one benefits, the host is harmed but usually not killed right away (+/−)',
  predation: 'one kills and eats the other (+/−)',
  competition: 'both need the same limited resource, so both are harmed (−/−)',
}
function symbiosis(rng: Rng): Problem {
  const [text, rel] = rng.pick(SYMBIOSIS)
  const steps = [one(rng, 'Which relationship?', rel, Object.keys(SYM_WHY).filter((k) => k !== rel).map((k) => [k, `${cap(k)}: ${SYM_WHY[k]}.`]))]
  return prob(<>What kind of relationship is this?<span className="mt-2 block text-lg">{text}</span></>, steps, [
    { math: <>{rel}</>, note: SYM_WHY[rel] },
  ])
}

/* =================== Populations =================== */
function popchange(rng: Rng): Problem {
  const N = rng.pick([120, 250, 400, 600, 850, 1200])
  const b = rng.int(10, 80), d = rng.int(10, 80), i = rng.int(0, 30), e = rng.int(0, 30)
  const change = b + i - d - e
  const askFinal = rng.chance(0.5)
  const value = askFinal ? N + change : change
  const show = (x: number) => (askFinal ? big(x) : `${x > 0 ? '+' : x < 0 ? '−' : ''}${big(Math.abs(x))}`)
  const wrong: [number, ReactNode][] = askFinal
    ? [[N + b - d + e - i, 'Immigration ADDS animals (they move in); emigration takes them away (they move out).'], [N + b + d + i + e, 'Deaths and emigration make the population smaller: subtract them.'], [N + b - d, 'Don’t forget the animals that moved in and out.']]
    : [[b - d + e - i, 'Immigration ADDS (moving in); emigration subtracts (moving out).'], [b + d + i + e, 'Deaths and emigration make the population smaller: subtract them.'], [b - d, 'Don’t forget immigration and emigration.']]
  const steps: PStep[] = [{ ask: askFinal ? 'Population at the end of the year:' : 'Change in population:', choices: numChoices(rng, value, wrong, show, () => value + rng.pick([-10, -5, 5, 10])) }]
  return prob(
    <>A deer population starts the year at {big(N)}. During the year there are {b} births and {d} deaths; {i} deer move in (immigration) and {e} move out (emigration). {askFinal ? 'What is the population at the end of the year?' : 'By how much does the population change?'}</>,
    steps,
    [
      { math: <>change = (births + immigration) − (deaths + emigration)</>, note: 'what comes in minus what goes out' },
      { math: <>= ({b} + {i}) − ({d} + {e}) = {show(change)}</>, note: change > 0 ? 'the population grows' : change < 0 ? 'the population shrinks' : 'no change' },
      ...(askFinal ? [{ math: <>{big(N)} {change < 0 ? '−' : '+'} {big(Math.abs(change))} = {big(N + change)}</>, note: '' }] : []),
    ],
  )
}

const TERMS: [string, string][] = [
  ['biodiversity', 'the variety of different species living in an area'],
  ['carrying capacity', 'the largest population an ecosystem can support for a long time'],
  ['sustainability', 'meeting today’s needs without harming the ability of future generations to meet theirs'],
  ['invasive species', 'a species brought into a new area, where it spreads and harms the native species'],
  ['limiting factor', 'anything that keeps a population from growing larger, such as food, space or predators'],
  ['ecological footprint', 'the area of land and water needed to support a person’s lifestyle'],
  ['eutrophication', 'extra nutrients (from fertilizer) cause algae to grow quickly, using up the oxygen in a lake'],
  ['bioaccumulation', 'a toxin building up inside one organism over its lifetime'],
  ['keystone species', 'a species that many others depend on, so removing it changes the whole ecosystem'],
  ['habitat loss', 'the place where a species lives is destroyed or broken up, for example by farms or cities'],
  ['ecosystem services', 'the benefits people get from nature, such as clean water, pollination and clean air'],
  ['succession', 'the gradual change of the species in an area over time, for example after a forest fire'],
]
function terms(rng: Rng): Problem {
  const [term, def] = rng.pick(TERMS)
  const others = rng.shuffle(TERMS.filter(([t]) => t !== term)).slice(0, 3)
  if (rng.chance(0.5)) {
    const steps = [one(rng, 'Which term?', term, others.map(([t, d]) => [t, `${cap(t)} means ${d}.`]))]
    return prob(<>Which term matches this description?<span className="mt-2 block text-lg">{cap(def)}.</span></>, steps, [{ math: <>{term}</>, note: def }])
  }
  const steps = [one(rng, 'Which description?', cap(def), others.map(([t, d]) => [cap(d), `That describes ${t}.`]))]
  return prob(<>What does <strong>{term}</strong> mean?</>, steps, [{ math: <>{term}</>, note: def }])
}

export const biologyKinds: Kind[] = [
  { id: 'biotic', label: 'Biotic & abiotic', group: 'Ecosystems', make: biotic },
  { id: 'roles', label: 'Food chains & trophic levels', group: 'Ecosystems', make: roles },
  { id: 'energy10', label: 'Energy: the 10% rule', group: 'Energy', make: energy10 },
  { id: 'cycles', label: 'Photosynthesis, respiration & cycles', group: 'Cycles', make: cycles },
  { id: 'symbiosis', label: 'Relationships between species', group: 'Populations', make: symbiosis },
  { id: 'popchange', label: 'Population change', group: 'Populations', make: popchange },
  { id: 'biomag', label: 'Biomagnification', group: 'Human impact', make: biomag },
  { id: 'terms', label: 'Key terms', group: 'Human impact', make: terms },
]
