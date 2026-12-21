import { isValidElement, type ReactNode } from 'react'
import type { Problem } from './types'

/** The plain words of a piece of JSX, without rendering it (used to recognise a repeated question). */
export function nodeText(n: ReactNode): string {
  if (n == null || typeof n === 'boolean') return ''
  if (typeof n === 'string' || typeof n === 'number') return String(n)
  if (Array.isArray(n)) return n.map(nodeText).join('')
  if (isValidElement(n)) {
    const { type, props } = n as { type: unknown; props: Record<string, unknown> }
    const own = Object.entries(props).filter(([k, v]) => k !== 'children' && (typeof v === 'string' || typeof v === 'number')).map(([, v]) => v).join(' ')
    if (typeof type === 'function') {
      try {
        return own + nodeText((type as (p: unknown) => ReactNode)(props))
      } catch {
        // a component with hooks can't be called here: its own props and children are enough to tell questions apart
      }
    }
    return own + nodeText(props.children as ReactNode)
  }
  return ''
}

/** what makes a question this question: its prompt, what each step asks, and its correct answer (the wrong answers
    can be drawn at random, so they don't count) */
export const questionText = (p: Problem) =>
  [nodeText(p.prompt), ...p.steps.map((s) => `${nodeText(s.ask)} [${s.choices.find((c) => c.correct)?.key ?? ''}]`)].join(' | ')

/** a short fingerprint of a question's wording */
export function fingerprint(text: string) {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i)
  return (h >>> 0).toString(36)
}
