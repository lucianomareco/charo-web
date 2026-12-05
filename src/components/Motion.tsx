'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

// Page-wide motion, after productionportugal.com and guidosartoris.com:
// - smooth scroll (Lenis) on fine pointers,
// - sections that stack: each one slides over the previous, which stays put
//   and dims,
// - section titles wiped in line by line with the intro's cyan block, lists
//   sliding in from the right,
// - a pink curtain (5 bands) when jumping to a section or switching language,
// - a custom cursor on desktop.

const CURTAIN_KEY = 'charo-curtain'
const CURTAIN_MS = 840 // 0.6s per band + 4 × 0.06s stagger
const WIPE = '#3ffbbf'

declare global {
  interface Window {
    lenis?: Lenis
  }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Where a section sits in the normal flow, ignoring any sticky offset.
function flowTop(el: HTMLElement) {
  const parent = el.parentElement!
  let y = parent.getBoundingClientRect().top + window.scrollY
  for (const sib of Array.from(parent.children) as HTMLElement[]) {
    if (sib === el) break
    y += sib.offsetHeight
  }
  return y
}

function jumpTo(y: number) {
  if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
}

function setupLenis(cleanups: (() => void)[]) {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!fine || reducedMotion()) return
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
  window.lenis = lenis
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  // Hold the page still while the intro plays.
  const html = document.documentElement
  const sync = () => (html.classList.contains('intro-active') ? lenis.stop() : lenis.start())
  sync()
  const mo = new MutationObserver(sync)
  mo.observe(html, { attributes: true, attributeFilter: ['class'] })
  cleanups.push(() => {
    mo.disconnect()
    gsap.ticker.remove(raf)
    lenis.destroy()
    delete window.lenis
  })
}

function setupStack(cleanups: (() => void)[]) {
  const hero = document.querySelector<HTMLElement>('.hero')
  const main = document.querySelector<HTMLElement>('main')
  if (!hero || !main) return
  const panels = [hero, ...(Array.from(main.children) as HTMLElement[])]
  document.documentElement.classList.add('has-stack')

  const dims = panels.map((panel, i) => {
    panel.classList.add('stack-panel')
    panel.style.zIndex = String(i + 1)
    const dim = document.createElement('div')
    dim.className = 'stack-dim'
    dim.setAttribute('aria-hidden', 'true')
    panel.appendChild(dim)
    return dim
  })

  // Sticky to its bottom edge: a tall section scrolls normally until its end
  // reaches the bottom of the screen, then holds while the next one covers it.
  const layout = () => {
    for (const panel of panels) panel.style.top = `${Math.min(0, window.innerHeight - panel.offsetHeight)}px`
    ScrollTrigger.refresh()
  }
  const ro = new ResizeObserver(layout)
  panels.forEach((p) => ro.observe(p))
  layout()

  const triggers = panels.slice(1).map((next, i) =>
    ScrollTrigger.create({
      trigger: next,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      onUpdate: (st) => {
        dims[i].style.opacity = String(st.progress * 0.65)
      },
    }),
  )

  cleanups.push(() => {
    ro.disconnect()
    triggers.forEach((t) => t.kill())
    dims.forEach((d) => d.remove())
    panels.forEach((p) => {
      p.classList.remove('stack-panel')
      p.style.top = ''
      p.style.zIndex = ''
    })
    document.documentElement.classList.remove('has-stack')
  })
}

function setupReveals(cleanups: (() => void)[]) {
  if (reducedMotion()) return
  const titles = Array.from(document.querySelectorAll<HTMLElement>('main .section-title'))
  const splits: SplitText[] = []

  titles.forEach((title) => {
    const split = SplitText.create(title, { type: 'lines', linesClass: 'wipe-line' })
    splits.push(split)
    const pairs = split.lines.map((line) => {
      const content = document.createElement('span')
      content.className = 'wipe-content'
      content.append(...Array.from(line.childNodes))
      const mask = document.createElement('span')
      mask.className = 'wipe-mask'
      mask.style.background = WIPE
      line.append(content, mask)
      return { content, mask }
    })
    gsap.set(pairs.map((p) => p.content), { autoAlpha: 0 })
    const tl = gsap.timeline({ paused: true })
    pairs.forEach(({ content, mask }, i) => {
      const at = i * 0.07
      tl.fromTo(mask, { scaleX: 0, transformOrigin: 'right center' }, { scaleX: 1, duration: 0.42, ease: 'power3.inOut' }, at)
        .set(content, { autoAlpha: 1 }, at + 0.42)
        .set(mask, { transformOrigin: 'left center' }, at + 0.42)
        .to(mask, { scaleX: 0, duration: 0.38, ease: 'power3.out' }, at + 0.42)
    })
    ScrollTrigger.create({ trigger: title, start: 'top 88%', once: true, onEnter: () => tl.play() })
  })

  // Lists travel in from the right, one item after another.
  const lists = document.querySelectorAll<HTMLElement>('main .venue-list, main .brand-list, main .platforms, main .stats, .contact .socials')
  lists.forEach((list) => {
    const items = Array.from(list.children) as HTMLElement[]
    gsap.set(items, { x: 48, autoAlpha: 0 })
    ScrollTrigger.create({
      trigger: list,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(items, { x: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05 }),
    })
  })

  cleanups.push(() => splits.forEach((s) => s.revert()))
}

