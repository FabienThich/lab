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
  { q: 'About how much of the atmosphere is nitrogen gas?', a: 'about 78%', wrong: [['about 21%', 'That is oxygen.'], ['less than 1%', 'Nitrogen is the most common gas in the air.'], ['about 50%', 'It is more than three quarters.']], why: 'but most organisms can’t use N₂ directly' },
  { q: 'How do animals get the nitrogen they need?', a: 'by eating plants or other animals', wrong: [['by breathing it in', 'Animals breathe out the N₂ unchanged.'], ['by drinking water', 'Water has no nitrogen.'], ['through their skin', 'It comes from food.']], why: 'plants take in nitrates; animals eat plants' },
  { q: 'Energy flows through an ecosystem, but matter…', a: 'cycles', wrong: [['is used up', 'Matter is never destroyed; it cycles.'], ['flows one way too', 'Only energy flows one way, leaving as heat.'], ['turns into energy', 'In ecosystems matter is recycled by decomposers.']], why: 'Earth is nearly a closed system for matter' },
  { q: 'Water vapour cools and forms clouds. This is…', a: 'condensation', wrong: [['precipitation', 'Precipitation is water falling as rain or snow.'], ['evaporation', 'Evaporation turns liquid into vapour.'], ['transpiration', 'Transpiration is water leaving plant leaves.']], why: 'gas to liquid' },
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


/* =================== Topics from the SNC1W guide: spheres, ecosystem health, climate, sustainability =================== */
const bank = (list: Q[]) => (rng: Rng): Problem => {
  const it = rng.pick(list)
  return prob(<>{it.q}</>, [one(rng, 'Choose one:', it.a, it.wrong)], [{ math: <>{it.a}</>, note: it.why }])
}

const SPHERES: Q[] = [
  { q: 'Which sphere includes rock and soil?', a: 'the lithosphere', wrong: [['the hydrosphere', 'The hydrosphere is all the water.'], ['the atmosphere', 'The atmosphere is the air.'], ['the biosphere', 'The biosphere is living things and where they live.']], why: 'litho means stone' },
  { q: 'Which sphere includes groundwater and glaciers?', a: 'the hydrosphere', wrong: [['the lithosphere', 'The lithosphere is rock and soil.'], ['the atmosphere', 'Water vapour is in the air, but liquid water and ice belong to the hydrosphere.'], ['the biosphere', 'The biosphere is living things.']], why: 'the hydrosphere is ALL of Earth’s water: oceans, lakes, ice and groundwater' },
  { q: 'What is the biosphere?', a: 'all living things and the places where they live', wrong: [['only the plants and animals', 'It also includes the zone where life exists.'], ['the layer of air around Earth', 'That is the atmosphere.'], ['the solid rock of Earth', 'That is the lithosphere.']], why: 'it overlaps the other three spheres' },
  { q: 'Tree roots break up rock and hold soil in place. Which two spheres interact?', a: 'biosphere and lithosphere', wrong: [['atmosphere and hydrosphere', 'Trees are living (biosphere); rock and soil are the lithosphere.'], ['hydrosphere and lithosphere', 'The trees are living things.'], ['biosphere and atmosphere', 'Soil and rock are the lithosphere.']], why: 'roots (living) acting on rock and soil' },
  { q: 'Which list goes from smallest to largest?', a: 'organism, population, community, ecosystem', wrong: [['population, organism, community, ecosystem', 'A population is many organisms of one species.'], ['organism, community, population, ecosystem', 'A community is all the populations together.'], ['ecosystem, community, population, organism', 'That goes from largest to smallest.']], why: 'one organism → one species in an area → all the species → all the species plus abiotic factors' },
  { q: 'What is an organism’s niche?', a: 'its role: what it eats, what eats it, and when it is active', wrong: [['the place where it lives', 'That is its habitat (its address). The niche is its job.'], ['the group of its own species nearby', 'That is a population.'], ['the climate of its biome', 'That describes a biome.']], why: 'habitat is the address; niche is the job' },
  { q: 'What does dynamic equilibrium mean for an ecosystem?', a: 'it changes all the time but stays balanced overall', wrong: [['nothing in it ever changes', 'Populations rise and fall constantly.'], ['it is about to collapse', 'Equilibrium means balance.'], ['it has only one species', 'Balance comes from many interactions.']], why: 'populations go up and down around a steady average' },
  { q: 'Which Canadian biome has permafrost and no trees?', a: 'tundra', wrong: [['boreal forest', 'The boreal forest has many coniferous trees.'], ['grassland', 'Grasslands have deep soil, no permafrost.'], ['temperate rainforest', 'That is the wet west coast.']], why: 'the tundra is too cold and dry for trees' },
]

