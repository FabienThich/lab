import type { Rng } from '../../lib/rng'
import { bank, one, prob, type Fact } from '../common'
import type { Kind, Problem } from '../types'

/* Grade 9 science (SNC1W), science in the world: climate change and communities (Biology), satellites and natural disasters
   (Space), and people and careers in science (Strand A). */

/* =================== Climate change and communities =================== */
const COMMUNITY: Fact[] = [
  { q: 'Many remote First Nations in northern Ontario get fuel and supplies by winter road. What do warmer winters do?', a: 'the roads are open for less time, so supplies must be flown in at a higher cost', wrong: [['the roads stay open all year', 'Winter roads are made of ice and snow: they need the cold.'], ['the communities no longer need supplies', 'They still need fuel, food and building materials.'], ['the roads become wider', 'Warm weather makes them melt sooner.']], why: 'the season has dropped from an average of 77 days to 28 or fewer in some areas' },
  { q: 'Sea ice is forming later and getting thinner. How does this affect Inuit communities?', a: 'travelling and hunting on the ice is more dangerous', wrong: [['there is more ice to travel on', 'There is less ice, and it is thinner.'], ['the ice is easier to read', 'Conditions change in ways that are harder to predict.'], ['it only affects polar bears', 'People use the ice as a road and to get food.']], why: 'the ice is a highway and a source of food' },
  { q: 'SmartICE measures the thickness of sea ice in northern communities. What makes it work well?', a: 'it combines sensors with Inuit knowledge of the ice', wrong: [['it replaces Inuit knowledge', 'The sensors add to local knowledge; they don’t replace it.'], ['it makes the ice thicker', 'It measures the ice and shares the results.'], ['it is run only from space', 'Local people place sensors and tow them behind snowmobiles.']], why: 'local operators know the ice, and the data help everyone travel safely' },
  { q: 'Homes in Tuktoyaktuk, Northwest Territories, have been moved inland. Why?', a: 'the coast is washing away', wrong: [['the ocean froze', 'There is less sea ice now, so waves hit the shore harder.'], ['the town ran out of land', 'It is losing land to the sea.'], ['a volcano erupted nearby', 'There are no active volcanoes there.']], why: 'thawing permafrost, less sea ice and rising seas speed up erosion' },
  { q: 'In June 2021, Lytton, B.C., reached 49.6 °C, a Canadian record. What happened the next day?', a: 'a wildfire destroyed most of the village', wrong: [['heavy snow fell', 'It was the middle of a record heat wave.'], ['the river froze', 'It was far too hot.'], ['nothing: heat doesn’t affect communities', 'Extreme heat dries out forests and harms people.']], why: 'climate change makes extreme heat more likely, and hot, dry weather helps fires spread' },
  { q: 'Lyme disease is becoming more common in Ontario. How is this linked to climate change?', a: 'warmer winters let the ticks that carry it spread north', wrong: [['heat makes people allergic', 'Lyme disease comes from a bacterium carried by ticks.'], ['ticks need cold weather', 'Cold winters kept many of them out.'], ['it isn’t linked at all', 'Studies connect the ticks’ spread to warming.']], why: 'health is one of the ways climate change affects communities' },
  { q: 'Wildfire smoke from northern forests reaches cities far away. Who is most at risk?', a: 'people with asthma, young children and older adults', wrong: [['only people who live beside the fire', 'Smoke can travel thousands of kilometres.'], ['only athletes', 'Athletes should be careful, but others are at greater risk.'], ['no one: smoke is harmless', 'The tiny particles get deep into the lungs.']], why: 'check the air quality index and stay indoors when it is high' },
  { q: 'Many First Nations use small, controlled burns in spring. How does this practice protect communities?', a: 'it clears dry fuel, so later wildfires are smaller', wrong: [['it makes more smoke all summer', 'Small burns in cool weather make far less smoke than a wildfire.'], ['it removes all the trees', 'Low fires burn dead grass and brush, not big trees.'], ['it cools the climate directly', 'Its job is to lower the risk of a large fire.']], why: 'cultural burning also helps berries and other plants grow back' },
  { q: 'Cities are often hotter than the countryside around them. Which action helps?', a: 'planting trees and green roofs', wrong: [['paving more parking lots', 'Dark pavement soaks up heat.'], ['painting roofs black', 'Dark colours absorb more sunlight.'], ['removing parks', 'Plants cool the air.']], why: 'shade and water evaporating from leaves cool the air' },
  { q: 'Why is climate change often called unfair to northern communities?', a: 'they produce few greenhouse gases but feel some of the strongest effects', wrong: [['they produce most of the world’s greenhouse gases', 'Most come from large cities, industry and transport.'], ['the North is cooling', 'The Arctic is warming faster than the world average.'], ['they aren’t affected', 'Permafrost, sea ice and winter roads are all changing.']], why: 'this is a question of climate justice' },
  { q: 'Hotter, drier summers on the Prairies most directly affect…', a: 'farmers’ crops and income', wrong: [['ocean tides', 'Tides are caused mainly by the Moon.'], ['the number of daylight hours', 'That depends on Earth’s tilt.'], ['earthquakes', 'They come from moving rock, not weather.']], why: 'drought lowers the harvest, which can also raise food prices' },
]
const RESPONSES: [string, 'mitigation' | 'adaptation', string][] = [
  ['A remote community replaces diesel generators with solar panels and batteries.', 'mitigation', 'burning less diesel means fewer greenhouse gases'],
  ['A coastal town moves its homes away from the shore.', 'adaptation', 'it prepares people for a change that is already happening'],
  ['A city opens cooling centres during heat waves.', 'adaptation', 'it protects people from the heat but doesn’t cut emissions'],
  ['A school replaces its gas furnace with a heat pump.', 'mitigation', 'it burns less fossil fuel'],
  ['A town builds higher flood walls along its river.', 'adaptation', 'it protects people from floods'],
  ['A province adds more buses and trains so fewer people drive.', 'mitigation', 'fewer cars means fewer greenhouse gases'],
  ['Farmers switch to crops that survive drought.', 'adaptation', 'they adjust to a drier climate'],
  ['A First Nation protects a large peatland that stores carbon.', 'mitigation', 'the carbon stays in the ground instead of the air'],
]
const communityFact = bank(COMMUNITY)
function climcomm(rng: Rng): Problem {
  if (rng.chance(0.55)) return communityFact(rng)
  const [text, kind, why] = rng.pick(RESPONSES)
  const other = kind === 'mitigation' ? 'adaptation' : 'mitigation'
  const mean = { mitigation: 'mitigation: cutting greenhouse gases', adaptation: 'adaptation: coping with the changes' }
  return prob(<>Which kind of response to climate change is this?<span className="mt-2 block text-lg">{text}</span></>, [one(rng, 'It is:', mean[kind], [
    [mean[other], 'Ask: does it cut greenhouse gases, or does it help people live with the changes?'], ['neither: it makes climate change worse', 'It either cuts emissions or protects people.'], ['a natural process', 'People chose to do this.'],
  ])], [{ math: <>{kind}</>, note: why }])
}

