import { MTH1W } from './grade9'
import { MPM2D } from './grade10'
import { MCR3U } from './grade11'
import { MCV4U } from './mcv4u'
import { MDM4U } from './mdm4u'
import { MHF4U } from './mhf4u'
import type { Proof } from './types'

/**
 * The extra written proofs, each shown under "More proofs" on its topic page (`page`). Only proofs the page's own Reveal
 * doesn't give. One that two courses use is written once, in the first.
 */
const COURSES = { 'Grade 9': MTH1W, 'Grade 10': MPM2D, 'Grade 11': MCR3U, 'Advanced Functions': MHF4U, 'Calculus & Vectors': MCV4U, 'Data Management': MDM4U }

export const PROOFS: (Proof & { course: string; unit: string })[] = Object.entries(COURSES)
  .flatMap(([course, units]) => units.flatMap((u) => u.proofs.map((p) => ({ ...p, course, unit: u.unit }))))

export const proofsOn = (slug: string) => PROOFS.filter((p) => p.page === slug)
