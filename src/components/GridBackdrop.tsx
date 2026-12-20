import { useEffect, useRef } from 'react'

/**
 * The everyday backdrop for every non-holiday theme: a faint sheet of graph paper drifting slowly on a diagonal.
 * Same rules as the holiday backdrops: behind the opaque cards, low contrast, and still under reduced motion.
 *
 * Above the element marked data-fade-anchor (the Home page's first subject heading) the grid fades out, so the title
 * and its description sit on a clean background. Pages without one fade over the top strip, where the page title sits.
 */

const NO_ANCHOR = 240 // fully visible below this many px from the top on pages without an anchor

export function GridBackdrop() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const place = () => {
      const anchor = document.querySelector('[data-fade-anchor]')
      const y = anchor ? anchor.getBoundingClientRect().top : NO_ANCHOR
      ref.current?.style.setProperty('--fade-end', `${Math.round(y)}px`)
    }
    place()
    // the anchor moves with scrolling and resizing, and appears or disappears when the page changes
    const watch = new MutationObserver(place)
    watch.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      watch.disconnect()
      window.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
    }
  }, [])
  return (
    <div ref={ref} className="grid-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="grid-paper absolute inset-0" />
    </div>
  )
}
