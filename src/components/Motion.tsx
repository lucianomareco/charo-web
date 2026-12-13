'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

// Page-wide motion, after productionportugal.com and guidosartoris.com:
// - smooth scroll (Lenis) on fine pointers,
// - the home screens (screen 2 slides over the pinned hero),
// - section titles wiped in line by line with the intro's cyan block, lists
//   sliding in from the right,
// - a pink curtain (5 bands) when jumping to a section or switching language,
// - a custom cursor on desktop.

const CURTAIN_KEY = 'charo-curtain'
const CURTAIN_MS = 840 // 0.6s per band + 4 × 0.06s stagger
// The wipe block takes the palette accent (see lib/palette.ts).
const WIPE = 'var(--c-accent)'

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

// Where a #hash link lands. Booking is the last screen and its text arrives
// with the scroll, so it goes to the very bottom, where everything is shown.
function hashTop(target: HTMLElement) {
  return target.id === 'booking' ? document.documentElement.scrollHeight : flowTop(target)
}

function jumpTo(y: number) {
  if (window.lenis) {
    // The page may have just grown: let Lenis re-measure its scroll limit.
    window.lenis.resize()
    window.lenis.scrollTo(y, { immediate: true, force: true })
  }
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

// Wraps each line of an element in a wipe: the cyan block grows over the
// line, then pulls away revealing it. Returns a paused timeline.
function makeWipe(el: HTMLElement, splits: SplitText[]) {
  const split = SplitText.create(el, { type: 'lines', linesClass: 'wipe-line' })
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
  gsap.set(
    pairs.map((p) => p.content),
    { autoAlpha: 0 },
  )
  const tl = gsap.timeline({ paused: true })
  pairs.forEach(({ content, mask }, i) => {
    const at = i * 0.07
    tl.fromTo(mask, { scaleX: 0, transformOrigin: 'right center' }, { scaleX: 1, duration: 0.42, ease: 'power3.inOut' }, at)
      .set(content, { autoAlpha: 1 }, at + 0.42)
      .set(mask, { transformOrigin: 'left center' }, at + 0.42)
      .to(mask, { scaleX: 0, duration: 0.38, ease: 'power3.out' }, at + 0.42)
  })
  return tl
}

// The big "Booking" word: its letters rise one by one out of a blur,
// from behind her cut-out, when the screen arrives.
function makeRise(el: HTMLElement, splits: SplitText[]) {
  const split = SplitText.create(el, { type: 'chars' })
  splits.push(split)
  return gsap.fromTo(
    split.chars,
    { yPercent: 70, autoAlpha: 0, filter: 'blur(14px)' },
    { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: 0.15, paused: true },
  )
}

// Home: the hero is sticky (CSS) so screen 2 slides over it while it dims;
// after that the screens scroll normally. Each screen's content plays once
// it is mostly in view.
function setupStage(cleanups: (() => void)[]) {
  const stage = document.querySelector<HTMLElement>('.stage')
  if (!stage) return
  const screens = Array.from(stage.querySelectorAll<HTMLElement>('.screen'))
  if (screens.length < 2 || reducedMotion()) return
  const html = document.documentElement
  html.classList.add('has-flow')

  // Held screens (CSS sticky inside a taller .screen-hold): the hold needs the
  // screen's own height, which grows past the view on short phones.
  const holds = Array.from(stage.querySelectorAll<HTMLElement>('.screen-hold'))
  const measure = () =>
    holds.forEach((h) => {
      const s = h.firstElementChild as HTMLElement | null
      if (s) h.style.setProperty('--h', `${s.offsetHeight}px`)
    })
  measure()
  const sizes = new ResizeObserver(() => {
    measure()
    ScrollTrigger.refresh()
  })
  holds.forEach((h) => h.firstElementChild && sizes.observe(h.firstElementChild))
  // Scroll positions are read from the hold, which (unlike a stuck sticky
  // screen) always sits where it is in the page.
  const anchorOf = (s: HTMLElement) => (s.parentElement?.classList.contains('screen-hold') ? s.parentElement : s)

  const dim = document.createElement('div')
  dim.className = 'stack-dim'
  dim.setAttribute('aria-hidden', 'true')
  screens[0].appendChild(dim)
  const fade = gsap.fromTo(
    dim,
    { opacity: 0 },
    { opacity: 0.6, ease: 'none', scrollTrigger: { trigger: anchorOf(screens[1]), start: 'top bottom', end: 'top top', scrub: true } },
  )

  const splits: SplitText[] = []
  const triggers = screens.map((s, i) => {
    const anchor = anchorOf(s)
    const st = s.querySelector<HTMLElement>('.screen-statement')
    const wipe = st ? makeWipe(st, splits) : null
    const word = s.querySelector<HTMLElement>('.booking-word')
    const scrubbed = s.classList.contains('screen-booking')
    const rise = word && !scrubbed ? makeRise(word, splits) : null
    const arrive = () => {
      s.classList.add('is-active')
      wipe?.play()
      rise?.play()
    }
    if (!i) {
      arrive()
      return null
    }
    // Booking, the last screen: the word rises with the scroll while the
    // screen comes into view (from its first pixels to filling the view),
    // then the screen holds still while the text slides in from the left, and
    // stays; scrolling back up plays it all out the same way.
    if (scrubbed) {
      const blocks = s.querySelectorAll('.screen-body > *')
      const chars = word ? SplitText.create(word, { type: 'chars' }) : null
      if (chars) splits.push(chars)
      // The screen holds still (sticky) for the hold's extra height.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: anchor, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      })
      tl.from(blocks, { xPercent: -30, autoAlpha: 0, ease: 'power2.out', stagger: 0.12, duration: 0.8 }, 0)
      // The last stretch of the hold keeps everything still.
      tl.to({}, { duration: 0.5 })
      const rise = chars
        ? gsap.from(chars.chars, {
            yPercent: 70,
            autoAlpha: 0,
            filter: 'blur(14px)',
            ease: 'power2.out',
            stagger: 0.08,
            scrollTrigger: { trigger: anchor, start: 'top 90%', end: 'top top', scrub: 0.6 },
          })
        : null
      cleanups.push(() => {
        tl.scrollTrigger?.kill()
        tl.kill()
        rise?.scrollTrigger?.kill()
        rise?.kill()
        gsap.set(blocks, { clearProps: 'all' })
      })
      return null
    }
    // Screen 2 follows the scroll. Going down, as soon as it fills the view its
    // three blocks slide out left with the scroll (no still stretch), then it moves on; going
    // back up they return the same way. Scrolling up past its start, the content
    // plays out, and plays in again on the way back down.
    if (s.classList.contains('screen-charo')) {
      const blocks = s.querySelectorAll('.charo-top, .charo-platforms, .charo-bottom')
      const exit = gsap.to(blocks, { xPercent: -30, autoAlpha: 0, ease: 'none', stagger: 0.1, duration: 1, paused: true })
      // Going down the exit follows the scroll while the screen is pinned.
      // Coming back up, the text comes back in with the scroll from the moment
      // the screen starts to show again (while the next screen slides off it),
      // so it is fully back by the time the screen fills the view.
      let returning = false
      // Desktop: a short still stretch (first 40% of a longer pin) before the
      // text starts to leave. Phones: no still stretch.
      const desktop = window.matchMedia('(min-width: 768px)').matches
      const hold = desktop ? 0.4 : 0
      // The screen holds still (sticky) from when its bottom reaches the bottom
      // of the view until the hold runs out.
      const pin = ScrollTrigger.create({
        trigger: anchor,
        start: () => `top ${Math.min(0, window.innerHeight - s.offsetHeight)}px`,
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (returning && self.direction === 1) returning = false
          const progress = Math.max(0, (self.progress - hold) / (1 - hold))
          if (!returning) gsap.to(exit, { progress, duration: 0.6, ease: 'power3.out', overwrite: true })
        },
        onLeaveBack: () => {
          returning = false
        },
      })
      const after = s.closest('.stack-pair')?.nextElementSibling || s.nextElementSibling
      // 0 when the next screen's top is at the bottom of the view (screen 2 fully
      // seen), 1 when it reaches the top (screen 2 gone).
      const gone = after
        ? ScrollTrigger.create({
            trigger: after,
            start: 'top bottom',
            end: 'top top',
            onLeave: () => {
              returning = true
            },
            onUpdate: (self) => {
              if (returning) gsap.to(exit, { progress: self.progress, duration: 0.6, ease: 'power3.out', overwrite: true })
            },
          })
        : null
      cleanups.push(() => {
        pin.kill()
        gone?.kill()
        exit.kill()
        gsap.set(blocks, { clearProps: 'all' })
      })
      return ScrollTrigger.create({
        trigger: anchor,
        start: 'top 55%',
        onEnter: () => {
          wipe?.timeScale(1)
          arrive()
        },
        onLeaveBack: () => {
          s.classList.remove('is-active')
          wipe?.timeScale(1.8).reverse()
        },
      })
    }
    return ScrollTrigger.create({ trigger: s, start: 'top 70%', once: true, onEnter: arrive })
  })

  cleanups.push(() => {
    triggers.forEach((t) => t?.kill())
    fade.scrollTrigger?.kill()
    fade.kill()
    splits.forEach((sp) => sp.revert())
    dim.remove()
    sizes.disconnect()
    holds.forEach((h) => h.style.removeProperty('--h'))
    screens.forEach((s) => s.classList.remove('is-active'))
    html.classList.remove('has-flow')
  })
}

