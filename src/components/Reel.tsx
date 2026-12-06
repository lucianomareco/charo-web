'use client'

import { useEffect, useRef } from 'react'

// Horizontal strip of cards that drifts on its own and can be swiped or
// dragged. The cards are rendered twice so the drift can loop seamlessly.
export function Reel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let pos = el.scrollLeft
    let paused = false
    let resume = 0
    let raf = 0
    let last = performance.now()

    const half = () => el.scrollWidth / 2
    const wrap = () => {
      const h = half()
      if (el.scrollLeft >= h) el.scrollLeft -= h
      else if (el.scrollLeft <= 0) el.scrollLeft += h
      pos = el.scrollLeft
    }
    const hold = () => {
      paused = true
      clearTimeout(resume)
      resume = window.setTimeout(() => {
        paused = false
        pos = el.scrollLeft
      }, 1800)
    }

    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (!paused && !still) {
        pos += dt * 0.04
        el.scrollLeft = pos
        if (el.scrollLeft >= half()) wrap()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    // Mouse drag (touch scrolls natively).
    let dragX: number | null = null
    let startLeft = 0
    let moved = false
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      dragX = e.clientX
      startLeft = el.scrollLeft
      moved = false
      hold()
    }
    const move = (e: PointerEvent) => {
      if (dragX === null) return
      const dx = e.clientX - dragX
      if (Math.abs(dx) > 4) moved = true
      el.scrollLeft = startLeft - dx
      wrap()
      hold()
    }
    const up = () => {
      dragX = null
    }
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    // Sideways wheel/trackpad moves the strip; keep it from Lenis.
    const user = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.stopPropagation()
        hold()
      }
    }
    const enter = () => {
      paused = true
      clearTimeout(resume)
    }

    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('click', click, true)
    el.addEventListener('touchstart', hold, { passive: true })
    el.addEventListener('wheel', user, { passive: true })
    el.addEventListener('scroll', () => paused && wrap(), { passive: true })
    el.addEventListener('mouseenter', enter)
    el.addEventListener('mouseleave', hold)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resume)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true)
      el.removeEventListener('touchstart', hold)
      el.removeEventListener('wheel', user)
      el.removeEventListener('mouseenter', enter)
      el.removeEventListener('mouseleave', hold)
    }
  }, [])

  return (
    <div ref={ref} className="reel">
      <div className="reel-track">{children}</div>
    </div>
  )
}
