import { cloneElement, createElement, Fragment, isValidElement, useState, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import { gcd } from '../lib/math'

/* ---------- Math notation: stacked fractions (never write "/" for division) ---------- */
export function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span data-tall className="mx-[0.15em] inline-flex flex-col items-center text-[0.85em] leading-[1.15] not-italic" style={{ verticalAlign: 'middle' }}>
      <span className="px-[0.2em] pb-[0.06em]">{rootify(n)}</span>
      <span className="self-stretch border-t-[1.5px] border-current px-[0.2em] pt-[0.1em] text-center">{rootify(d)}</span>
    </span>
  )
}

/* A typed "√3" can't stretch: its bar stops short and a tall glyph pokes through a fraction line. rootify turns
   √3, √x and √(…) in text into the drawn <Sqrt>, whose bar covers the whole number (brackets inside the root are fine: "√((x + 1)² + 4)").
   It also sets vectors like u⃗ in the math font: the plain text font has no arrow and shows a box. */
const ROOT_RE = /√(\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)|\d+(?:\.\d+)?|[A-Za-z](?![A-Za-z]))|[A-Za-zτ]+\u20D7/g
const NO_ROOT = new Set(['svg', 'text', 'tspan', 'title', 'option', 'textarea', 'input', 'code'])
/** "tan θ" is one thing: a no-break space keeps the function and its angle on the same line */
const FN = '(?:sin|cos|tan|csc|sec|cot|log|ln)[²³⁻¹₀-₉]*'
const FN_SPACE = new RegExp(`(?<![A-Za-z])(${FN}) (?=[−(|∣√]?[\\dA-Zxtθαβπ√](?![a-z]{2})|$)`, 'g')
const FN_END = new RegExp(`(?<![A-Za-z])${FN}$`)
/** the same when JSX has split it into pieces: "{f} θ" */
const keepFns = (kids: ReactNode[]) =>
  kids.map((k, i) => (typeof k === 'string' && k.startsWith(' ') && typeof kids[i - 1] === 'string' && FN_END.test(kids[i - 1] as string) ? `\u00a0${k.slice(1)}` : k))
// oxlint-disable-next-line react/only-export-components -- Frac and Sqrt need it, and it needs them
export function rootify(node: ReactNode, deep = false): ReactNode {
  if (typeof node === 'string') {
    const text = node.replace(FN_SPACE, '$1\u00a0')
    if (!text.includes('√') && !text.includes('\u20D7')) return text
    const out: ReactNode[] = []
    let last = 0, i = 0
    for (const m of text.matchAll(ROOT_RE)) {
      const key = `r${i++}`
      out.push(text.slice(last, m.index), m[1] ? <Sqrt key={key}>{rootify(m[2] ?? m[1], deep)}</Sqrt> : <span key={key} className="math">{m[0]}</span>)
      last = m.index + m[0].length
    }
    if (!i) return text
    out.push(text.slice(last))
    return out
  }
  // spread into a fragment: a returned array would make React ask for keys on children that never needed them
  if (Array.isArray(node)) return createElement(Fragment, null, ...joinRoots(keepFns(node)).map((k) => rootify(k, deep)))
  if (!isValidElement(node)) return node
  const el = node as ReactElement<{ children?: ReactNode }>
  const kids = el.props.children
  if (deep && typeof el.type === 'function' && el.type !== Sqrt && typeof kids !== 'function') {
    const type = el.type as Fn
    return isStandIn.has(type) ? node : createElement(standIn(type), el.key === null ? el.props : { ...el.props, key: el.key })
  }
  if (kids === undefined || typeof kids === 'function' || el.type === Sqrt || (typeof el.type === 'string' && NO_ROOT.has(el.type))) return node
  return Array.isArray(kids) ? cloneElement(el, undefined, ...joinRoots(keepFns(kids)).map((k) => rootify(k, deep))) : cloneElement(el, undefined, rootify(kids, deep))
}

