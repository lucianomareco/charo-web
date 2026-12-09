'use client'

// The bio hero loop. Phones get the vertical cut; wide screens get a horizontal
// crop made from the original file, so it is not a vertical video stretched to
// the full width. The choice is made in the browser so only one file loads.
import { useEffect, useRef } from 'react'

const WIDE = '(min-aspect-ratio: 4 / 5)'
const FILES = {
  tall: { src: '/media/bio-loop.mp4', poster: '/media/bio-loop.jpg' },
  wide: { src: '/media/bio-loop-wide.mp4', poster: '/media/bio-loop-wide.jpg' },
}

export function BioHeroVideo({ className }: { className: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const mq = window.matchMedia(WIDE)
    const pick = () => {
      const f = mq.matches ? FILES.wide : FILES.tall
      if (v.getAttribute('src') === f.src) return
      v.poster = f.poster
      v.src = f.src
      v.play().catch(() => {})
    }
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [])

  return <video ref={ref} className={className} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
}
