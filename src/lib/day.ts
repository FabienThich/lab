import { load } from './storage'

/** Days as local-time text, "2026-12-27", so a day changes at the student's own midnight. */
const two = (n: number) => String(n).padStart(2, '0')
const text = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`

/** Today. On the dev server only, `lab.testday` ("2027-01-02") stands in for it, to try out features that wait for days. */
export function today(): string {
  if (import.meta.env.DEV && typeof localStorage !== 'undefined') {
    const fake = load<string>('lab.testday')
    if (fake) return fake
  }
  return text(new Date())
}

/** whole days since 1970, for counting between two days */
const dayNumber = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000)
}
export const addDays = (day: string, n: number) => {
  const [y, m, d] = day.split('-').map(Number)
  return text(new Date(y, m - 1, d + n))
}
export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from)
/** "Friday, January 2" */
export const niceDay = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })
}
export const inDays = (n: number) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`)
