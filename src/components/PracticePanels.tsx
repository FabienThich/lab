import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { FormulaCard } from '../practice/formulas'
import { SheetCodeBox } from './SheetCodeBox'
import { Button, rootify } from './ui'

/* The panels that open around a practice question. Practice.tsx holds the state; these only draw it. */

/** each formula, what every letter means, and the topic page that proves it */
export function Formula({ card }: { card: FormulaCard }) {
  return (
    <div className="anim-rise mt-6 rounded-xl border border-side-c/40 bg-side-c/5 p-4 sm:p-5">
      <div className="mb-3 text-xs font-bold tracking-wider text-side-c uppercase">Formula</div>
      <div className="space-y-3">
        {card.formulas.map((f, i) => (
          <div key={i} className="math max-w-full overflow-x-auto pr-[0.25em] text-xl">{rootify(f, true)}</div>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {card.vars.map(([sym, meaning], i) => (
          <div key={i} className="contents">
            <dt className="math text-lg font-semibold text-ink">{rootify(sym, true)}</dt>
            <dd className="self-center text-muted">{rootify(meaning, true)}</dd>
          </div>
        ))}
      </dl>
      {card.learn && (
        <p className="mt-4 text-sm text-muted">
          Learn it first: <Link to={`/${card.learn.slug}`} className="text-accent underline">{card.learn.title}</Link>{card.inToolbox ? '. The proof is in the toolbox at the bottom of the unit’s practice page.' : ', where the formula is proved.'}
        </p>
      )}
    </div>
  )
}

/** the worked solution, one step at a time: a student can try the rest before looking (or show every step at once) */
export function Solution({ lines }: { lines: { math: ReactNode; note?: ReactNode }[] }) {
  const [shown, setShown] = useState(1)
  const n = Math.min(shown, lines.length)
  return (
    <div className="mt-6 border-t border-line pt-6">
      <ol className="space-y-5">
        {lines.slice(0, n).map((l, i) => (
          <li key={i} className="anim-rise border-l-2 border-side-c/50 pl-5">
            <div className="math overflow-x-auto pr-[0.25em] text-xl leading-relaxed">{rootify(l.math, true)}</div>
            {l.note && <div className="mt-1 text-sm text-muted">{rootify(l.note, true)}</div>}
          </li>
        ))}
      </ol>
      {n < lines.length && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={() => setShown(n + 1)}>
            Show next step ({n + 1} of {lines.length})
          </Button>
          <button onClick={() => setShown(lines.length)} className="cursor-pointer text-sm text-muted underline hover:text-ink">
            Show all steps
          </button>
          <span className="text-sm text-muted">Try the next step yourself first.</span>
        </div>
      )}
    </div>
  )
}

/** one practice session's results by question type */
export type Session = { at: number; res: Record<string, { right: number; missed: number }> }
/** a session sorted into types answered right every time and types missed at least once */
export type Summary = { total: number; right: number; got: [string, Session['res'][string]][]; work: [string, Session['res'][string]][] }

const ResultList = ({ rows, labelOf }: { rows: Summary['got']; labelOf: (id: string) => string }) => (
  <ul className="space-y-1 text-base">
    {rows.map(([k, r]) => (
      <li key={k} className="flex justify-between gap-3">
        <span>{labelOf(k)}</span>
        <span className="shrink-0 text-muted">{r.right} of {r.right + r.missed} right</span>
      </li>
    ))}
  </ul>
)

/** exam reviews: what went well and what to practise more, opened on request */
export function SummaryPanel({ summary, labelOf, onClear, onPracticeMissed }: { summary: Summary; labelOf: (id: string) => string; onClear: () => void; onPracticeMissed: () => void }) {
  // clearing asks once more first, so a stray tap doesn't wipe the student's results
  const [confirmClear, setConfirmClear] = useState(false)
  return (
    <div className="anim-rise space-y-3 rounded-xl border border-line bg-panel-2 p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="font-semibold">
          This session: {summary.total} question{summary.total === 1 ? '' : 's'}, {summary.right} right on the first try
        </p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {confirmClear ? (
            <>
              <span className="text-sm">Clear all results for this session?</span>
              <button onClick={onClear} className="cursor-pointer rounded-md border border-bad px-3 py-1 text-sm font-semibold text-bad hover:bg-bad/10">
                Yes, clear
              </button>
              <button onClick={() => setConfirmClear(false)} className="cursor-pointer rounded-md border border-line px-3 py-1 text-sm hover:text-accent">
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setConfirmClear(true)} className="cursor-pointer rounded-md border border-line px-3 py-1 text-sm text-muted hover:border-bad hover:text-bad">
              🗑 Clear summary
            </button>
          )}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-good/40 bg-good/10 p-3">
          <div className="mb-1 font-semibold text-good">✓ Got these</div>
          {summary.got.length ? (
            <ResultList rows={summary.got} labelOf={labelOf} />
          ) : (
            <p className="text-sm text-muted">Nothing yet with every question right the first time. Keep going!</p>
          )}
        </div>
        <div className="rounded-lg border border-bad/40 bg-bad/10 p-3">
          <div className="mb-1 font-semibold text-bad">↻ Practice more</div>
          {summary.work.length ? (
            <ResultList rows={summary.work} labelOf={labelOf} />
          ) : (
            <p className="text-sm text-muted">Nothing missed this session. Nice work!</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {summary.work.length > 0 && (
          <button
            onClick={onPracticeMissed}
            className="cursor-pointer rounded-md border border-accent px-3 py-1 font-semibold text-accent hover:bg-accent/10"
          >
            Practice only the topics I missed
          </button>
        )}
        <p className="text-xs text-muted">
          “Missed” means a wrong pick or opening the worked solution. Kept on this device only; a new session starts after 3 hours
          away, or when you clear it.
        </p>
      </div>
    </div>
  )
}

/** the codes a student wants to ask about, to copy and send to their tutor */
export function AskList({ codes, copied, onCopy, onOpen, onRemove, onClear }: {
  codes: string[]
  copied: boolean
  onCopy: () => void
  onOpen: (code: { kind: string; seed: number }) => void
  onRemove: (code: string) => void
  onClear: () => void
}) {
  return (
    <div className="rounded-xl border border-line bg-panel-2 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-semibold">Questions for my tutor ({codes.length})</span>
        <button onClick={onCopy} className="ml-auto cursor-pointer rounded-md border border-line px-2 py-0.5 text-sm hover:text-accent">
          {copied ? 'Copied ✓' : 'Copy all'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {codes.map((c) => {
          const [k, sd] = c.split('.')
          return (
            <span key={c} className="flex items-center rounded-md border border-line bg-page font-mono text-sm">
              <button onClick={() => onOpen({ kind: k, seed: Number(sd) })} className="cursor-pointer px-2 py-0.5 hover:text-accent" title="open this question again">
                {c}
              </button>
              <button onClick={() => onRemove(c)} className="cursor-pointer border-l border-line px-1.5 py-0.5 text-muted hover:text-bad" aria-label={`remove ${c}`}>
                ✕
              </button>
            </span>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-muted">
        Kept on this device only, even after you close the page. Copy it to send to your tutor, or{' '}
        <button onClick={onClear} className="cursor-pointer underline hover:text-ink">
          clear the list
        </button>
        .
      </p>
    </div>
  )
}

/** a link to the ticked topics with a question goal, and the printable worksheet */
export function SharePanel({ slug, topics, goal, setGoal, link, copied, onCopy }: {
  slug: string
  topics: string[]
  goal: number
  setGoal: (n: number) => void
  link: string
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div className="anim-rise mb-3 space-y-2 rounded-lg border border-accent/40 bg-page p-3 text-sm">
      <p className="text-muted">
        Send a link that opens this page with only the ticked topics and a question goal. Whoever opens it sees a progress bar and, at the end, the
        questions worth going over.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">Questions:</span>
        {[5, 10, 15, 20].map((n) => (
          <button
            key={n}
            onClick={() => setGoal(n)}
            className={`cursor-pointer rounded-full border px-3 py-0.5 font-semibold ${goal === n ? 'border-accent bg-accent/15 text-accent' : 'border-line text-ink'}`}
          >
            {n}
          </button>
        ))}
        <span className="text-muted">· {topics.length} type{topics.length === 1 ? '' : 's'} ticked</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 overflow-x-auto rounded-md border border-line bg-panel px-2 py-1 whitespace-nowrap">{link}</code>
        <button onClick={() => onCopy()} className="cursor-pointer rounded-md border border-accent px-3 py-1 font-semibold text-accent hover:bg-accent/10">
          {copied ? 'Copied ✓' : 'Copy link'}
        </button>
      </div>
      <div className="space-y-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Link
            to={`/worksheet/${slug}?topics=${topics.join(',')}`}
            target="_blank"
            className="rounded-md border border-accent px-3 py-1.5 font-semibold text-accent no-underline hover:bg-accent/10"
          >
            🖨 Print
          </Link>
          <span className="text-muted">Put the ticked topics on paper, with answers and room to work.</span>
        </div>
        <SheetCodeBox />
      </div>
    </div>
  )
}
