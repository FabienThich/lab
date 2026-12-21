import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { paintFavicon } from '../lib/favicon'
import { THEMES } from '../lib/themes'
import { CocoaBackdrop } from './CocoaBackdrop'
import { GridBackdrop } from './GridBackdrop'
import { WinterBackdrop } from './WinterBackdrop'

/**
 * Colour theme switcher: a dropdown to jump to a theme, and a button that steps to the next one.
 * The choice is kept on this device only (localStorage key `lab.theme`); a first visit starts on Paper. index.html
 * applies the saved theme before React loads, so the page never flashes the wrong colours.
 */
/** holiday themes keep their own decorations; every other theme gets the drifting graph paper */
const HOLIDAY = new Set(['winter', 'cocoa'])

export function ThemePicker() {
  const [i, setI] = useState(() => {
    try {
      const k = THEMES.findIndex((t) => t.id === localStorage.getItem('lab.theme'))
      return k >= 0 ? k : 0
    } catch {
      return 0 // storage blocked (private mode): start on Paper
    }
  })

  useEffect(() => {
    const id = THEMES[i].id
    if (id === 'slate') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = id
    paintFavicon(id) // the tab icon follows the theme too
    try {
      localStorage.setItem('lab.theme', id)
    } catch {
      // storage blocked: the theme still works for this visit
    }
  }, [i])

  return (
    <div className="flex items-center gap-1">
      {/* portal: the header's blur would otherwise trap a fixed layer inside the header */}
      {THEMES[i].id === 'winter' && createPortal(<WinterBackdrop />, document.body)}
      {THEMES[i].id === 'cocoa' && createPortal(<CocoaBackdrop />, document.body)}
      {!HOLIDAY.has(THEMES[i].id) && createPortal(<GridBackdrop />, document.body)}
      <label className="sr-only" htmlFor="theme-select">Colour theme</label>
      {/* the browser's own arrow hugs the border, so draw a chevron with the same gap on both sides */}
      <span className="relative inline-flex items-center">
        <select
          id="theme-select"
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          className="max-w-28 cursor-pointer appearance-none rounded-full border border-line bg-panel py-1 pr-7 pl-3 text-xs font-semibold text-ink sm:max-w-none"
        >
          {THEMES.map((t, k) => (
            <option key={t.id} value={k}>{t.name}</option>
          ))}
        </select>
        <svg viewBox="0 0 10 6" className="pointer-events-none absolute right-3 h-1.5 w-2.5 text-muted" aria-hidden="true">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <button
        onClick={() => setI((i + 1) % THEMES.length)}
        title="Next theme"
        aria-label="Next theme"
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition hover:rotate-45 hover:text-accent"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 2.5 A7.5 7.5 0 0 1 10 17.5 Z" fill="currentColor" />
        </svg>
      </button>
    </div>
  )
}
