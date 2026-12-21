/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'
import { textChoices } from './pfmt'

/* Grade 8: F = ma with one force, a mass and an acceleration. Whole-number answers, no friction, no tension, no
   free-body diagrams. Kind ids end in 8 to stay unique. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[]): Problem => ({ prompt, steps, solution, check: () => checkChoices(steps) })
const N = (x: number) => `${x} N`
const KG = (x: number) => `${x} kg`
const MS = (x: number) => `${x} m/s²`

const THINGS: [string, number[]][] = [
  ['shopping cart', [10, 12, 15, 20, 25]],
  ['wagon', [8, 10, 12, 15]],
  ['soccer ball', [1]],
  ['bicycle and rider', [50, 60, 70, 80]],
  ['go-kart', [100, 120, 150, 200]],
  ['toy car', [2, 3, 4, 5]],
  ['hockey puck', [1]],
  ['sled', [5, 8, 10, 15, 20]],
]

const fmaForms = (rng: Rng, want: 'F' | 'a' | 'm') => {
  type Opt = [string, ReactNode, string?]
  const fr = (n: string, d: string) => <Frac n={n} d={d} />
  const forms: Record<'F' | 'a' | 'm', Opt[]> = {
    F: [['F=ma', <>F = m × a</>], ['F=m/a', <>F = {fr('m', 'a')}</>, 'Force is mass times acceleration.'], ['F=m+a', <>F = m + a</>, 'Multiply, don’t add.'], ['F=a/m', <>F = {fr('a', 'm')}</>, 'Force is mass times acceleration.']],
    a: [['a=F/m', <>a = {fr('F', 'm')}</>], ['a=Fm', <>a = F × m</>, 'Divide the force by the mass.'], ['a=m/F', <>a = {fr('m', 'F')}</>, 'Force on top, mass on the bottom.'], ['a=F-m', <>a = F − m</>, 'Divide, don’t subtract.']],
    m: [['m=F/a', <>m = {fr('F', 'a')}</>], ['m=Fa', <>m = F × a</>, 'Divide the force by the acceleration.'], ['m=a/F', <>m = {fr('a', 'F')}</>, 'Force on top, acceleration on the bottom.'], ['m=F-a', <>m = F − a</>, 'Divide, don’t subtract.']],
  }
  const [right, ...wrong] = forms[want]
  return choose(rng, { key: right[0], content: right[1] }, wrong.map(([key, content, hint]) => ({ key, content, hint })))
}

function findA(rng: Rng): Problem {
  const [thing, ms] = rng.pick(THINGS)
  const m = rng.pick(ms), a = rng.int(1, 12), F = m * a
  const steps: PStep[] = [
    { ask: 'Step 1: which formula?', choices: fmaForms(rng, 'a') },
    { ask: 'Step 2: the acceleration', choices: textChoices(rng, MS(a), [[MS(F * m), 'Divide the force by the mass, don’t multiply.'], [MS(F - m), 'Divide, don’t subtract.'], [MS(F + m), 'Divide the force by the mass.']], () => [MS(a + rng.pick([-2, -1, 1, 2, 3])), 'Divide the force by the mass.']) },
  ]
  return prob(<>A {thing} with a mass of {m} kg is pushed with a force of {F} N. What is its acceleration?</>, steps, [
    { math: <>a = <Frac n="F" d="m" /></>, note: 'divide the force by the mass' },
    { math: <>a = <Frac n={N(F)} d={KG(m)} /> = {MS(a)}</>, note: '1 N = 1 kg·m/s²' },
  ])
}

function findF(rng: Rng): Problem {
  const [thing, ms] = rng.pick(THINGS)
  const m = rng.pick(ms), a = rng.int(1, 10), F = m * a
  const steps: PStep[] = [
    { ask: 'Step 1: which formula?', choices: fmaForms(rng, 'F') },
    { ask: 'Step 2: the force', choices: textChoices(rng, N(F), [[N(m + a), 'Multiply the mass by the acceleration.'], [N(Math.abs(m - a)), 'Multiply, don’t subtract.'], [m % a === 0 && m / a !== F ? N(m / a) : N(F * 2), 'F = m × a.']], () => [N(F + rng.pick([-10, -5, 5, 10, m])), 'F = m × a.']) },
  ]
  return prob(<>A {m} kg {thing} speeds up with an acceleration of {MS(a)}. What force is acting on it?</>, steps, [
    { math: <>F = m × a</>, note: 'multiply the mass by the acceleration' },
    { math: <>F = {m} kg × {MS(a)} = {N(F)}</>, note: '' },
  ])
}

function findM(rng: Rng): Problem {
  const m = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 40, 50]), a = rng.int(2, 10), F = m * a
  const thing = rng.pick(['box', 'robot', 'cart', 'rock', 'toy truck'])
  const steps: PStep[] = [
    { ask: 'Step 1: which formula?', choices: fmaForms(rng, 'm') },
    { ask: 'Step 2: the mass', choices: textChoices(rng, KG(m), [[KG(F * a), 'Divide the force by the acceleration.'], [KG(F - a), 'Divide, don’t subtract.'], [KG(F), 'That’s the force, in newtons.']], () => [KG(m + rng.pick([-2, -1, 1, 2, 5])), 'Divide the force by the acceleration.']) },
  ]
  return prob(<>A force of {F} N gives a {thing} an acceleration of {MS(a)}. What is the mass of the {thing}?</>, steps, [
    { math: <>m = <Frac n="F" d="a" /></>, note: 'divide the force by the acceleration' },
    { math: <>m = <Frac n={N(F)} d={MS(a)} /> = {KG(m)}</>, note: '' },
  ])
}

function compare(rng: Rng): Problem {
  const mode = rng.pick(['force', 'mass', 'same'] as const)
  if (mode === 'same') {
    const m1 = rng.int(1, 6), k = rng.pick([2, 3, 4]), F = m1 * k * rng.int(1, 5)
    const m2 = m1 * k, a1 = F / m1, a2 = F / m2
    const steps: PStep[] = [
      { ask: 'Step 1: the acceleration of each cart', choices: textChoices(rng, `${MS(a1)} and ${MS(a2)}`, [[`${MS(a2)} and ${MS(a1)}`, 'The lighter cart gets the bigger acceleration.'], [`${MS(F * m1)} and ${MS(F * m2)}`, 'Divide the force by the mass.'], [`${MS(a1)} and ${MS(a1)}`, 'Same force, but different masses: divide by each mass.']]) },
      { ask: 'Step 2: compare them', choices: textChoices(rng, `the ${m1} kg cart, ${k} times as much`, [[`the ${m2} kg cart, ${k} times as much`, 'A bigger mass gives a smaller acceleration.'], ['they are the same', 'Same force, different masses.'], [`the ${m1} kg cart, ${k + 1} times as much`, `Divide ${a1} by ${a2}.`]]) },
    ]
    return prob(<>The same {F} N push acts on a {m1} kg cart and on a {m2} kg cart. Which cart has the bigger acceleration, and how many times as big?</>, steps, [
      { math: <>{m1} kg: a = <Frac n={`${F}`} d={`${m1}`} /> = {MS(a1)} · {m2} kg: a = <Frac n={`${F}`} d={`${m2}`} /> = {MS(a2)}</>, note: '' },
      { math: <>{k} times the mass ⇒ <Frac n="1" d={`${k}`} /> of the acceleration</>, note: 'the lighter cart speeds up faster' },
    ])
  }
  const k = rng.pick([2, 3, 4])
  const word = k === 2 ? 'double' : k === 3 ? 'triple' : 'four times'
  if (mode === 'force') {
    const steps: PStep[] = [{ ask: 'What happens to the acceleration?', choices: textChoices(rng, `it becomes ${k} times as big`, [[`it becomes ${k} times smaller`, 'More force on the same mass gives more acceleration.'], ['it stays the same', 'The force is on top of the fraction: a bigger F gives a bigger a.'], [`it becomes ${k * k} times as big`, `F and a grow together: ${k} times the force, ${k} times the acceleration.`]]) }]
    return prob(<>You {k === 4 ? 'make the force on a cart four times as big' : `${word} the force on a cart`} and keep its mass the same. What happens to its acceleration?</>, steps, [
      { math: <>a = <Frac n="F" d="m" /></>, note: `the force is on top: ${k} times the force gives ${k} times the acceleration` },
    ])
  }
  const steps: PStep[] = [{ ask: 'What happens to the acceleration?', choices: choose(rng, { key: `1/${k}`, content: <><Frac n="1" d={`${k}`} /> as big</> }, [
    { key: `${k}x`, content: `${k} times as big`, hint: 'More mass makes it harder to speed up.' },
    { key: 'same', content: 'it stays the same', hint: 'The mass is on the bottom of the fraction: a bigger m gives a smaller a.' },
    { key: `1/${k * k}`, content: <><Frac n="1" d={`${k * k}`} /> as big</>, hint: `${k} times the mass gives one ${k === 2 ? 'half' : k === 3 ? 'third' : 'quarter'} of the acceleration.` },
  ]) }]
  return prob(<>You load a cart so its mass is {k === 4 ? 'four times as big' : `${word}d`} and push it with the same force. What happens to its acceleration?</>, steps, [
    { math: <>a = <Frac n="F" d="m" /></>, note: `the mass is on the bottom: ${k} times the mass gives` },
    { math: <><Frac n="1" d={`${k}`} /> of the acceleration</>, note: '' },
  ])
}

function units(rng: Rng): Problem {
  const Q: [string, string, [string, string][]][] = [
    ['What is the unit of force?', 'the newton (N)', [['the kilogram (kg)', 'Kilograms measure mass.'], ['metres per second squared (m/s²)', 'That’s the unit of acceleration.'], ['the joule (J)', 'Joules measure energy.']]],
    ['What is the unit of acceleration?', 'm/s²', [['m/s', 'That’s speed. Acceleration is how fast the speed changes.'], ['N', 'Newtons measure force.'], ['kg', 'Kilograms measure mass.']]],
    ['One newton is the force that gives…', 'a 1 kg mass an acceleration of 1 m/s²', [['a 1 kg mass a speed of 1 m/s', 'It’s about acceleration, not speed.'], ['a 1 g mass an acceleration of 1 m/s²', 'It uses kilograms.'], ['a 10 kg mass an acceleration of 10 m/s²', 'That would be 100 N.']]],
    ['A cart has no force acting on it and is already rolling. What happens?', 'it keeps rolling at the same speed', [['it slows down and stops', 'With no force at all, nothing changes its motion.'], ['it speeds up', 'Speeding up needs a force.'], ['it stops right away', 'Stopping needs a force too.']]],
    ['Which is harder to speed up with the same push?', 'a full shopping cart', [['an empty shopping cart', 'More mass means less acceleration for the same force.'], ['they speed up the same', 'More mass means less acceleration.'], ['it depends on the colour', 'Only force and mass matter.']]],
  ]
  const [q, a, w] = rng.pick(Q)
  return prob(<>{q}</>, [{ ask: 'Choose one:', choices: textChoices(rng, a, w) }], [{ math: <>{a}</>, note: 'F = m × a, with F in newtons, m in kilograms, a in m/s²' }])
}

export const fma8Kinds: Kind[] = [
  { id: 'fa8', test: 'all', label: 'Find the acceleration', group: 'F = ma', make: findA },
  { id: 'ff8', test: 'all', label: 'Find the force', group: 'F = ma', make: findF },
  { id: 'fm8', test: 'all', label: 'Find the mass', group: 'F = ma', make: findM },
  { id: 'fcmp8', test: 'all', label: 'What changes?', group: 'F = ma', make: compare },
  { id: 'funit8', label: 'Units & ideas', group: 'F = ma', make: units },
]
