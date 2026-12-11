'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// The Zodiac photo gallery, after productionportugal.com/locations: the picked
// photo fills the section (darkened), and a strip of thumbnails runs across the
// middle with a large frame in the centre that magnifies whatever passes
// through it. Side thumbnails move one small slot per photo while the centre
// moves one large slot, so the strip reads as one band under a lens.
// Moving: horizontal wheel/trackpad, drag, arrows, keys, or a click on a
// thumbnail. The strip eases towards the wheel target and then settles on the
// nearest photo with a critically damped spring; each settled photo opens on the
// background from the centre outwards, starting zoomed in.

export type GalleryItem = {
  id: string
  src?: string | null
  srcSet?: string | null
  video?: string | null
  alt?: string | null
}

type Props = { items: GalleryItem[]; label: string; prevLabel: string; nextLabel: string }

const SPRING = 10 // rad/s, critically damped
const WHEEL_TAU = 65 // ms, smoothing towards the wheel target
const WHEEL_IDLE = 160 // ms without wheel before settling
const REVEAL_MS = 850
const SIDE_SLOTS = 7 // thumbnails rendered on each side (enough for wide screens)

const mod = (n: number, m: number) => ((n % m) + m) % m
// cubic-bezier(0.76, 0, 0.24, 1) as a function of time, by bisection.
function revealEase(t: number) {
  const bez = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3
  let lo = 0
  let hi = 1
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (bez(0.76, 0.24, mid) < t) lo = mid
    else hi = mid
  }
  return bez(0, 1, (lo + hi) / 2)
}