const HEALTH: Q[] = [
  { q: 'Why is an ecosystem with high biodiversity more resilient?', a: 'if one species is lost, others can fill its role', wrong: [['it has fewer predators', 'Biodiversity means more species, including predators.'], ['it needs less sunlight', 'Biodiversity doesn’t change sunlight.'], ['its species never compete', 'Species still compete.']], why: 'many food sources and many species doing each job' },
  { q: 'Beavers build dams that create wetlands many species depend on. Beavers are a…', a: 'keystone species', wrong: [['invasive species', 'Beavers are native to Ontario.'], ['indicator species', 'An indicator species shows how healthy an ecosystem is.'], ['producer', 'Beavers eat plants: consumers.']], why: 'removing a keystone species changes the whole ecosystem' },
  { q: 'Which is an invasive species in Ontario?', a: 'zebra mussel', wrong: [['white-tailed deer', 'Deer are native.'], ['sugar maple', 'Sugar maples are native.'], ['beaver', 'Beavers are native.']], why: 'invasive species spread quickly and harm native species (zebra mussels, emerald ash borer, purple loosestrife, round goby)' },
  { q: 'What makes a species invasive, not just non-native?', a: 'it spreads quickly and harms the ecosystem', wrong: [['it came from another continent', 'Many non-native species cause no harm.'], ['it is a predator', 'Invasive species can be plants or insects too.'], ['it is endangered', 'That is the opposite problem.']], why: 'non-native is where it came from; invasive is the harm it does' },
  { q: 'A species no longer lives in Ontario but still lives elsewhere. It is…', a: 'extirpated', wrong: [['extinct', 'Extinct means gone everywhere.'], ['endangered', 'Endangered means it still lives here but may soon disappear.'], ['special concern', 'Special concern means it is sensitive but still here.']], why: 'extinct, extirpated, endangered, threatened, special concern' },
  { q: 'Lichens and mosses grow on bare rock after a glacier melts. This is…', a: 'primary succession', wrong: [['secondary succession', 'Secondary succession starts where soil is still there, like after a fire.'], ['a climax community', 'A climax community is the stable end stage.'], ['eutrophication', 'Eutrophication is algae growth from extra nutrients.']], why: 'no soil yet: pioneer species start it' },
  { q: 'A forest grows back after a fire. The soil is still there. This is…', a: 'secondary succession', wrong: [['primary succession', 'Primary succession starts on bare rock with no soil.'], ['biomagnification', 'That is toxins building up a food chain.'], ['deforestation', 'Deforestation is clearing a forest.']], why: 'the test is whether soil is present' },
  { q: 'Which measurement shows a lake is healthy for fish?', a: 'high dissolved oxygen', wrong: [['high nitrates and phosphates', 'Those feed algae blooms that use up oxygen.'], ['high turbidity', 'Cloudy water blocks light.'], ['very low pH', 'Acidic water harms fish.']], why: 'fish need oxygen dissolved in the water' },
  { q: 'Mayfly and stonefly larvae (benthic invertebrates) are found in a stream. What does that tell you?', a: 'the water quality is good', wrong: [['the water is polluted', 'These insects can’t survive pollution: they are indicator species.'], ['the stream has too many nutrients', 'They need clean, oxygen-rich water.'], ['nothing', 'They are bioindicators.']], why: 'bioindicators show water quality' },
]

