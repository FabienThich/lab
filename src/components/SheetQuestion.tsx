import { stripStep } from '../practice/fmt'
import { askedSteps, letter, needsChoices, promptText, type SheetItem } from '../practice/worksheet'
import { rootify } from './ui'

/** does the prompt itself say what to do? If not, the practice page's "Answer:" line is shown too */
const TELLS = /[?]|\b(find|solve|evaluate|write|simplify|factor|expand|describe|draw|name|convert|change|differentiate|state|classify|predict|prove|use|read|rearrange|divide|express)\b/i
/** the same, right after an equation: promptText leaves no space there ("tₙ₋₁ + 2Find its …") */
const TELLS_AFTER_EQ = /(Find|Solve|Write|State|Simplify|Evaluate|Differentiate)/

/** a worksheet question's words, parts and choices; `solved` circles the correct choice */
export function QuestionText({ item, solved = false }: { item: SheetItem; solved?: boolean }) {
  const { problem } = item
  const asked = askedSteps(item)
  const choices = needsChoices(item) ? asked[0].choices : null
  const all = typeof asked[0].ask === 'string' && /all (the )?solutions/i.test(asked[0].ask) // "Solve …" already says it
  const showAsk = !choices && !all && !problem.proof && asked.length === 1 && !TELLS.test(promptText(problem)) && !TELLS_AFTER_EQ.test(promptText(problem))
  return (
    <>
      {rootify(problem.prompt, true)}
      {showAsk && <> {rootify(stripStep(asked[0].ask), true)}</>}
      {asked.length > 1 && (
        <ol>{asked.map((s, i) => <li key={i}>{letter(i).toLowerCase()}) {rootify(stripStep(s.ask), true)}</li>)}</ol>
      )}
      {choices && (
        <div className="ws-choices">{choices.map((c, i) => <div key={c.key}><span className={solved && c.correct ? 'ws-circled' : undefined}>{letter(i)}.</span> <span className="math">{rootify(c.content, true)}</span></div>)}</div>
      )}
    </>
  )
}

/** the correct answer: a letter for a multiple-choice question */
export function Answer({ item }: { item: SheetItem }) {
  const asked = askedSteps(item)
  const right = asked.map((s) => s.choices.find((c) => c.correct)!)
  if (needsChoices(item)) return <>{letter(asked[0].choices.indexOf(right[0]))}</>
  return <>{right.map((c, i) => <span key={i} className="ws-one">{right.length > 1 && `${letter(i).toLowerCase()}) `}<span className="math">{rootify(c.content, true)}</span></span>)}</>
}
