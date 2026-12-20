import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { clamp, ease, type Pt } from './math'

/** Convert a pointer event's screen position into the SVG's own coordinates. */
export function toSvgPoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }): Pt {
  const p = svg.createSVGPoint()
  p.x = e.clientX
  p.y = e.clientY
  const m = svg.getScreenCTM()
  if (!m) return { x: 0, y: 0 }
  const r = p.matrixTransform(m.inverse())
  return { x: r.x, y: r.y }
}

/**
 * Drag support for SVG elements. Returns an onPointerDown handler; onMove receives
 * the pointer position in SVG coordinates. Works for mouse and touch.
 */
export function useSvgDrag(svgRef: RefObject<SVGSVGElement | null>, onMove: (p: Pt) => void) {
  const cb = useRef(onMove)
  useEffect(() => {
    cb.current = onMove
  })

  return (e: ReactPointerEvent<Element>) => {
    const svg = svgRef.current
    if (!svg) return
    e.preventDefault()
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => cb.current(toSvgPoint(svg, ev))
    const up = () => {
      target.removeEventListener('pointermove', move as EventListener)
      target.removeEventListener('pointerup', up)
      target.removeEventListener('pointercancel', up)
    }
    target.addEventListener('pointermove', move as EventListener)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', up)
  }
}

/** Smoothly animates toward `target` whenever it changes. */
export function useTween(target: number, ms = 800): number {
  const [value, setValue] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    const from = current.current
    if (from === target) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = clamp((now - start) / ms, 0, 1)
      const v = from + (target - from) * ease(t)
      current.current = v
      setValue(v)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])

  return value
}