function Media({ item, sizes, eager }: { item: GalleryItem; sizes: string; eager?: boolean }) {
  if (item.video) return <video src={item.video} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
  return (
    <img
      src={item.src || undefined}
      srcSet={item.srcSet || undefined}
      sizes={sizes}
      alt={item.alt || ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
    />
  )
}

export function ZodiacGallery({ items, label, prevLabel, nextLabel }: Props) {
  const n = items.length
  const root = useRef<HTMLElement>(null)
  const leftTrack = useRef<HTMLDivElement>(null)
  const centerTrack = useRef<HTMLDivElement>(null)
  const rightTrack = useRef<HTMLDivElement>(null)
  const bgLayers = useRef<(HTMLDivElement | null)[]>([])
  // Integer position of the strip: re-renders the slots when it changes; the
  // fraction in between only moves the tracks (no React work per frame).
  const [step, setStep] = useState(0)
  // What each background layer shows, and which one is on top.
  const [bg, setBg] = useState<[number, number]>([0, 0])
  const [front, setFront] = useState(0)
  const api = useRef<{ go: (to: number) => void; by: (d: number) => void }>({ go: () => {}, by: () => {} })
  // The step the slots on screen were rendered for, and hooks into the loop so
  // a new render and its transforms land in the same frame (no flash of the
  // previous photo when the strip crosses a step).
  const rendered = useRef(0)
  const redraw = useRef<() => void>(() => {})
  const revealNow = useRef<(layer: number) => void>(() => {})
  const pendingReveal = useRef<number | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el || n < 2) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let progress = 0
    let target = 0
    let mode: 'idle' | 'wheel' | 'spring' | 'drag' = 'idle'
    let lastWheel = 0
    let spring = { from: 0, to: 0, v0: 0, start: 0 }
    let raf = 0
    let last = performance.now()
    let wantStep = 0
    let settled = 0 // index on the background
    let frontLayer = 0
    let reveal: { start: number; layer: number } | null = null

    const slot = () => {
      const t = leftTrack.current?.firstElementChild as HTMLElement | null
      return t ? t.getBoundingClientRect().width + 8 : 120
    }
    const centerSlot = () => (centerTrack.current?.parentElement?.getBoundingClientRect().width || 400) + 8

    const draw = () => {
      const s = Math.floor(progress + 1e-6)
      if (s !== wantStep) {
        wantStep = s
        setStep(s)
      }
      // Offsets are taken from the step the slots on screen were rendered
      // for; until React renders the new one the tracks just keep sliding
      // (the render keeps a spare slot on each side for that).
      const f = progress - rendered.current
      const sw = slot()
      if (leftTrack.current) leftTrack.current.style.transform = `translate3d(${-f * sw}px,0,0)`
      if (rightTrack.current) rightTrack.current.style.transform = `translate3d(${-f * sw}px,0,0)`
      if (centerTrack.current) centerTrack.current.style.transform = `translate3d(${-f * centerSlot()}px,0,0)`
    }

    // Open the settled photo on the background: the new layer grows from the
    // centre (scale p) while its picture is held at 2 → 1 times its size.
    const settle = (i: number) => {
      const idx = mod(i, n)
      if (idx === settled) return
      settled = idx
      const next = 1 - frontLayer
      frontLayer = next
      setBg((b) => {
        const c: [number, number] = [b[0], b[1]]
        c[next] = idx
        return c
      })
      setFront(next)
      pendingReveal.current = next
    }
    // Called once React has put the photo in the layer and raised it.
    revealNow.current = (l) => {
      const layer = bgLayers.current[l]
      if (!layer) return
      const inner = layer.firstElementChild as HTMLElement
      layer.style.transform = reduced ? 'scale(1)' : 'scale(0.02)'
      if (inner) inner.style.transform = reduced ? 'scale(1)' : 'scale(100)'
      reveal = reduced ? null : { start: performance.now(), layer: l }
    }
    redraw.current = draw

    const stepReveal = (now: number) => {
      if (!reveal) return
      const t = Math.min(1, (now - reveal.start) / REVEAL_MS)
      const e = revealEase(t)
      const p = Math.max(0.02, e)
      const zoom = 2 - e
      const layer = bgLayers.current[reveal.layer]
      if (layer) {
        layer.style.transform = `scale(${p})`
        const inner = layer.firstElementChild as HTMLElement
        if (inner) inner.style.transform = `scale(${zoom / p})`
      }
      if (t >= 1) reveal = null
    }

    const snap = (v0 = 0) => {
      target = Math.round(target)
      if (reduced) {
        progress = target
        mode = 'idle'
        draw()
        settle(target)
        return
      }
      spring = { from: progress - target, to: target, v0, start: performance.now() }
      mode = 'spring'
      settle(target)
    }

    const frame = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (mode === 'wheel') {
        progress += (target - progress) * (1 - Math.exp(-dt / WHEEL_TAU))
        if (now - lastWheel >= WHEEL_IDLE && Math.abs(target - progress) < 0.004) snap()
      } else if (mode === 'spring') {
        const t = (now - spring.start) / 1000
        const c = spring.v0 + SPRING * spring.from
        const decay = Math.exp(-SPRING * t)
        const rem = (spring.from + c * t) * decay
        const speed = (spring.v0 - SPRING * c * t) * decay
        progress = spring.to + rem
        if ((Math.abs(rem) < 0.002 && Math.abs(speed) < 0.02) || t > 1.5) {
          progress = spring.to
          mode = 'idle'
          draw()
        }
      }
      if (mode !== 'idle') draw()
      stepReveal(now)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    api.current = {
      go: (to) => {
        target = to
        snap()
      },
      by: (d) => {
        target = Math.round(mode === 'wheel' ? target : progress) + d
        snap()
      },
    }

    // Horizontal wheel or trackpad swipe; vertical scrolling stays with the page.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      const d = e.deltaX * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerWidth : 1)
      if (mode !== 'wheel') target = progress
      mode = 'wheel'
      lastWheel = performance.now()
      target += Math.max(-0.6, Math.min(0.6, d * 0.0025))
    }

    // Drag (touch and pen; mouse too), locked to the horizontal axis.
    let g: { id: number; x: number; y: number; start: number; axis: 'x' | 'y' | null; samples: { x: number; t: number }[] } | null = null
    let blockClick = 0
    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button')) return
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, start: progress, axis: null, samples: [{ x: e.clientX, t: e.timeStamp }] }
    }
    const onMove = (e: PointerEvent) => {
      if (!g || g.id !== e.pointerId) return
      const dx = e.clientX - g.x
      const dy = e.clientY - g.y
      if (!g.axis) {
        if (Math.hypot(dx, dy) < 6) return
        g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (g.axis === 'x') el.classList.add('is-dragging')
      }
      if (g.axis !== 'x') return
      g.samples.push({ x: e.clientX, t: e.timeStamp })
      while (g.samples.length > 2 && e.timeStamp - g.samples[0].t > 100) g.samples.shift()
      mode = 'drag'
      progress = target = g.start - dx / slot()
      draw()
    }
    const onUp = (e: PointerEvent) => {
      if (!g || g.id !== e.pointerId) return
      const was = g
      g = null
      el.classList.remove('is-dragging')
      if (was.axis !== 'x') return
      blockClick = performance.now() + 250
      const a = was.samples[0]
      const b = was.samples[was.samples.length - 1]
      const v = b.t - a.t > 16 ? (b.x - a.x) / (b.t - a.t) : 0 // px/ms
      const dx = e.clientX - was.x
      // A flick moves at least one photo in its direction.
      if (Math.abs(dx) > 12 && Math.abs(v) > 0.35) target = Math.round(progress - Math.sign(v) * 0.5)
      snap((-v * 1000) / slot())
    }
    const onClick = (e: MouseEvent) => {
      if (performance.now() < blockClick) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      const s = (e.target as Element).closest<HTMLElement>('[data-at]')
      if (s) api.current.go(Number(s.dataset.at))
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      const r = el.getBoundingClientRect()
      if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return
      e.preventDefault()
      api.current.by(e.key === 'ArrowRight' ? 1 : -1)
    }
    const onResize = () => draw()

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    el.addEventListener('click', onClick, true)
    addEventListener('keydown', onKey)
    addEventListener('resize', onResize)

    // Entrance: the strip slides in from the right and the first photo opens.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        el.classList.add('is-in')
        if (!reduced) {
          reveal = { start: performance.now(), layer: 0 }
          const layer = bgLayers.current[0]
          if (layer) layer.style.transform = 'scale(0.02)'
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
      el.removeEventListener('click', onClick, true)
      removeEventListener('keydown', onKey)
      removeEventListener('resize', onResize)
    }
  }, [n])

  // New slots and their offsets in the same frame.
  useLayoutEffect(() => {
    rendered.current = step
    redraw.current()
  }, [step])
  // New background photo in place and on top: start opening it.
  useLayoutEffect(() => {
    const l = pendingReveal.current
    if (l === null) return
    pendingReveal.current = null
    revealNow.current(l)
  }, [bg, front])

  if (!n) return null
  const at = (i: number) => items[mod(i, n)]
  // Each track holds a spare slot past both ends (see draw).
  const left = Array.from({ length: SIDE_SLOTS + 3 }, (_, k) => step - SIDE_SLOTS - 1 + k) // ends with the next one, past the edge
  const right = Array.from({ length: SIDE_SLOTS + 2 }, (_, k) => step + k) // starts with the current one, past the edge
  const current = mod(step, n)

  return (
    <section ref={root} className="zgal" aria-roledescription="carousel" aria-label={label}>
      <div className="zgal-bg" aria-hidden="true">
        {[0, 1].map((l) => (
          <div
            key={l}
            ref={(node) => {
              bgLayers.current[l] = node
            }}
            className="zgal-bg-layer"
            style={{ zIndex: front === l ? 2 : 1 }}
          >
            <div className="zgal-bg-scene">
              <Media item={at(bg[l])} sizes="100vw" eager />
            </div>
          </div>
        ))}
      </div>

      <div className="zgal-strip">
        <div className="zgal-side zgal-left">
          <div ref={leftTrack} className="zgal-track">
            {left.map((i) => (
              <button key={i} type="button" className="zgal-thumb" data-at={i} tabIndex={-1} aria-label={`${mod(i, n) + 1}`}>
                <Media item={at(i)} sizes="12vw" />
              </button>
            ))}
          </div>
        </div>
        <div className="zgal-center">
          <div ref={centerTrack} className="zgal-track">
            {[step - 1, step, step + 1, step + 2].map((i) => (
              <div key={i} className="zgal-main">
                <Media item={at(i)} sizes="(max-width: 700px) 70vw, 45svh" eager />
              </div>
            ))}
          </div>
        </div>
        <div className="zgal-side zgal-right">
          <div ref={rightTrack} className="zgal-track">
            {right.map((i) => (
              <button key={i} type="button" className="zgal-thumb" data-at={i} tabIndex={-1} aria-label={`${mod(i, n) + 1}`}>
                <Media item={at(i)} sizes="12vw" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="zgal-bar">
        <span className="zgal-count" aria-live="polite">
          {String(current + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
        <div className="zgal-nav">
          <button type="button" onClick={() => api.current.by(-1)} aria-label={prevLabel}>
            ←
          </button>
          <button type="button" onClick={() => api.current.by(1)} aria-label={nextLabel}>
            →
          </button>
        </div>
      </div>
    </section>
  )
}
