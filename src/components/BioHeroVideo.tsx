'use client'

// The cover of a detail page (bio, zodiac): a photo or a looping video, with an
// optional vertical version for phones. Wide screens and phones each load only
// their own file. With nothing set in the admin, the bio keeps its original
// loop (a vertical cut for phones and a horizontal crop of the same file for
// wide screens, so it is not a vertical video stretched to the full width).
import { useEffect, useState } from 'react'

export type CoverFile = { src: string; poster?: string | null; video: boolean; srcSet?: string | null }

const TALL = '(max-aspect-ratio: 4 / 5)'
const BIO_LOOP: { wide: CoverFile; tall: CoverFile } = {
  wide: { src: '/media/bio-loop-wide.mp4', poster: '/media/bio-loop-wide.jpg', video: true },
  tall: { src: '/media/bio-loop.mp4', poster: '/media/bio-loop.jpg', video: true },
}

export function PageCover({ wide, tall, className }: { wide: CoverFile; tall?: CoverFile | null; className: string }) {
  // Two photos: the browser picks with <picture>, before any script runs.
  if (!wide.video && (!tall || !tall.video))
    return (
      <picture>
        {tall && <source media={TALL} srcSet={tall.srcSet || tall.src} sizes="100vw" />}
        <img className={className} src={wide.src} srcSet={wide.srcSet || undefined} sizes="100vw" alt="" decoding="async" />
      </picture>
    )
  return <PickedCover wide={wide} tall={tall} className={className} />
}

// A video on either side: pick in the browser, so only one file loads.
function PickedCover({ wide, tall, className }: { wide: CoverFile; tall?: CoverFile | null; className: string }) {
  const [f, setF] = useState<CoverFile | null>(null)
  useEffect(() => {
    const mq = window.matchMedia(TALL)
    const pick = () => setF(mq.matches && tall ? tall : wide)
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [wide, tall])
  if (!f) return null
  if (f.video)
    return (
      <video
        key={f.src}
        className={className}
        src={f.src}
        poster={f.poster || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
    )
  return <img key={f.src} className={className} src={f.src} srcSet={f.srcSet || undefined} sizes="100vw" alt="" decoding="async" />
}

export function BioHeroVideo({ className, wide, tall }: { className: string; wide?: CoverFile | null; tall?: CoverFile | null }) {
  return wide ? <PageCover className={className} wide={wide} tall={tall} /> : <PageCover className={className} {...BIO_LOOP} />
}