function setupReveals(cleanups: (() => void)[]) {
  if (reducedMotion()) return
  const titles = Array.from(document.querySelectorAll<HTMLElement>('main .section-title'))
  const splits: SplitText[] = []

  titles.forEach((title) => {
    const tl = makeWipe(title, splits)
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

function setupCurtain(curtain: HTMLDivElement | null, cleanups: (() => void)[], go: (href: string) => void) {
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
      if (reducedMotion()) return jumpTo(hashTop(target))
      cover(() => {
        jumpTo(hashTop(target))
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

    // Language switch (and any other same-site page link). Pages change without
    // a reload so the set keeps playing (lib/music); files and the admin load normally.
    const url = new URL(link.href, location.href)
    const page =
      url.origin === location.origin &&
      url.pathname !== location.pathname &&
      !url.pathname.startsWith('/admin') &&
      !url.pathname.startsWith('/api') &&
      !/\.[a-z0-9]+$/i.test(url.pathname)
    if (page) {
      e.preventDefault()
      const href = url.pathname + url.search + url.hash
      if (reducedMotion()) return go(href)
      cover(() => {
        try {
          sessionStorage.setItem(CURTAIN_KEY, '1')
        } catch {}
        // Each page mounts its own curtain; this class keeps the new one
        // covering from its very first paint, until it reveals itself.
        html.classList.add('curtain-enter')
        go(href)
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
  const router = useRouter()

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText)
    const cleanups: (() => void)[] = []
    setupCurtain(curtainRef.current, cleanups, (href) => {
      // A page change without reload: the new page starts at the top (see start()).
      ;(window as unknown as { __charoNavTop?: boolean }).__charoNavTop = true
      router.push(href)
    })
    setupCursor(cursorRef.current, cleanups)
    setupLenis(cleanups)
    let started = false
    // Measure after the display fonts are in, so title lines split correctly.
    const start = () => {
      if (started) return
      started = true
      setupStage(cleanups)
      setupReveals(cleanups)
      ScrollTrigger.refresh()
      // Arriving with a #hash (e.g. /es#booking from a detail page).
      const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null
      const w = window as unknown as { __charoNavTop?: boolean }
      if (target) requestAnimationFrame(() => jumpTo(hashTop(target)))
      else if (w.__charoNavTop) requestAnimationFrame(() => jumpTo(0))
      w.__charoNavTop = false
    }
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(start)
    return () => {
      started = true
      cleanups.reverse().forEach((fn) => fn())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
