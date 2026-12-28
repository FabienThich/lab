import { useEffect, useMemo, useRef, useState } from 'react'
import { makeRng } from '../lib/rng'
import { load, save } from '../lib/storage'
import BANKS from '../practice/banks.json'
import { fingerprint, questionText } from '../practice/qtext'
import type { Kind } from '../practice/types'
import type { Session, Summary } from './PracticePanels'

export const randomSeed = () => 1000 + Math.floor(Math.random() * 90000)
export const pickOne = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

/** question types that come from a fixed list (most science facts): how many different questions each has.
    Written by `npm run test:practice`, which builds thousands of every type and counts the different ones. */
const BANK_SIZE: Record<string, number> = BANKS
/** a question's id within a round: its type plus a fingerprint of its wording (two codes can rebuild the same question) */
const printOf = (k: Kind, seed: number) => `${k.id}:${fingerprint(questionText(k.make(makeRng(`${k.id}.${seed}`))))}`

type Saved = { key: string; done: string[]; complete: boolean }
/** what the progress line shows */
export type Round = { size: number; topics: number; done: number; complete: boolean }

/**
 * Rounds for science: a round is every question in the topics ticked right now (`focus`; math passes none). Questions
 * don't repeat within a round, and the student is told when it is finished. Changing the topics starts a new round.
 * Kept on this device only (localStorage `lab.round`), so a reload carries on.
 */
export function useRound(slug: string, kinds: Kind[], focus: string[]) {
  const banks = focus.filter((k) => BANK_SIZE[k]).sort()
  const key = `${slug}|${banks.join(',')}`
  const size = banks.reduce((n, k) => n + BANK_SIZE[k], 0)
  const [round, setRound] = useState<Saved>(() => load<Saved>('lab.round') ?? { key: '', done: [], complete: false })
  useEffect(() => save('lab.round', round), [round])
  const done = round.key === key ? round.done : []
  const complete = round.key === key && round.complete

  /** a question counts once it is solved or its solution is opened */
  const count = (kind: Kind, seed: number) => {
    if (!banks.includes(kind.id)) return
    const print = printOf(kind, seed)
    setRound((r) => {
      const cur = r.key === key && !r.complete ? r.done : []
      if (cur.includes(print)) return r
      const next = [...cur, print]
      return { key, done: next, complete: next.length >= size }
    })
  }
  /** a new question from the ticked types: one not done yet this round, or the first of a new round */
  const next = (types: string[]) => {
    const used = complete ? [] : done
    if (complete) setRound({ key, done: [], complete: false })
    const left = types.filter((k) => !banks.includes(k) || used.filter((x) => x.startsWith(`${k}:`)).length < BANK_SIZE[k])
    const id = pickOne(left.length ? left : types)
    const kind = kinds.find((k) => k.id === id)
    let seed = randomSeed()
    if (kind && banks.includes(id)) {
      for (let tries = 0; tries < 150 && used.includes(printOf(kind, seed)); tries++) seed = randomSeed()
    }
    return { kind: id, seed }
  }
  return { size, topics: banks.length, done: done.length, complete, count, next }
}

/** a practice session ends after this long away */
const SESSION_GAP = 3 * 60 * 60 * 1000

/**
 * Exam reviews only (the teacher's choice): this session's results by question type, right on the first try or missed
 * (a wrong pick, or the solution opened). Kept on this device only (`lab.session.<slug>`).
 */
export function useSession(slug: string, kinds: Kind[]) {
  const key = slug.startsWith('exam-') ? `lab.session.${slug}` : undefined
  const [session, setSession] = useState<Session>(() => {
    const s = load<Session>(key)
    return s && Date.now() - s.at < SESSION_GAP ? s : { at: 0, res: {} }
  })
  useEffect(() => save(key, session), [key, session])
  const recorded = useRef('')
  /** count a question once */
  const record = (code: string, right: boolean) => {
    if (!key || recorded.current === code) return
    recorded.current = code
    const kind = code.split('.')[0]
    setSession((s) => {
      const r = s.res[kind] ?? { right: 0, missed: 0 }
      return { at: Date.now(), res: { ...s.res, [kind]: right ? { ...r, right: r.right + 1 } : { ...r, missed: r.missed + 1 } } }
    })
  }
  /** undefined until there is something to show */
  const summary = useMemo((): Summary | undefined => {
    const rows = Object.entries(session.res).filter(([k]) => kinds.some((x) => x.id === k))
    if (!rows.length) return undefined
    return {
      total: rows.reduce((n, [, r]) => n + r.right + r.missed, 0),
      right: rows.reduce((n, [, r]) => n + r.right, 0),
      got: rows.filter(([, r]) => r.missed === 0),
      work: rows.filter(([, r]) => r.missed > 0).sort(([, a], [, b]) => b.missed - a.missed),
    }
  }, [session, kinds])
  return { summary, record, clear: () => setSession({ at: 0, res: {} }) }
}