/* =================== Satellites and natural disasters =================== */
const SATELLITES: Fact[] = [
  { q: 'RADARSAT satellites use radar instead of light. Why is that useful during a flood?', a: 'radar can see through clouds and in the dark', wrong: [['radar stops the rain', 'It only takes pictures.'], ['radar is louder than thunder', 'Radar uses radio waves, not sound.'], ['radar works only in sunshine', 'It sends out its own waves, so it needs no sunlight.']], why: 'floods often come with thick cloud, which blocks ordinary cameras' },
  { q: 'Before a hurricane reaches land, how do satellites save lives?', a: 'they track its path, so people can be warned to leave', wrong: [['they push it away', 'No satellite can move a storm.'], ['they cool the ocean', 'They only observe.'], ['they stop the wind', 'They measure the storm; they can’t weaken it.']], why: 'new images every few minutes show where the storm is going' },
  { q: 'Canada is building satellites called WildFireSat. What will they do?', a: 'find active wildfires and measure their heat', wrong: [['drop water on fires', 'Aircraft do that.'], ['start controlled burns', 'They only observe.'], ['replace firefighters', 'They help firefighters decide where to go.']], why: 'they will also help predict where the smoke will go' },
  { q: 'How do satellites show that sea level is rising?', a: 'they measure the height of the ocean the same way year after year', wrong: [['they count the waves', 'Waves come and go; the average height matters.'], ['they measure the ocean’s colour', 'Colour tells about algae, not height.'], ['they take one photo of a beach', 'One photo can’t show a change over time.']], why: 'long records show a trend that one measurement can’t' },
  { q: 'GHGSat, a company in Montreal, uses small satellites to find methane leaks. Why does this help the climate?', a: 'methane is a strong greenhouse gas, and leaks can be fixed once they are found', wrong: [['methane cools Earth', 'Methane traps heat.'], ['the satellites collect the methane', 'They only detect it.'], ['methane makes the ozone layer thicker', 'The problem with methane is that it traps heat.']], why: 'they can spot a leak from a single well or landfill' },
  { q: 'What was Canada’s SCISAT satellite built to study?', a: 'the ozone layer', wrong: [['the Moon’s craters', 'It looks at Earth’s atmosphere.'], ['deep-sea fish', 'It measures gases high in the air.'], ['the surface of Mars', 'It orbits Earth.']], why: 'its data help check that the ban on ozone-destroying chemicals is working' },
  { q: 'Satellite images from 1980 to today show Arctic sea ice each September. What pattern do they show?', a: 'the ice covers a smaller area than it used to', wrong: [['the ice grows every year', 'It changes from year to year, but the trend is down.'], ['nothing has changed', 'The decline is one of the clearest signs of climate change.'], ['the ice has moved to Antarctica', 'Sea ice melts and forms in place.']], why: 'September is when the ice is smallest each year' },
  { q: 'A strong solar storm is heading for Earth. Why do satellites that watch the Sun matter?', a: 'they give a warning, so power grids and satellites can be protected', wrong: [['they block the storm', 'They can only observe it.'], ['solar storms are only pretty lights', 'A 1989 storm blacked out Quebec for hours.'], ['they turn the Sun down', 'Nothing we build can change the Sun.']], why: 'charged particles from the Sun can overload power lines' },
  { q: 'After an earthquake, how can satellite images help?', a: 'they show which roads and buildings are damaged', wrong: [['they stop aftershocks', 'They only observe.'], ['they predict the exact time of the next one', 'No one can do that yet.'], ['they repair the roads', 'They show crews where to go.']], why: 'comparing pictures from before and after guides rescue teams' },
]
const TOOLS: [string, string][] = [
  ['Show a rescue team exactly where they are in a forest', 'GPS (navigation) satellites'],
  ['Follow a hurricane as it crosses the Atlantic', 'weather satellites'],
  ['Map a flooded area under thick cloud', 'radar satellites'],
  ['Connect a village by phone after its cell towers fall', 'communication satellites'],
]
const satFact = bank(SATELLITES)
function satellites(rng: Rng): Problem {
  if (rng.chance(0.7)) return satFact(rng)
  const [job, tool] = rng.pick(TOOLS)
  return prob(<>Which satellites are best for this job?<span className="mt-2 block text-lg">{job}.</span></>, [one(rng, 'The best choice:', tool, TOOLS.filter(([, t]) => t !== tool).map(([j, t]) => [t, `Those would be used to: ${j[0].toLowerCase()}${j.slice(1)}.`]))], [{ math: <>{tool}</>, note: 'each kind of satellite carries the tools for its own job' }])
}

