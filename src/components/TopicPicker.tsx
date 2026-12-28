import { useState, type PointerEvent, type ReactNode } from 'react'
import type { Kind } from '../practice/types'
import { SharePanel } from './PracticePanels'

// Exam reviews name groups "Unit · topic"; every other set just "topic".
const unitOf = (group: string) => (group.includes(' · ') ? group.split(' · ')[0] : undefined)
const topicOf = (group: string) => group.split(' · ').pop()!

/** the set's groups in the order to show them: each unit's topics together, "Test traps" last */
function groupsOf(kinds: Kind[]) {
  const names = [...new Set(kinds.map((k) => k.group))]
  const units = [...new Set(names.map(unitOf))]
  const place = (g: string) => (unitOf(g) ? units.indexOf(unitOf(g)) : 0)
  const isTraps = (g: string) => Number(g.endsWith('Test traps'))
  return names.sort((a, b) => place(a) - place(b) || isTraps(a) - isTraps(b))
}

type Props = {
  slug: string
  kinds: Kind[]
  /** the question types ticked */
  focus: string[]
  /** the type of the question on screen */
  current: string
  /** ticks these types, moves to a new question if the current type isn't one of them, and returns what is showing */
  applyFocus: (next: string[], current?: string) => { next: string[]; kind: string }
  /** full screen shows only the question; the picker stays loaded so nothing in it is lost */
  hidden: boolean
  codeEntry: ReactNode
  codeMsg: string
}

/** "Focus on": which question types to practise. Phones fold it into one line, so the question comes first. */
export function TopicPicker({ slug, kinds, focus, current, applyFocus, hidden, codeEntry, codeMsg }: Props) {
  const [unfolded, setUnfolded] = useState(false) // phones only: larger screens always show the topics
  const [sharing, setSharing] = useState(false)
  const empty = focus.length === 0
  const groups = groupsOf(kinds)
  const chosen = groups.filter((g) => kinds.some((k) => k.group === g && focus.includes(k.id))).map(topicOf)
  /** the topics ticked, in a few words, for the folded picker */
  const focusText = empty ? 'nothing picked yet'
    : focus.length === kinds.length ? 'every topic'
      : chosen.length <= 2 ? chosen.join(', ') : `${chosen[0]} and ${chosen.length - 1} more topics`
  const flip = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
  const toggle = (id: string) => applyFocus(flip(focus, id))
  const only = (wanted: (k: Kind) => boolean) => applyFocus(kinds.filter(wanted).map((k) => k.id))
  /**
   * Press a topic and sweep across others to change many at once (mouse or touch). Every topic the sweep touches flips,
   * the one you pressed first included. A plain tap still toggles one topic.
   */
  const startSweep = (first: string, e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    const visited = new Set([first])
    let dragged = false
    let cur = focus, curKind = current
    const move = (ev: globalThis.PointerEvent) => {
      const id = (document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-kind]') as HTMLElement | null)?.dataset.kind
      if (!id || visited.has(id)) return
      visited.add(id)
      const next = flip(dragged ? cur : flip(cur, first), id)
      dragged = true
      ;({ next: cur, kind: curKind } = applyFocus(next, curKind))
    }
    const end = (ev: globalThis.PointerEvent) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      if (!dragged && ev.type === 'pointerup') toggle(first)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  return (
    <>
      {/* phones: the picker folded into one line */}
      <button
        hidden={hidden}
        onClick={() => setUnfolded(!unfolded)}
        aria-expanded={unfolded}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-panel-2 px-4 py-2.5 text-left text-sm hover:border-accent sm:hidden"
      >
        <span className="min-w-0 flex-1 truncate"><span className="text-muted">Topic: </span><strong>{focusText}</strong></span>
        <span className="shrink-0 font-semibold text-accent">{unfolded ? 'Close ▲' : 'Change ▼'}</span>
      </button>

      {/* focus picker (hidden in full screen, which shows only the question) */}
      <div hidden={hidden} className={`rounded-xl border border-line bg-panel-2 p-4 ${unfolded ? '' : 'max-sm:hidden'}`}>
        <div className="mb-3 text-xs text-muted sm:hidden">
          <div className="flex items-center gap-2"><span>Have a question code?</span>{codeEntry}</div>
          {codeMsg && <p className="mt-1 text-bad">{codeMsg}</p>}
        </div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">Focus on:</span>
          <button onClick={() => applyFocus(kinds.map((k) => k.id))} className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent">
            Select all
          </button>
          <button onClick={() => applyFocus([])} className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent">
            Unselect all
          </button>
          <span className="text-xs text-muted">· tap a category name to practice only that · press and drag across topics to change several at once</span>
          <button
            onClick={() => setSharing(!sharing)}
            disabled={empty}
            className="ml-auto cursor-pointer rounded-full border border-accent/60 px-3 py-1 text-xs font-semibold text-accent hover:bg-accent/10 disabled:cursor-default disabled:opacity-40"
          >
            {sharing && !empty ? 'Close' : '🔗 Share'}
          </button>
        </div>
        {sharing && !empty && (
          <SharePanel slug={slug} topics={focus} />
        )}
        <div className="space-y-2">
          {groups.map((g, gi) => {
            // Exam review names groups "Unit · topic": show each unit once as a heading above its topics
            const unit = unitOf(g), topic = topicOf(g)
            return (
              <div key={g}>
                {unit && (gi === 0 || unit !== unitOf(groups[gi - 1])) && (
                  <button
                    onClick={() => only((k) => unitOf(k.group) === unit)}
                    title={`Practice only ${unit}`}
                    className={`block cursor-pointer text-left text-sm font-bold text-ink hover:text-accent ${gi > 0 ? 'mt-4' : ''} mb-1.5`}
                  >
                    {unit}
                  </button>
                )}
                {/* name on the left, topics in their own column, so a second row lines up under the first */}
                <div className="flex flex-wrap items-baseline gap-1.5 sm:flex-nowrap">
                  <button
                    onClick={() => only((k) => k.group === g)}
                    title={`Practice only ${topic}`}
                    className="w-full cursor-pointer text-left text-[0.7rem] font-bold tracking-wider text-muted uppercase hover:text-accent sm:w-52 sm:shrink-0"
                  >
                    {topic}
                  </button>
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {kinds
                      .filter((k) => k.group === g)
                      .map((k) => {
                        const on = focus.includes(k.id)
                        return (
                          <button
                            key={k.id}
                            data-kind={k.id}
                            onPointerDown={(e) => startSweep(k.id, e)}
                            onClick={(e) => e.detail === 0 && toggle(k.id)}
                            aria-pressed={on}
                            className={`cursor-pointer touch-pan-y rounded-full border px-3 py-1 text-sm transition select-none ${
                              on ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:text-ink'
                            }`}
                          >
                            {on ? '✓ ' : ''}
                            {k.short ?? k.label}
                          </button>
                        )
                      })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
