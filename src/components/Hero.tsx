'use client'

import { useRef, useState } from 'react'
import type { UI } from '@/lib/i18n'

type Props = {
  t: UI
  videoUrl?: string | null
  posterUrl?: string | null
  tagline?: string | null
  location?: string | null
}

export function Hero({ t, videoUrl, posterUrl, tagline, location }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [sound, setSound] = useState(false)

  const toggleSound = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = sound
    if (!sound) v.play().catch(() => {})
    setSound(!sound)
  }

  return (
    <section className="hero" id="top">
      <div className="hero-media">
        {videoUrl ? (
          <video ref={videoRef} src={videoUrl} poster={posterUrl || undefined} autoPlay muted loop playsInline preload="metadata" />
        ) : posterUrl ? (
          <img src={posterUrl} alt="" />
        ) : null}
      </div>
      <div className="hero-shade" />
      <div className="hero-content">
        {location && <p className="eyebrow">{location}</p>}
        <h1 className="hero-title" aria-label="CHARO">
          {'CHARO'.split('').map((c, i) => (
            <span key={i} style={{ animationDelay: `${0.15 + i * 0.08}s` }}>
              {c}
            </span>
          ))}
        </h1>
        {tagline && <p className="hero-tagline">{tagline}</p>}
      </div>

      {videoUrl && (
        <button className={`vinyl${sound ? ' is-playing' : ''}`} onClick={toggleSound} aria-pressed={sound}>
          <span className="vinyl-disc" aria-hidden />
          <span className="vinyl-label">{sound ? t.soundOff : t.soundOn}</span>
        </button>
      )}
      <a href="#bio" className="scroll-cue">
        {t.scroll}
      </a>
    </section>
  )
}