/** JSX splits "√{n}" and "√({a} + {b})" into pieces: put each root back together so its bar covers all of it. */
function joinRoots(kids: ReactNode[]): ReactNode[] {
  const isText = (k: ReactNode) => typeof k === 'string' || typeof k === 'number'
  if (!kids.some((k) => typeof k === 'string' && k.includes('√'))) return kids
  const list: ReactNode[] = []
  for (const k of kids) {
    if (k === null || k === undefined || typeof k === 'boolean') continue
    if (isText(k) && typeof list[list.length - 1] === 'string') list[list.length - 1] = `${list[list.length - 1] as string}${k as string}`
    else list.push(typeof k === 'number' ? String(k) : k)
  }
  const out: ReactNode[] = []
  for (let i = 0; i < list.length; i++) {
    const t = list[i]
    if (typeof t !== 'string') { out.push(t); continue }
    // a root sign right before an element, like √ and then a fraction
    if (t.endsWith('√') && i + 1 < list.length) {
      out.push(t.slice(0, -1), <Sqrt key={`j${i}`}>{list[++i]}</Sqrt>)
      continue
    }
    // √( … ) with elements inside: find the bracket that closes it, which may be in a later piece
    const from = t.lastIndexOf('√(')
    let depth = 0, end = -1, j = i, k = from + 1
    if (from >= 0) {
      for (; j < list.length && end < 0; j++, k = 0) {
        const u = list[j]
        if (typeof u !== 'string') continue
        for (; k < u.length; k++) {
          if (u[k] === '(') depth++
          if (u[k] === ')' && --depth === 0) { end = k; break }
        }
      }
      j--
    }
    if (from >= 0 && end >= 0 && j > i) {
      const last = list[j] as string
      out.push(t.slice(0, from), <Sqrt key={`j${i}`}>{createElement(Fragment, null, t.slice(from + 2), ...list.slice(i + 1, j), last.slice(0, end))}</Sqrt>)
      list[j] = last.slice(end + 1)
      i = j - 1
    } else out.push(t)
  }
  return out
}

/* deep: roots drawn inside small components (<Terms>, <VR> …) can't be seen from outside, so each component is swapped for
   one that draws the same thing and then fixes its roots. One stand-in per component, so hooks inside it still work. */
type Fn = (props: object) => ReactNode
const standIns = new WeakMap<Fn, Fn>()
const isStandIn = new WeakSet<Fn>()
function standIn(type: Fn): Fn {
  let f = standIns.get(type)
  if (!f) {
    f = (props) => rootify(type(props), true)
    standIns.set(type, f)
    isStandIn.add(f)
  }
  return f
}

/** An exponent for <Par>: a typed ² can't move, so it would sit halfway down tall brackets (`.par + sup` in index.css lifts this one). */
export const Up = ({ children }: { children: ReactNode }) => <sup data-full="">{children}</sup>

/** Round brackets that stretch to the height of what's inside, so they cover a whole stacked fraction. */
export function Par({ children }: { children: ReactNode }) {
  const side = (d: string) => (
    <svg viewBox="0 0 6 24" preserveAspectRatio="none" className="w-[0.32em] shrink-0 self-stretch" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  )
  return (
    <span className="par mx-[0.04em] inline-flex items-stretch not-italic" style={{ verticalAlign: 'middle' }}>
      <span className="sr-only">(</span>
      {side('M5 0.8 Q0.6 12 5 23.2')}
      <span className="inline-flex items-center px-[0.04em]">{children}</span>
      {side('M1 0.8 Q5.4 12 1 23.2')}
      <span className="sr-only">)</span>
    </span>
  )
}

/**
 * A square root whose bar covers everything inside it, the way a textbook draws it: the point of the sign sits on the
 * line the numbers stand on, and only goes lower to cover a stacked fraction (`.root-of` in index.css).
 */
export function Sqrt({ children }: { children: ReactNode }) {
  return (
    <span className="root-of mx-[0.05em] inline-flex items-stretch not-italic">
      <svg viewBox="0 0 10 20" preserveAspectRatio="none" className="w-[0.5em] shrink-0 self-stretch" aria-hidden="true">
        <path d="M0.5 12 L2.6 10.6 L5.6 19.2 L9.6 0.4 L10 0.4" fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <span className="border-t-[1.5px] border-current pt-[0.08em] pr-[0.08em] pl-[0.05em] leading-[1.15]">{children}</span>
      <span className="sr-only">square root</span>
    </span>
  )
}

/** A number n/d, reduced and shown as a stacked fraction (or a whole number when it divides evenly). */
export function FracNum({ n, d }: { n: number; d: number }) {
  if (d === 0) return <>undefined</>
  const neg = n * d < 0
  const g = gcd(n, d)
  const top = Math.abs(n) / g
  const bottom = Math.abs(d) / g
  return (
    <>
      {neg && '−'}
      {bottom === 1 ? top : <Frac n={top} d={bottom} />}
    </>
  )
}

/* ---------- Step: Hook / Play / Reveal / Check ---------- */
const STEPS = {
  hook: { n: 1, label: 'Hook', dot: 'bg-hi' },
  play: { n: 2, label: 'Play', dot: 'bg-side-a' },
  reveal: { n: 3, label: 'Reveal', dot: 'bg-side-c' },
  check: { n: 4, label: 'Check', dot: 'bg-side-b' },
} as const

export function Step({
  kind,
  title,
  children,
}: {
  kind: keyof typeof STEPS
  title?: string
  children: ReactNode
}) {
  const s = STEPS[kind]
  return (
    <section data-reveal data-step={kind} className="scroll-mt-10 mb-6 rounded-2xl border border-line bg-panel p-4 sm:p-6">
      <div className="mb-3 flex items-center gap-2.5 text-xs font-bold tracking-widest text-muted uppercase">
        <span className={`grid size-7 place-items-center rounded-full text-page ${s.dot}`}>{s.n}</span>
        {s.label}
      </div>
      {title && <h2 className="mb-3 text-xl font-semibold">{title}</h2>}
      <div className="space-y-3 leading-relaxed text-ink/90">{children}</div>
    </section>
  )
}