const CLIMATE: Q[] = [
  { q: 'What is the difference between weather and climate?', a: 'weather is short-term; climate is the long-term average', wrong: [['they mean the same thing', 'One is today, one is decades of data.'], ['climate is short-term; weather is long-term', 'It is the other way around.'], ['weather is only about rain', 'Weather includes temperature, wind and more.']], why: 'one cold day says nothing about the climate' },
  { q: 'Why is the natural greenhouse effect important?', a: 'it keeps Earth warm enough for life', wrong: [['it causes climate change', 'The ENHANCED greenhouse effect does that.'], ['it blocks all sunlight', 'Sunlight gets in; heat is trapped on the way out.'], ['it makes the ozone hole', 'The ozone hole is a different problem.']], why: 'without it Earth would be about −18 °C' },
  { q: 'What is the enhanced greenhouse effect?', a: 'extra greenhouse gases from human activity trapping more heat', wrong: [['the natural warming that makes life possible', 'That is the natural greenhouse effect.'], ['the hole in the ozone layer', 'The ozone hole lets in UV; it is a separate issue.'], ['acid rain', 'Acid rain comes from sulfur and nitrogen oxides.']], why: 'burning fossil fuels and deforestation add CO₂' },
  { q: 'Which is a major source of methane?', a: 'livestock and landfills', wrong: [['photosynthesis', 'Photosynthesis takes in CO₂ and releases oxygen.'], ['solar panels', 'Solar panels don’t release gases.'], ['wind', 'Wind is moving air.']], why: 'also natural gas leaks and thawing permafrost' },
  { q: 'Which is evidence (an indicator) of climate change?', a: 'Arctic sea ice is shrinking', wrong: [['one very cold winter day', 'That is weather, not climate.'], ['a sunny week', 'That is weather.'], ['the Moon’s phases', 'Moon phases have nothing to do with climate.']], why: 'also rising temperatures and sea levels, melting glaciers, permafrost thaw' },
  { q: 'Planting trees and switching to electric buses are examples of…', a: 'mitigation: reducing greenhouse gases', wrong: [['adaptation: coping with changes', 'Adaptation is like building sea walls or cooling centres.'], ['the greenhouse effect', 'They reduce it.'], ['eutrophication', 'That is a lake problem.']], why: 'mitigation reduces the cause; adaptation deals with the effects' },
  { q: 'Thawing permafrost damages buildings and roads in northern communities. Building homes on adjustable posts is…', a: 'adaptation', wrong: [['mitigation', 'Mitigation reduces emissions; this copes with the change.'], ['succession', 'Succession is how ecosystems change over time.'], ['carbon capture', 'That removes CO₂.']], why: 'adapting to effects that are already happening' },
  { q: 'Which three problems are often mixed up but are different?', a: 'acid rain, the ozone hole and climate change', wrong: [['photosynthesis, respiration and decomposition', 'Those are natural processes in the carbon cycle.'], ['weather, climate and seasons', 'Those are all about the atmosphere, but they are not environmental problems.'], ['mutualism, commensalism and parasitism', 'Those are species relationships.']], why: 'different causes: SO₂ and NOₓ, CFCs, and greenhouse gases' },
]

