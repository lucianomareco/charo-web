'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import type { Locale, UI } from '@/lib/i18n'
import { SoundButton } from './SoundButton'

type NavLink = { href: string; label: string }
type Props = {
  locale: Locale
  t: UI
  logoUrl?: string | null
  links: NavLink[]
  /** Same page in the other language. */
  altHref: string
  /** Booking shortcut in the mobile pill. */
  bookingHref: string
}

export function Header({ locale, t, logoUrl, links, altHref, bookingHref }: Props) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const langRef = useRef<HTMLAnchorElement>(null)
  const first = useRef(true)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) window.lenis?.stop()
    else if (!document.documentElement.classList.contains('intro-active')) window.lenis?.start()
  }, [open])

  // Mobile menu, in three overlapping waves (after productionportugal.com):
  // the curtain drops, the links rise through their masks, then the footer.
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    if (first.current) {
      first.current = false
      return
    }
    if (!window.matchMedia('(max-width: 860px)').matches) return
    const inners = nav.querySelectorAll('.nav-inner')
    const lang = langRef.current
    gsap.killTweensOf([nav, inners, lang])
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(nav, { clipPath: open ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', visibility: open ? 'visible' : 'hidden' })
      gsap.set([inners, lang], { yPercent: 0, autoAlpha: 1 })
      return
    }
    if (open) {
      gsap
        .timeline()
        .set(nav, { visibility: 'visible' })
        .fromTo(nav, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power3.inOut' })
        .fromTo(inners, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.3)
        .fromTo(lang, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0.6)
    } else {
      gsap
        .timeline()
        .to(lang, { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0)
        .to(inners, { yPercent: -110, duration: 0.4, ease: 'power3.in', stagger: 0.03 }, 0)
        .to(nav, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.55, ease: 'power3.inOut' }, 0.2)
        .set(nav, { visibility: 'hidden' })
        .set([inners, lang], { clearProps: 'all' })
    }
  }, [open])

  const other = locale === 'es' ? 'en' : 'es'

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <a href={`/${locale}`} className="brand" aria-label="CHARO">
        {logoUrl ? <img src={logoUrl} alt="CHARO" /> : <span>CHARO</span>}
      </a>
      <nav ref={navRef} className="nav" aria-label="Main">
        {links.map(({ href, label }) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            <span className="nav-inner">{label}</span>
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <SoundButton onLabel={t.musicOn} offLabel={t.musicOff} />
        <a ref={langRef} className="lang" href={altHref} hrefLang={other} aria-label={other === 'en' ? 'English' : 'Español'}>
          <span className={locale === 'es' ? 'on' : ''}>ES</span>/<span className={locale === 'en' ? 'on' : ''}>EN</span>
        </a>
        <button className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t.close : t.menu}>
          <span />
          <span />
          <em className="burger-label">{open ? t.close : t.menu}</em>
        </button>
        {/* Mobile pill: booking shortcut on the right. */}
        <a className="pill-cta" href={bookingHref} onClick={() => setOpen(false)}>
          {t.nav.booking}
        </a>
      </div>
    </header>
  )
}
