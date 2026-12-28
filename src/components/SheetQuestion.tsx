import { Children, isValidElement, use, type ReactNode } from 'react'
import { stripStep } from '../practice/fmt'
import { askedSteps, drillOf, letter, needsChoices, printedSteps, promptText, showsParts, textOf, type SheetItem } from '../practice/worksheet'
import { FirstVersion } from './firstVersion'
import { rootify } from './ui'

/** does the prompt itself say what to do? If not, the practice page's "Answer:" line is shown too */
const TELLS = /[?]|\b(find|solve|evaluate|write|simplify|factor|expand|describe|draw|name|convert|change|differentiate|state|classify|predict|prove|use|read|rearrange|divide|express)\b/i
/** the same, right after an equation: promptText leaves no space there ("tₙ₋₁ + 2Find its …") */
const TELLS_AFTER_EQ = /(Find|find|Solve|Write|State|Simplify|Evaluate|Differentiate)/

/** a part without its "Step 1:" and without a "= …" or ":" at the end, so it can go inside a sentence */
function tidy(ask: ReactNode): ReactNode {
  const end = /\s*(=\s*…?|:)\s*$/
  const x = stripStep(ask)
  if (typeof x === 'string') return x.replace(end, '')
  if (!isValidElement(x)) return x
  const kids = Children.toArray((x.props as { children?: ReactNode }).children)
  const i = kids.length - 1
  return typeof kids[i] === 'string' ? <>{kids.slice(0, i)}{(kids[i] as string).replace(end, '')}</> : x
}
/** the parts of these types, written as the rest of the question's sentence */
const SENTENCE: Record<string, (parts: ReactNode[]) => ReactNode> = {
  notation: ([a, b]) => <><span className="ws-tight">,</span> find {a} and {b}.</>,
  inverse: ([a, b]) => <> to find {a} and {b}.</>,
  expgraph: () => <><span className="ws-tight">:</span> state the horizontal asymptote, the range, the y-intercept, and whether it is increasing or decreasing.</>,
  terminal: ([, ratio]) => <> Find r, {ratio}, and θ to the nearest degree (0° ≤ θ ≤ 360°).</>,
  terminalrad: () => <> Find r in simplest radical form, the six trigonometric ratios as exact values (rationalize the denominators of sin θ, cos θ and tan θ), the related acute angle β, and θ. Round angles to the nearest tenth of a degree.</>,
  ambig: ([, b]) => <> Find {b}.</>,
  sinprops: () => <><span className="ws-tight">:</span> state its amplitude, period, maximum, minimum and phase shift.</>,
  factork: () => <><span className="ws-tight">.</span> State the period, phase shift, maximum, minimum and y-intercept.</>,
  graphfeat: (parts) => <> Give the maximum, minimum, amplitude, axis, period, k, and {parts[3]}.</>,
  ferris: ([a, b]) => <> Find {a} and {b}.</>,
  sinapp: ([a, b]) => <> Find {a} and {b}.</>,
}

/** a proof's prompt ends with its first line ("L.S. = …"), for the screen; on paper the student writes it */
function withoutFirstLine(prompt: ReactNode): ReactNode {
  if (!isValidElement(prompt)) return prompt
  const kids = Children.toArray((prompt.props as { children?: ReactNode }).children).slice(0, -1)
  if (kids.length < 2 || !isValidElement(kids[0])) return <>{kids}</>
  // "Prove: …" and, under it, "Simplify each side on its own until they match." → one line
  return <>Prove by simplifying each side on its own until they match: {Children.toArray((kids[0].props as { children?: ReactNode }).children).slice(1)}</>
}

/** a worksheet question's words, parts and choices; `solved` circles the correct choice; `drill` leaves out the instruction, which is printed above */
export function QuestionText({ item, solved = false, drill = false }: { item: SheetItem; solved?: boolean; drill?: boolean }) {
  const { problem } = item
  const old = use(FirstVersion)
  const asked = askedSteps(item)
  const parts = printedSteps(item).map((s) => s.ask)
  const choices = needsChoices(item) ? asked[0].choices : null
  const all = typeof asked[0].ask === 'string' && /all (the )?solutions/i.test(asked[0].ask) // "Solve …" already says it
  const showAsk = !choices && !all && !problem.proof && asked.length === 1 && !TELLS.test(promptText(problem)) && !TELLS_AFTER_EQ.test(promptText(problem))
  const find = !old && /^\s*the\b/.test(textOf(stripStep(asked[0].ask)))
  const sentence = SENTENCE[item.kind.id]
  if (drill) return <>{rootify(drillOf(item)!.body, true)}</>
  return (
    <>
      {rootify(!old && problem.proof ? withoutFirstLine(problem.prompt) : problem.prompt, true)}
      {showAsk && <>{find && (/[.?!:]\s*$/.test(promptText(problem)) ? ' Find' : <><span className="ws-tight">.</span> Find</>)} {rootify(stripStep(asked[0].ask), true)}{find && '.'}</>}
      {old && asked.length > 1 && (
        <ol>{asked.map((s, i) => <li key={i}>{letter(i).toLowerCase()}) {rootify(stripStep(s.ask), true)}</li>)}</ol>
      )}
      {!old && item.kind.id === 'fourways' && ' Use sin, −sin, cos and −cos.'}
      {!old && showsParts(item) && (sentence
        ? rootify(sentence(parts.map(tidy)), true)
        : parts.map((ask, i) => <span key={i}> <b>{letter(i).toLowerCase()})</b> {rootify(stripStep(ask), true)}</span>))}
      {choices && (
        <div className="ws-choices">{choices.map((c, i) => <div key={c.key}><span className={solved && c.correct ? 'ws-circled' : undefined}>{letter(i)}.</span> <span className="math">{rootify(c.content, true)}</span></div>)}</div>
      )}
    </>
  )
}

/** "positive, because …" → "positive", "No: it is …" → "No": under a question the reason would give the work away */
function withoutReason(x: ReactNode): ReactNode {
  if (typeof x === 'string') return x.replace(/,? because\b.*$/s, '').replace(/^(yes|no):.*$/is, '$1')
  if (!isValidElement(x)) return x
  const kids = Children.toArray((x.props as { children?: ReactNode }).children)
  const i = kids.findIndex((k) => typeof k === 'string' && /\bbecause\b/.test(k))
  return i < 0 ? x : <>{kids.slice(0, i)}{withoutReason(kids[i])}</>
}
/** the correct answer: a letter for a multiple-choice question. `brief` leaves out the reason. */
export function Answer({ item, brief = false }: { item: SheetItem; brief?: boolean }) {
  const old = use(FirstVersion)
  const asked = old ? askedSteps(item) : printedSteps(item)
  const right = asked.map((s) => s.choices.find((c) => c.correct)!)
  if (needsChoices(item)) return <>{letter(askedSteps(item)[0].choices.indexOf(right[0]))}</>
  // letters only when the question has them too (pyramid3d's are in its own words)
  const letters = right.length > 1 && (old || (showsParts(item) && !SENTENCE[item.kind.id]) || /\bb\)/.test(promptText(item.problem)))
  return <>{right.map((c, i) => <span key={i} className="ws-one">{letters && `${letter(i).toLowerCase()}) `}<span className="math">{rootify(brief ? withoutReason(c.content) : c.content, true)}</span>{!letters && i < right.length - 1 && ';'}</span>)}</>
}