const SUSTAIN: Q[] = [
  { q: 'In Three Sisters planting (corn, beans and squash), what do the beans do?', a: 'they add nitrogen to the soil', wrong: [['they shade out weeds', 'The squash leaves do that.'], ['they give the others something to climb', 'The corn stalks do that.'], ['they scare away pests', 'Their role is the nitrogen cycle.']], why: 'bacteria in bean roots fix nitrogen' },
  { q: 'Why does crop rotation help the soil?', a: 'different crops use and return different nutrients', wrong: [['it uses more fertilizer', 'It means LESS fertilizer.'], ['it kills all soil organisms', 'It keeps soil healthy.'], ['it lets one crop grow forever', 'That is monoculture.']], why: 'it links to the nitrogen cycle; legumes put nitrogen back' },
  { q: 'Fertilizer runs off a farm into a lake. What happens first?', a: 'algae grow quickly', wrong: [['fish multiply', 'The fish later die from low oxygen.'], ['the lake becomes acidic', 'That is acid precipitation.'], ['the water gets colder', 'Nutrients don’t change temperature.']], why: 'eutrophication: algae bloom, die, and decomposers use up the oxygen' },
  { q: 'What caused acid precipitation around Sudbury?', a: 'sulfur dioxide from smelting', wrong: [['carbon dioxide from cars', 'CO₂ is a greenhouse gas; acid rain comes from SO₂ and NOₓ.'], ['fertilizer runoff', 'That causes eutrophication.'], ['the ozone hole', 'Different problem.']], why: 'SO₂ and NOₓ dissolve in rain to form acids; liming lakes neutralizes them' },
  { q: 'The Atlantic cod fishery collapsed in 1992. What caused it?', a: 'overfishing', wrong: [['acid rain', 'The ocean wasn’t made acidic by rain.'], ['an invasive species', 'People caught too many cod.'], ['succession', 'Succession is plant communities changing.']], why: 'harvesting faster than the population can reproduce' },
  { q: 'Which action restores a damaged ecosystem?', a: 'replanting a wetland', wrong: [['draining a marsh for farms', 'That destroys habitat.'], ['planting one crop everywhere', 'Monoculture lowers biodiversity.'], ['building a new road through a forest', 'Roads fragment habitat.']], why: 'also wildlife corridors, protected areas, reforestation' },
  { q: 'What does the Seventh Generation principle ask people to consider?', a: 'how today’s decisions will affect people seven generations from now', wrong: [['only the next seven years', 'It is seven generations: well over a century.'], ['how much money a project makes', 'It is about long-term sustainability.'], ['only the needs of the oldest generation', 'It is about the future.']], why: 'a Haudenosaunee principle of sustainability' },
  { q: 'Why does eating lower on the food chain use less energy?', a: 'about 90% of the energy is lost at each step up', wrong: [['plants have no energy', 'Plants store the most energy.'], ['animals don’t need food', 'Animals need a lot of food.'], ['energy is recycled', 'Energy flows; matter cycles.']], why: 'the 10% rule' },
]

function spheres(rng: Rng): Problem { return bank(SPHERES)(rng) }

export const biologyKinds: Kind[] = [
  { id: 'biotic', label: 'Biotic & abiotic', group: 'Ecosystems', make: biotic },
  { id: 'roles', label: 'Food chains & trophic levels', group: 'Ecosystems', make: roles },
  { id: 'energy10', label: 'Energy: the 10% rule', group: 'Energy', make: energy10 },
  { id: 'cycles', label: 'Photosynthesis, respiration & cycles', group: 'Cycles', make: cycles },
  { id: 'symbiosis', label: 'Relationships between species', group: 'Populations', make: symbiosis },
  { id: 'popchange', label: 'Population change', group: 'Populations', make: popchange },
  { id: 'biomag', label: 'Biomagnification', group: 'Human impact', make: biomag },
  { id: 'terms', label: 'Key terms', group: 'Human impact', make: terms },
  { id: 'spheres', label: 'Four spheres & levels', group: 'Ecosystems', make: spheres },
  { id: 'ecohealth', label: 'Biodiversity & succession', group: 'Ecosystem health', make: bank(HEALTH) },
  { id: 'climate', label: 'Climate change', group: 'Climate change', make: bank(CLIMATE) },
  { id: 'sustain', label: 'Human impact & sustainability', group: 'Human impact', make: bank(SUSTAIN) },
]
