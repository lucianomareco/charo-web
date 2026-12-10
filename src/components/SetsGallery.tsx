'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { SetCard } from '@/lib/sets'
import { pauseMusic } from '@/lib/music'

const pad = (n: number) => String(n).padStart(2, '0')
const platformName = { youtube: 'YouTube', soundcloud: 'SoundCloud' } as const

// Sideways gallery of live sets. Each card shows only its cover until play is
// pressed; then the platform's player loads inside the card. One plays at a time.
export function SetsGallery({
  sets,
  labels,
}: {
  sets: SetCard[]
  labels: { play: string; prev: string; next: string }
}) {
  const track = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdges({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
    })
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      ro.disconnect()
    }
  }, [update])

  // Mouse drag to scroll on desktop (touch and trackpads already scroll natively).
  useEffect(() => {
    const el = track.current
    if (!el) return
    let startX = 0
    let startLeft = 0
    let dragging = false
    let moved = false
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      if ((e.target as HTMLElement).closest('iframe')) return
      dragging = true
      moved = false
      startX = e.clientX
      startLeft = el.scrollLeft
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - startX
      if (!moved && Math.abs(dx) > 6) {
        moved = true
        el.classList.add('is-dragging')
      }
      if (moved) el.scrollLeft = startLeft - dx
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      el.classList.remove('is-dragging')
    }
    // A drag that ends on a card must not count as a click on it.
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true)
    }
  }, [])

  const go = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.set-card')
    const step = card ? card.offsetWidth + 10 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const play = (id: string) => {
    pauseMusic()
    setPlaying(id)
  }

  return (
    <div className="sets">
      <div className="sets-track" ref={track}>
        {sets.map((s, i) => {
          const on = playing === s.id
          return (
            <article key={s.id} className={`set-card set-card--${s.platform}${on ? ' is-on' : ''}`}>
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
                        {s.platform === 'soundcloud' && (
                          <img className="set-cover-bg" src={s.cover} alt="" loading="lazy" draggable={false} />
                        )}
                        <img className="set-cover" src={s.cover} alt="" loading="lazy" draggable={false} />
                      </>
                    )}
                    <span className="yt-play" aria-hidden />
                  </button>
                )}
              </div>
              <div className="set-body">
                <p className="set-top">
                  <span>{platformName[s.platform]}</span>
                  <span>[ {pad(i + 1)} ]</span>
                </p>
                <h3 className="set-title">{s.title}</h3>
                {s.place && <p className="set-place">{s.place}</p>}
              </div>
            </article>
          )
        })}
      </div>
      {sets.length > 1 && (
        <div className="sets-nav">
          <span className="sets-count">({pad(sets.length)})</span>
          <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label={labels.prev}>
            ←
          </button>
          <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label={labels.next}>
            →
          </button>
        </div>
      )}
    </div>
  )
}
