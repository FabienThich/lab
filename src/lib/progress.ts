import { addDays, today } from './day'
import { load, save } from './storage'

/*
 * What the site remembers about a student. All of it stays in this browser (localStorage); nothing is ever sent
 * anywhere. This file is part of the first page load, so it must not import the practice sets (they are large).
 */

// OLD: ticked-off topic pages, the courses once picked on Home and the daily puzzle; nothing reads them now, they are only cleared
const COURSE = 'lab.course', OLD = ['lab.done', 'lab.courses', 'lab.daily'], TYPES = 'lab.types', TEST = 'lab.test'

/* ---------- the course used last ---------- */
/** the course last chosen in Next test's own menu, so that page opens on it. Nothing else asks for one. */
export const myCourse = () => load<string>(COURSE) ?? testPlan()?.course
export const setMyCourse = (id: string) => save(COURSE, id)

/* ---------- results by question type, and the mistakes that come back ---------- */
/**
 * One question type's results: right on the first try, or missed (a wrong pick, or the solution opened first).
 * A missed type gets a `due` day and comes back with new numbers. Right on or after that day moves it to the next wait
 * in `WAITS`; after the last one it is learned and `due` is removed. Another miss starts the waits again.
 */
type TypeResult = { right: number; missed: number; at: string; due?: string; stage?: number }
export type Results = Record<string, TypeResult>
const WAITS = [2, 5, 14]

export const results = () => load<Results>(TYPES) ?? {}

/** the rule itself, without storage, so the test script can run it */
export function afterAnswer(r: TypeResult | undefined, right: boolean, day: string): TypeResult {
  const was = r ?? { right: 0, missed: 0, at: day }
  if (!right) return { right: was.right, missed: was.missed + 1, at: day, stage: 0, due: addDays(day, WAITS[0]) }
  const next: TypeResult = { ...was, right: was.right + 1, at: day }
  if (was.due && was.due <= day) {
    const stage = (was.stage ?? 0) + 1
    if (stage < WAITS.length) return { ...next, stage, due: addDays(day, WAITS[stage]) }
    delete next.due
    delete next.stage
  }
  return next
}
export const noteAnswer = (kind: string, right: boolean) => {
  const all = results()
  save(TYPES, { ...all, [kind]: afterAnswer(all[kind], right, today()) })
}
/** question types waiting to come back, soonest first */
export const waiting = (all = results()) =>
  Object.entries(all).filter(([, r]) => r.due).sort(([, a], [, b]) => a.due!.localeCompare(b.due!))
export const dueToday = (all = results()) => waiting(all).filter(([, r]) => r.due! <= today()).map(([k]) => k)

/* ---------- a test coming up ---------- */
export type TestPlan = {
  course: string
  /** the units' names, for showing */
  label: string
  /** question type ids on the test */
  kinds: string[]
  /** test day */
  date: string
  /** the day the plan was made */
  start: string
  perDay: number
  /** the set being worked on: question codes in order, how many are finished, how many were right the first time */
  set?: { day: string; codes: string[]; done: number; right: number }
  /** days with a finished set */
  daysDone: string[]
}
export const testPlan = () => load<TestPlan>(TEST)
export const saveTestPlan = (p: TestPlan | undefined) => save(TEST, p ?? null)

/** forget everything above on this device (for shared computers) */
export function forgetMe() {
  for (const k of [COURSE, ...OLD, TYPES, TEST]) {
    try {
      localStorage.removeItem(k)
    } catch {
      // storage blocked: nothing was saved in the first place
    }
  }
}