/* ---------- Layout for an interactive: visual on the left, controls on the right ---------- */
export function Stage({ visual, children }: { visual: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(250px,1fr)]">
      <div className="touch-none overflow-hidden rounded-xl border border-line bg-panel-2 select-none">{visual}</div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  )
}

/* ---------- Slider ---------- */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
  color,
}: {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  display?: ReactNode
  color?: string
}) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-sm font-semibold">
        <span>{label}</span>
        <span className="tabular-nums" style={color ? { color } : undefined}>
          {display ?? value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={color ? { accentColor: color } : undefined}
      />
    </label>
  )
}

/* ---------- Buttons ---------- */
export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}) {
  const style =
    variant === 'primary'
      ? 'bg-accent text-accent-ink hover:brightness-110'
      : 'bg-accent/15 text-accent hover:bg-accent/25'
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-default disabled:opacity-40 ${style}`}
    >
      {children}
    </button>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-lg bg-page p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`cursor-pointer rounded-md px-3 py-1.5 text-sm transition ${
            o.value === value ? 'bg-panel font-semibold text-ink shadow' : 'text-muted hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ---------- Readouts and math text ---------- */
export function Readout({ children }: { children: ReactNode }) {
  return <div className="space-y-1 rounded-xl bg-page/70 px-4 py-3 tabular-nums">{children}</div>
}

export function Row({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}

export function Eq({ children, big }: { children: ReactNode; big?: boolean }) {
  return <span className={`math italic ${big ? 'block py-2 text-center text-3xl' : 'text-[1.1em]'}`}>{children}</span>
}

export const A = ({ children }: { children: ReactNode }) => <span className="font-semibold text-side-a">{children}</span>
export const B = ({ children }: { children: ReactNode }) => <span className="font-semibold text-side-b">{children}</span>
export const C = ({ children }: { children: ReactNode }) => <span className="font-semibold text-side-c">{children}</span>
export const H = ({ children }: { children: ReactNode }) => <span className="font-semibold text-hi">{children}</span>

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>
}

export function Callout({ children, tone = 'good' }: { children: ReactNode; tone?: 'good' | 'warn' }) {
  const cls = tone === 'good' ? 'border-side-c/40 bg-side-c/10' : 'border-hi/40 bg-hi/10'
  return <div className={`rounded-xl border px-4 py-3 ${cls}`}>{children}</div>
}

/** A numbered list of derivation lines, revealed one at a time. */
export function Derivation({ lines }: { lines: { math: ReactNode; note?: ReactNode }[] }) {
  const [shown, setShown] = useState(1)
  return (
    <div>
      <ol className="space-y-2">
        {lines.slice(0, shown).map((l, i) => (
          <li key={i} className="flex flex-wrap items-baseline gap-x-4 border-l-2 border-side-c/50 pl-4">
            <span className="math max-w-full overflow-x-auto pr-[0.25em] text-xl italic">{rootify(l.math)}</span>
            {l.note && <span className="text-sm text-muted">{rootify(l.note)}</span>}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex gap-2">
        {shown < lines.length ? (
          <Button variant="secondary" onClick={() => setShown(shown + 1)}>
            Next step →
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setShown(1)}>
            Start over
          </Button>
        )}
        {shown < lines.length && (
          <Button variant="secondary" onClick={() => setShown(lines.length)}>
            Show all
          </Button>
        )}
      </div>
    </div>
  )
}

/* ---------- SVG drag handle ---------- */
export function Handle({
  x,
  y,
  color = 'var(--color-accent)',
  onPointerDown,
  label,
  size = 6,
}: {
  x: number
  y: number
  color?: string
  onPointerDown: (e: PointerEvent<SVGGElement>) => void
  label?: string
  /** the dot's radius: pass a Plane's `pt` so a handle matches the points on its graph */
  size?: number
}) {
  return (
    <g transform={`translate(${x},${y})`} onPointerDown={onPointerDown} className="cursor-grab active:cursor-grabbing">
      {/* a big invisible circle to grab (fingers), a faint ring that says "drag me", then the dot itself */}
      <circle r={size * 3.2} fill="transparent" />
      <circle r={size * 1.8} fill={color} opacity={0.2} />
      <circle r={size} fill={color} stroke="var(--color-page)" strokeWidth={1.5} />
      {label && (
        <text y={-size * 2.6} textAnchor="middle" fontSize={13} fill={color} fontWeight={600}>
          {label}
        </text>
      )}
    </g>
  )
}
