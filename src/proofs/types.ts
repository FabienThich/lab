import type { PicId } from './pics'

/** One step: what we do and why, in full sentences, then the lines of math it gives (if any). */
export type ProofStep = [say: string, ...math: string[]]

/**
 * One formula and its full proof, in the short notation of tx() in practice/kit.tsx:
 * {a|b} fraction · ^{…} exponent · _{…} subscript · ⟨…⟩ tall brackets · ‹a…› ‹b…› ‹c…› ‹h…› colours.
 */
export type Proof = {
  /** part of the address: #/slope?proof=midpoint */
  id: string
  name: string
  /** one or more forms of the formula */
  formula: string[]
  /** what the letters mean, or when the formula works */
  where?: string
  /** a drawing from pics.tsx that the proof uses */
  pic?: PicId
  /** the plan in a sentence or two, before any algebra */
  idea: string
  steps: ProofStep[]
  /** the formula (or a step of the proof) with real numbers, shown once the proof is finished */
  example: ProofStep[]
  /** a special case, an assumption, or a common mistake */
  note?: string
  /** the topic page it belongs to */
  page: string
}
export type ProofUnit = { unit: string; proofs: Proof[] }
