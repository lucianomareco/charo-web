'use client'

import { Fragment, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { SplitText } from 'gsap/SplitText'

import { INTRO_SEEN_KEY, UNMUTE_EVENT } from '@/lib/intro'

type Props = {
  statement: string
  left: string[]
  right: string[]
  tapLabel: string
  skipLabel: string
}

// Timeline in seconds. Lists travel, the statement wipes in line by line,
// then the statement itself becomes a stencil over the hero video and we
// zoom into its italic word.
// Same values as the productionportugal.com intro we analysed.
const T = {
  listStart: 0.2,
  listDuration: 3.4,
  itemStagger: 0.024,
  headingStart: 0.75,
  wipeFill: 0.46,
  wipeReveal: 0.4,
  wipeStagger: 0.065,
  // Mobile: pause after the statement before showing the tap button.
  entryPause: 1.2,
  listsFade: 2.65,
  // Mobile: after the tap, the exit starts from this point of the timeline.
  exitFrom: 2.95,
  textureFade: 2.95,
  cutStart: 3.6,
  handoff: 0.2,
  zoomStart: 4.15,
  zoomDuration: 0.9,
  fadeStart: 4.8,
  complete: 5.2,
}

// Palette colors, read from the CSS variables set on <html> (see lib/palette.ts).
const cssColor = (name: string, fallback: string) =>
  (typeof window !== 'undefined' && getComputedStyle(document.documentElement).getPropertyValue(name).trim()) || fallback
// BASE matches the splash background; INK is the statement colour at the hand-over (it starts violet and
// is tweened to the accent before the cut), so the canvas copy is seamless.
const baseColor = () => cssColor('--c-primary', '#ff0063')
const inkColor = () => cssColor('--c-accent', '#3ffbbf')

// "Música para *el atardecer*" -> text with <em> around the starred words.
function renderStatement(text: string) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith('*') && part.endsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
  )
}

function finishIntro() {
  document.documentElement.classList.remove('intro-active')
  document.documentElement.classList.add('intro-done')
  try {
    localStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {}
}

type Word = { text: string; font: string; spacing: string; x: number; y: number; w: number; h: number; ascent: number; em: boolean }

// Every word of the DOM statement with the exact font and position it is
// rendered at, so the canvas copy lines up with it pixel for pixel.
function measureWords(heading: HTMLElement, ctx: CanvasRenderingContext2D): Word[] {
  const words: Word[] = []
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement!
    const cs = getComputedStyle(parent)
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const spacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
    const upper = cs.textTransform === 'uppercase'
    const em = !!parent.closest('em')
    const text = node.textContent || ''
    for (const match of text.matchAll(/\S+/g)) {
      range.setStart(node, match.index!)
      range.setEnd(node, match.index! + match[0].length)
      const rect = range.getClientRects()[0]
      if (!rect) continue
      const shown = upper ? match[0].toUpperCase() : match[0]
      ctx.font = font
      const ascent = ctx.measureText(shown).fontBoundingBoxAscent
      words.push({ text: shown, font, spacing, x: rect.left, y: rect.top + ascent, w: rect.width, h: rect.height, ascent, em })
    }
  }
  return words
}

// A point well inside the ink of a word: the pixel whose horizontal and
// vertical runs of ink are both longest, so it stays inside while scaling.
function inkCentre(word: Word): [number, number] {
  const fallback: [number, number] = [word.x + word.w * 0.15, word.y - word.ascent * 0.35]
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probe) return fallback
  const pad = 4
  const pw = Math.ceil(word.w) + pad * 2
  const ph = Math.ceil(word.h) + pad * 2
  probe.canvas.width = pw
  probe.canvas.height = ph
  probe.font = word.font
  probe.letterSpacing = word.spacing as CanvasRenderingContext2D['letterSpacing']
  probe.fillText(word.text, pad, pad + word.ascent)
  const data = probe.getImageData(0, 0, pw, ph).data
  const ink = (x: number, y: number) => data[(y * pw + x) * 4 + 3] > 200
  let best = { score: 0, x: 0, y: 0 }
  for (let y = 0; y < ph; y += 2) {
    let start = -1
    for (let x = 0; x <= pw; x++) {
      const on = x < pw && ink(x, y)
      if (on && start < 0) start = x
      if (!on && start >= 0) {
        const cx = Math.floor((start + x) / 2)
        let top = y
        let bottom = y
        while (top > 0 && ink(cx, top - 1)) top--
        while (bottom < ph - 1 && ink(cx, bottom + 1)) bottom++
        const score = Math.min(x - start, bottom - top + 1)
        if (score > best.score) best = { score, x: cx, y: Math.floor((top + bottom) / 2) }
        start = -1
      }
    }
  }
  return best.score ? [word.x + best.x - pad, word.y - word.ascent + best.y - pad] : fallback
}

