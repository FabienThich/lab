import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { find, LESSONS, type Entry } from '../lib/search'

/** The practice types to search. The sets are large, so they load the first time search is opened. */
const loadPractice = async (): Promise<Entry[]> => {
  const { UNITS } = await import('../practice/planner')
  return UNITS.flatMap((s) => s.kinds.map((k) => ({
    path: `/practice/${s.slug}?pick=${k.id}`, title: k.label, where: `${s.grade} · ${s.title} · ${k.group}`, course: s.course, trap: !!k.trapFor,
    words: [k.label, k.group, `${s.title} ${s.grade} ${s.course}`],
  })))
}

/** every formula proved on a topic page, loaded the same way */
const loadFormulas = async (): Promise<Entry[]> => (await import('../proofs/find')).FORMULA_ENTRIES

/** Header search: topic pages, formulas and practice together. Opens with the button, or "/" on a keyboard. */
export function Search() {
  const box = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [practice, setPractice] = useState<Entry[] | 'failed' | null>(null)
  const [proofs, setProofs] = useState<Entry[]>([])
  const open = () => {
    if (box.current?.open) return
    box.current?.showModal()
    if (!proofs.length) loadFormulas().then(setProofs, () => {}) // the rest of search still works without them
    if (!Array.isArray(practice)) loadPractice().then(setPractice, () => setPractice('failed'))
  }
  const openRef = useRef(open)
  useEffect(() => { openRef.current = open })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || typing) return
      e.preventDefault()
      openRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const lessons = useMemo(() => find(LESSONS, q, 6), [q])
  const sets = useMemo(() => (Array.isArray(practice) ? find(practice, q, 8) : []), [q, practice])
  const formulas = useMemo(() => find(proofs, q, 8), [q, proofs])
  const go = (path: string) => {
    box.current?.close()
    navigate(path)
  }
  const list = (name: string, rows: Entry[]) => rows.length > 0 && (
    <section>
      <h2 className="px-2 pt-3 pb-1 text-xs font-bold tracking-wider text-muted uppercase">{name}</h2>
      {rows.map((r) => (
        <button key={r.path + r.title} onClick={() => go(r.path)} className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-accent/10 focus-visible:bg-accent/10">
          <span className="block font-semibold text-ink">{r.title}</span>
          <span className="block text-xs text-muted">{r.where}</span>
        </button>
      ))}
    </section>
  )

  return (
    <>
      <button onClick={open} title="Search" aria-label="Search" className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-semibold text-muted hover:border-accent hover:text-ink">
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">Search</span>
      </button>
      <dialog
        ref={box}
        aria-label="Search visualizations, proofs and practice"
        onClose={() => setQ('')}
        onClick={(e) => e.target === box.current && box.current?.close()}
        className="mx-auto mt-[8vh] w-[min(38rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-panel p-0 text-ink shadow-2xl backdrop:bg-black/50"
      >
        <form onSubmit={(e) => { e.preventDefault(); const first = lessons[0] ?? formulas[0] ?? sets[0]; if (first) go(first.path) }} className="flex items-center gap-2 border-b border-line p-3">
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return
              e.preventDefault() // a search box would only clear its text on the first Esc
              box.current?.close()
            }}
            placeholder="Try Monty Hall, related rates or ambiguous case"
            aria-label="Search visualizations, proofs and practice"
            className="min-w-0 flex-1 rounded-lg border border-line bg-page px-3 py-2.5 text-base text-ink placeholder:text-ellipsis"
          />
          <button type="button" onClick={() => box.current?.close()} className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:text-ink">Close</button>
        </form>
        <div className="max-h-[60vh] overflow-y-auto p-2 pb-3" aria-live="polite">
          {!q.trim() && <p className="px-3 py-6 text-center text-muted">Type a topic to find its visualization, proof and practice questions.</p>}
          {list('Visualizations and proofs', lessons)}
          {list('Formulas', formulas)}
          {list('Practice questions', sets)}
          {q.trim() && practice === null && <p className="px-3 py-3 text-sm text-muted">Loading practice questions…</p>}
          {practice === 'failed' && <p className="px-3 py-3 text-sm text-bad">Practice questions didn’t load. Check your connection, then close and reopen search.</p>}
          {q.trim() && Array.isArray(practice) && !lessons.length && !formulas.length && !sets.length && <p className="px-3 py-6 text-center text-muted">Nothing found for “{q.trim()}”. Try a shorter word.</p>}
        </div>
      </dialog>
    </>
  )
}
