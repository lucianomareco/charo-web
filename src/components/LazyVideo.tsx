'use client'

import { useEffect, useRef, useState } from 'react'

// Background video that only starts downloading when it comes near the
// viewport, so it doesn't compete with the hero video on load.
export function LazyVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { rootMargin: '50% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <video
      ref={ref}
      className={className}
      src={on ? src : undefined}
      poster={poster}
      autoPlay={on}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    />
  )
}
