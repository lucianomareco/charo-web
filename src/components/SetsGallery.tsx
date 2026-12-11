'use client'

import { useState } from 'react'
import type { SetCard } from '@/lib/sets'
import { pauseMusic } from '@/lib/music'

const pad = (n: number) => String(n).padStart(2, '0')
const platformName = { youtube: 'YouTube', soundcloud: 'SoundCloud' } as const

// Live sets, one under the other. Each row shows its cover and title until play
// is pressed; then the row opens to the full width and the platform's player
// loads in it. One plays at a time.
export function SetsGallery({ sets, labels }: { sets: SetCard[]; labels: { play: string } }) {
  const [playing, setPlaying] = useState<string | null>(null)

  const play = (id: string) => {
    pauseMusic()
    setPlaying(id)
  }

  return (
    <ol className="sets">
      {sets.map((s, i) => {
        const on = playing === s.id
        return (
          <li key={s.id} className={`set-card set-card--${s.platform}${on ? ' is-on' : ''}`}>
            <div className="set-media">
              {on ? (
                <iframe
                  src={s.embed}
                  title={s.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button type="button" className="set-play" onClick={() => play(s.id)} aria-label={`${labels.play}: ${s.title}`}>
                  {s.cover && (
                    <>
                      {s.platform === 'soundcloud' && <img className="set-cover-bg" src={s.cover} alt="" loading="lazy" />}
                      <img className="set-cover" src={s.cover} alt="" loading="lazy" />
                    </>
                  )}
                  <span className="yt-play" aria-hidden />
                </button>
              )}
            </div>
            <div className="set-body">
              <p className="set-top">
                <span>{pad(i + 1)}</span>
                <span>{platformName[s.platform]}</span>
              </p>
              <h3 className="set-title">{s.title}</h3>
              {s.place && <p className="set-place">{s.place}</p>}
              {!on && (
                <button type="button" className="set-cta" onClick={() => play(s.id)} tabIndex={-1} aria-hidden>
                  [ {labels.play} ]
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
