'use client'

import { useEffect, useRef } from 'react'

// Full-width photos that stack: each one scrolls up over the one before.
// A photo taller than the screen sticks by its bottom edge, so it is seen
// whole before the next one covers it.
export function PhotoStack({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const items = Array.from(root.children) as HTMLElement[]
    const fit = () => {
      const vh = window.innerHeight
      items.forEach((el) => {
        el.style.top = `${Math.min(0, vh - el.offsetHeight)}px`
      })
    }
    fit()
    const ro = new ResizeObserver(fit)
    items.forEach((el) => ro.observe(el))
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])
  return (
    <div ref={ref} className="photo-stack">
      {children}
    </div>
  )
}