function setupCursor(cursor: HTMLDivElement | null, cleanups: (() => void)[]) {
  if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  const html = document.documentElement
  html.classList.add('has-cursor')
  const x = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' })
  const y = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' })
  const onMove = (e: PointerEvent) => {
    cursor.classList.add('is-visible')
    x(e.clientX)
    y(e.clientY)
    const hot = (e.target as Element | null)?.closest?.('a, button, [role="button"]')
    cursor.classList.toggle('is-hot', !!hot)
  }
  const onLeave = () => cursor.classList.remove('is-visible')
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  cleanups.push(() => {
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    html.classList.remove('has-cursor')
  })
}

function setupCurtain(curtain: HTMLDivElement | null, cleanups: (() => void)[]) {
  if (!curtain) return
  const html = document.documentElement
  let busy = false

  const enter = () => {
    curtain.classList.remove('is-leaving', 'is-covered')
    html.classList.remove('curtain-enter')
    curtain.classList.add('is-entering')
    setTimeout(() => curtain.classList.remove('is-entering'), CURTAIN_MS)
  }

  // Arriving from a language switch: the curtain is already covering (see the
  // inline script in the page), so just reveal.
  try {
    if (sessionStorage.getItem(CURTAIN_KEY) === '1') {
      sessionStorage.removeItem(CURTAIN_KEY)
      curtain.classList.add('is-covered')
      requestAnimationFrame(enter)
    }
  } catch {}

  const cover = (then: () => void) => {
    busy = true
    curtain.classList.remove('is-entering')
    void curtain.offsetWidth
    curtain.classList.add('is-leaving')
    setTimeout(then, CURTAIN_MS)
  }

  const onClick = (e: MouseEvent) => {
    if (busy || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const link = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null
    if (!link || link.target === '_blank' || link.closest('.splash')) return
    const href = link.getAttribute('href') || ''

    if (href.startsWith('#') && href.length > 1) {
      const target = document.getElementById(href.slice(1))
      if (!target) return
      e.preventDefault()
      if (reducedMotion()) return jumpTo(flowTop(target))
      cover(() => {
        jumpTo(flowTop(target))
        history.replaceState(null, '', href)
        curtain.classList.remove('is-leaving')
        curtain.classList.add('is-covered')
        requestAnimationFrame(() => {
          enter()
          busy = false
        })
      })
      return
    }

    // Language switch (and any other same-site page link).
    const url = new URL(link.href, location.href)
    if (url.origin === location.origin && url.pathname !== location.pathname && !url.pathname.startsWith('/admin')) {
      e.preventDefault()
      if (reducedMotion()) return void (location.href = url.href)
      cover(() => {
        try {
          sessionStorage.setItem(CURTAIN_KEY, '1')
        } catch {}
        location.href = url.href
      })
    }
  }
  document.addEventListener('click', onClick)

  // Back/forward cache: never come back to a covered page.
  const onShow = (e: PageTransitionEvent) => {
    if (e.persisted) {
      busy = false
      curtain.classList.remove('is-leaving', 'is-covered', 'is-entering')
    }
  }
  window.addEventListener('pageshow', onShow)
  cleanups.push(() => {
    document.removeEventListener('click', onClick)
    window.removeEventListener('pageshow', onShow)
  })
}

export function Motion() {
  const curtainRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText)
    const cleanups: (() => void)[] = []
    setupCurtain(curtainRef.current, cleanups)
    setupCursor(cursorRef.current, cleanups)
    setupLenis(cleanups)
    let started = false
    // Measure after the display fonts are in, so title lines split correctly.
    const start = () => {
      if (started) return
      started = true
      setupStack(cleanups)
      setupReveals(cleanups)
      ScrollTrigger.refresh()
    }
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(start)
    return () => {
      started = true
      cleanups.reverse().forEach((fn) => fn())
    }
  }, [])

  return (
    <>
      <div ref={curtainRef} className="curtain" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="curtain-line" />
        ))}
      </div>
      <div ref={cursorRef} className="cursor" aria-hidden="true" />
    </>
  )
}