// Redraws the statement in a canvas over the background image, punches it
// out so the hero video shows through, then scales it from its italic word.
function createStencil(canvas: HTMLCanvasElement, bgEl: HTMLElement, heading: HTMLElement) {
  const ctx = canvas.getContext('2d')!
  const s = { w: 0, h: 0, dpr: 1, ox: 0, oy: 0, scale: 1, ink: 0, cut: 0, solid: 0 }
  let words: Word[] = []

  const layout = () => {
    s.dpr = Math.min(window.devicePixelRatio || 1, 2)
    s.w = window.innerWidth
    s.h = window.innerHeight
    canvas.width = Math.ceil(s.w * s.dpr)
    canvas.height = Math.ceil(s.h * s.dpr)
    words = measureWords(heading, ctx)
    const target = words.find((w) => w.em) || words[words.length - 1]
    if (target) [s.ox, s.oy] = inkCentre(target)
    draw()
  }

  // By the cut the blobs have faded, so the background is the flat base.
  const fill = () => {
    ctx.fillStyle = baseColor()
    ctx.fillRect(0, 0, s.w, s.h)
  }

  const text = (alpha: number) => {
    ctx.globalAlpha = alpha
    for (const w of words) {
      ctx.font = w.font
      ctx.letterSpacing = w.spacing as CanvasRenderingContext2D['letterSpacing']
      ctx.fillText(w.text, w.x, w.y)
    }
  }

  const draw = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    // Until the cut the DOM shows everything; then the canvas owns the
    // background and the text so the letters can become holes.
    if (!s.solid) return
    fill()
    ctx.save()
    ctx.translate(s.ox, s.oy)
    ctx.scale(s.scale, s.scale)
    ctx.translate(-s.ox, -s.oy)
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = inkColor()
    if (s.cut < 1) text(s.ink * (1 - s.cut))
    if (s.cut > 0) {
      ctx.globalCompositeOperation = 'destination-out'
      text(s.cut)
    }
    ctx.restore()
  }

  return { state: s, layout, draw }
}