/* =================== People and careers in science =================== */
const PEOPLE: [string, string, string][] = [
  ['Harriet Brooks', 'was one of the first people to discover radon, and was Canada’s first woman nuclear physicist', 'she worked with Ernest Rutherford in Montreal'],
  ['Roberta Bondar', 'was the first Canadian woman in space, and studied how the body adapts to low gravity', 'she is also a neurologist'],
  ['Elijah McCoy', 'was a Black inventor, born in Ontario, whose device oiled train engines while they ran', 'he held more than 50 patents'],
  ['Wilfred Buck', 'is a Cree knowledge keeper who gathers and teaches the stories of Cree constellations', 'an asteroid is named after him'],
  ['Ursula Franklin', 'helped study baby teeth to show that nuclear tests put radioactive fallout into children’s bodies', 'the results supported a ban on testing bombs in the open air'],
  ['Helen Sawyer Hogg', 'was a Canadian astronomer who studied globular clusters, huge balls of old stars', 'she also wrote a newspaper column about the stars for 30 years'],
  ['Donna Strickland', 'is an Ontario physicist who won a Nobel Prize for making very short, powerful laser pulses', 'these lasers are used in eye surgery'],
  ['Frederick Banting', 'shared a Nobel Prize for discovering insulin in Toronto', 'insulin keeps people with diabetes alive'],
  ['Katherine Johnson', 'was a Black mathematician at NASA who calculated the paths of the first American space flights', 'John Glenn asked her to check the computer’s numbers before his flight'],
]
const JOBS: [string, string, string][] = [
  ['an electrician', 'series and parallel circuits, current and voltage', 'household circuits are wired in parallel'],
  ['a water treatment operator', 'mixtures, pH and killing bacteria', 'clean water depends on chemistry and biology'],
  ['a wind turbine technician', 'generators and energy transformations', 'the turbine changes kinetic energy into electrical energy'],
  ['a conservation officer', 'populations, habitats and invasive species', 'they protect fish and wildlife'],
  ['a pharmacist', 'compounds and how they react with each other', 'some medicines must not be mixed'],
]
const AI_FACTS: Fact[] = [
  { q: 'How can artificial intelligence (AI) help find new wildfires?', a: 'it checks camera and satellite images for smoke, day and night', wrong: [['it puts out the fire itself', 'People and equipment still do that.'], ['it stops lightning', 'No computer can do that.'], ['it makes the forest wetter', 'AI works with data, not weather.']], why: 'AI is good at spotting patterns in huge numbers of images' },
  { q: 'An AI that finds skin cancer was trained mostly on photos of light skin. What is the problem?', a: 'it may miss cancer on darker skin', wrong: [['it will work the same for everyone', 'AI learns only from the examples it is given.'], ['it will be too slow', 'The problem is accuracy, not speed.'], ['there is no problem: computers are never biased', 'Biased data makes a biased AI.']], why: 'training data should include everyone who will use the tool' },
  { q: 'An AI tool gives you an answer for your science report. What should you do?', a: 'check it against reliable sources', wrong: [['copy it, since AI is always right', 'AI can state false things with confidence.'], ['assume it is always wrong', 'It can help, but it must be checked.'], ['hand it in as your own work', 'That is not honest, and it may contain errors.']], why: 'you are responsible for what is in your report' },
  { q: 'Which is an environmental cost of large AI systems?', a: 'their data centres use a lot of electricity and water', wrong: [['they use up the Sun’s light', 'Nothing we build can do that.'], ['they release oxygen', 'Plants release oxygen.'], ['they make soil acidic', 'Acid rain comes from sulfur and nitrogen oxides.']], why: 'every technology has benefits and costs to weigh' },
]
const aiFact = bank(AI_FACTS)
function scipeople(rng: Rng): Problem {
  const mode = rng.pick(['who', 'who', 'who', 'job', 'ai'] as const)
  if (mode === 'ai') return aiFact(rng)
  if (mode === 'job') {
    const [job, uses, why] = rng.pick(JOBS)
    return prob(<>Which science does <strong>{job}</strong> use the most at work?</>, [one(rng, 'They use:', uses, rng.shuffle(JOBS.filter(([j]) => j !== job)).slice(0, 3).map(([j, u]) => [u, `That is more useful to ${j}.`]))], [{ math: <>{uses}</>, note: why }])
  }
  const [who, did, why] = rng.pick(PEOPLE)
  return prob(<>Which person is described?<span className="mt-2 block text-lg">This person {did}.</span></>, [one(rng, 'The person:', who, rng.shuffle(PEOPLE.filter(([p]) => p !== who)).slice(0, 3).map(([p, d]) => [p, `${p} ${d}.`]))], [{ math: <>{who}</>, note: why }])
}

export const biologyKinds3: Kind[] = [{ id: 'climcomm', label: 'Climate change & communities', group: 'Climate change', make: climcomm }]
export const satelliteKinds: Kind[] = [{ id: 'satellites', label: 'Satellites, climate & disasters', group: 'Exploration', make: satellites }]
export const skillsKinds3: Kind[] = [{ id: 'scipeople', label: 'People, careers & AI', group: 'People', make: scipeople }]