export function Splash({ statement, left, right, tapLabel, skipLabel }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLParagraphElement>(null)
  const leftRef = useRef<HTMLOListElement>(null)
  const rightRef = useRef<HTMLOListElement>(null)
  const tapRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = root.current
    const html = document.documentElement
    // After a page change without reload the inline script in the page does not run again.
    let seen = false
    try {
      seen = localStorage.getItem(INTRO_SEEN_KEY) === '1'
    } catch {}
    if (!el || html.classList.contains('intro-skip') || seen) {
      finishIntro()
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(el, { autoAlpha: 0, duration: 0.15, onComplete: finishIntro })
      return
    }

    gsap.registerPlugin(CustomEase, SplitText)
    CustomEase.create('introTravel', 'M0,0 C0.42,0 0.3,1 1,1')
    CustomEase.create('introFill', 'M0,0 C0.76,0 0.24,1 1,1')
    CustomEase.create('introReveal', 'M0,0 C0.16,1 0.3,1 1,1')
    CustomEase.create('introScale', 'M0,0 C0.55,0 0.75,0.35 1,1')

    html.classList.add('intro-active')
    // No tap step on any screen: the intro plays through and leaves on its own.
    const needsTap = false
    let tl: gsap.core.Timeline | null = null
    let exit: gsap.core.Timeline | null = null
    let split: SplitText | null = null
    let done = false
    const cleanups: (() => void)[] = []

    const finish = () => {
      if (done) return
      done = true
      gsap.set(el, { display: 'none' })
      finishIntro()
    }

    const skip = () => {
      if (done) return
      tl?.kill()
      exit?.kill()
      gsap.to(el, { autoAlpha: 0, duration: 0.35, ease: 'power2.out', onComplete: finish })
    }

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && skip()
    window.addEventListener('keydown', onKey)
    cleanups.push(() => window.removeEventListener('keydown', onKey))

    // Never block the page for long if fonts are slow.
    const displayFamily = getComputedStyle(headingRef.current!).fontFamily
    const fontsReady = Promise.race([
      Promise.all([
        document.fonts.load(`400 100px ${displayFamily}`),
        document.fonts.load(`300 100px ${displayFamily}`),
      ]),
      new Promise((r) => setTimeout(r, 1200)),
    ])

    fontsReady.then(() => {
      if (done) return
      const stencil = createStencil(canvasRef.current!, bgRef.current!, headingRef.current!)
      stencil.layout()
      const onResize = () => stencil.layout()
      window.addEventListener('resize', onResize)
      // If the font timed out, measure again once it arrives.
      document.fonts.ready.then(() => !done && stencil.layout())
      cleanups.push(() => window.removeEventListener('resize', onResize))
      const s = stencil.state
      const redraw = () => stencil.draw()

      // Statement: one wipe block per line.
      split = SplitText.create(headingRef.current!, { type: 'lines', linesClass: 'splash-line' })
      const lines = split.lines.map((line) => {
        const content = document.createElement('span')
        content.className = 'splash-line-content'
        while (line.firstChild) content.appendChild(line.firstChild)
        const mask = document.createElement('span')
        mask.className = 'splash-line-mask'
        line.append(content, mask)
        return { content, mask }
      })
      const contents = lines.map((l) => l.content)
      // Shrink the block to its longest line so it is truly centred on screen.
      const heading = headingRef.current!
      const longest = Math.max(...lines.map((l) => l.content.getBoundingClientRect().width))
      if (longest > 0) heading.style.width = `${Math.ceil(longest) + 1}px`
      const masks = lines.map((l) => l.mask)

      const lists = [leftRef.current!, rightRef.current!]
      const items = lists.map((list) => Array.from(list.children))
      const travel = (list: HTMLElement) => -(Math.max(0, list.offsetHeight - window.innerHeight) + window.innerHeight * 0.03)

      gsap.set(lists, { y: window.innerHeight + 24, autoAlpha: 1, force3D: true })
      gsap.set(items.flat(), { autoAlpha: 0 })
      gsap.set(contents, { autoAlpha: 0 })
      gsap.set(masks, { scaleX: 0, transformOrigin: 'right center' })
      gsap.set(headingRef.current, { autoAlpha: 1 })

      tl = gsap.timeline({ onComplete: needsTap ? undefined : finish })
      exit = needsTap ? gsap.timeline({ paused: true, onComplete: finish }) : tl
      const ex = exit
      // When waiting for a tap, the exit runs on its own clock.
      const at = (time: number) => (needsTap ? time - T.exitFrom : time)
      const headingEnd = T.headingStart + T.wipeFill + T.wipeReveal + (lines.length - 1) * T.wipeStagger

      lists.forEach((list, i) => {
        tl!.to(list, { y: travel(list), duration: T.listDuration, ease: 'introTravel' }, T.listStart + i * 0.05)
        tl!.to(items[i], { autoAlpha: 1, duration: 0.28, ease: 'power1.inOut', stagger: T.itemStagger }, T.listStart + 0.05 + i * 0.07)
      })

      tl.to(masks, { scaleX: 1, duration: T.wipeFill, ease: 'introFill', stagger: T.wipeStagger }, T.headingStart)
        .set(contents, { autoAlpha: 1, stagger: T.wipeStagger }, T.headingStart + T.wipeFill)
        .set(masks, { transformOrigin: 'left center' }, T.headingStart + T.wipeFill)
        .to(masks, { scaleX: 0, duration: T.wipeReveal, ease: 'introReveal', stagger: T.wipeStagger }, T.headingStart + T.wipeFill)

      if (needsTap) {
        tl.call(
          () => {
            const tap = tapRef.current!
            gsap.to(tap, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' })
            tap.focus({ preventScroll: true })
            tap.onclick = () => {
              // The tap is the user gesture browsers need for sound.
              window.dispatchEvent(new Event(UNMUTE_EVENT))
              gsap.to(tap, { autoAlpha: 0, duration: 0.25 })
              tl!.pause()
              ex.play()
            }
          },
          undefined,
          headingEnd + T.entryPause,
        )
      }

      tl.to(lists, { autoAlpha: 0, duration: 0.95, ease: 'power2.out' }, T.listsFade)
      ex.to(bgRef.current!.children, { autoAlpha: 0, duration: 0.62, ease: 'power2.inOut' }, at(T.textureFade))
      // While the background turns violet, the statement turns from violet to the accent.
      ex.to(headingRef.current, { color: inkColor(), duration: 0.62, ease: 'power2.inOut' }, at(T.textureFade))
      // A tap can come while the lists are still fading out.
      if (needsTap) ex.to(lists, { autoAlpha: 0, duration: 0.3, ease: 'power2.out' }, 0)
      ex
        // Hand the statement over to the canvas (same pixels), then the
        // letters become holes: the hero video shows through.
        .call(
          () => {
            stencil.layout()
            s.solid = 1
            s.ink = 1
            el.style.background = 'transparent'
            bgRef.current!.style.visibility = 'hidden'
            headingRef.current!.style.visibility = 'hidden'
            redraw()
          },
          undefined,
          at(T.cutStart),
        )
        .to(s, { cut: 1, duration: T.zoomStart - T.cutStart - T.handoff, ease: 'power2.inOut', onUpdate: redraw }, at(T.cutStart + T.handoff))
        .to(
          { p: 0 },
          {
            p: 1,
            duration: T.zoomDuration,
            ease: 'introScale',
            onUpdate() {
              const end = window.innerWidth < 768 ? 2000 : 3000
              s.scale = end ** this.targets()[0].p
              redraw()
            },
          },
          at(T.zoomStart),
        )
        .call(() => html.classList.add('intro-reveal'), undefined, at(T.fadeStart - 0.2))
        .to(el, { autoAlpha: 0, duration: T.complete - T.fadeStart, ease: 'power2.inOut' }, at(T.fadeStart))
    })

    return () => {
      done = true
      tl?.kill()
      exit?.kill()
      split?.revert()
      cleanups.forEach((fn) => fn())
      html.classList.remove('intro-active')
    }
  }, [])

  const renderList = (items: string[]) =>
    items.map((item, i) => (
      <li key={i}>
        <span>[{String(i + 1).padStart(2, '0')}]</span>
        {item}
      </li>
    ))

  return (
    <div
      ref={root}
      className="splash"
      onClick={(e) => {
        // A click anywhere skips.
        if (e.target === e.currentTarget) {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        }
      }}
    >
      <div ref={bgRef} className="splash-blobs" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className={`splash-blob b${n}`} />
        ))}
        <div className="splash-vignette" />
      </div>
      <canvas ref={canvasRef} className="splash-canvas" aria-hidden="true" />
      <ol ref={leftRef} className="splash-list left" aria-hidden="true">
        {renderList(left)}
      </ol>
      <ol ref={rightRef} className="splash-list right" aria-hidden="true">
        {renderList(right)}
      </ol>
      <p ref={headingRef} className="splash-statement">
        {renderStatement(statement)}
      </p>
      <button ref={tapRef} type="button" className="splash-tap" tabIndex={-1}>
        [ {tapLabel} ]
      </button>
      <button
        type="button"
        className="splash-skip"
        onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}
      >
        {skipLabel}
      </button>
    </div>
  )
}
