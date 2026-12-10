'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import type { Locale, UI } from '@/lib/i18n'
import { SoundButton } from './SoundButton'
import { SocialIcon } from './SocialIcon'

type NavLink = { href: string; label: string }
type Props = {
  locale: Locale
  t: UI
  logoUrl?: string | null
  links: NavLink[]
  /** Same page in the other language. */
  altHref: string
  /** Booking link (kept for callers; booking is one of the links). */
  bookingHref: string
  /** [platform, url] pairs shown at the foot of the mobile menu. */
  socials?: [string, string][]
}

export function Header({ locale, t, logoUrl, links, altHref, socials = [] }: Props) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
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

  // Mobile menu: a violet panel that wipes in from the right, then the
  // numbered links slide in from the left one by one, then its foot.
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    if (first.current) {
      first.current = false
      return
    }
    if (!window.matchMedia('(max-width: 860px)').matches) return
    const inners = nav.querySelectorAll('.nav-inner')
    const foot = nav.querySelector('.nav-foot')
    gsap.killTweensOf([nav, inners, foot])
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(nav, { clipPath: open ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)', visibility: open ? 'visible' : 'hidden' })
      gsap.set([inners, foot], { xPercent: 0, autoAlpha: 1 })
      return
    }
    if (open) {
      gsap
        .timeline()
        .set(nav, { visibility: 'visible' })
        .fromTo(nav, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power3.inOut' })
        .fromTo(inners, { xPercent: -40, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 }, 0.3)
        .fromTo(foot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0.55)
    } else {
      gsap
        .timeline()
        .to([inners, foot], { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0)
        .to(nav, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.5, ease: 'power3.inOut' }, 0.1)
        .set(nav, { visibility: 'hidden' })
        .set([inners, foot], { clearProps: 'all' })
    }
  }, [open])

  // Close the menu after a client-side page change.
  useEffect(() => setOpen(false), [pathname])

  const other = locale === 'es' ? 'en' : 'es'

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <a href={`/${locale}`} className="brand" aria-label="CHARO">
        {logoUrl ? <img src={logoUrl} alt="CHARO" /> : <span>CHARO</span>}
      </a>
      <nav ref={navRef} className="nav" aria-label="Main">
        {/* Phone menu only: a way back to the home from any page. */}
        <a href={`/${locale}`} className="nav-home" aria-current={pathname === `/${locale}` ? 'page' : undefined} onClick={() => setOpen(false)}>
          <span className="nav-inner">{t.home}</span>
        </a>
        {links.map(({ href, label }) => (
          <a key={href} href={href} aria-current={href === pathname ? 'page' : undefined} onClick={() => setOpen(false)}>
            <span className="nav-inner">{label}</span>
          </a>
        ))}
        <div className="nav-foot">
          <span className="nav-socials">
            {socials.map(([k, url]) => (
              <a key={k} href={url} target="_blank" rel="noopener noreferrer" aria-label={k}>
                <SocialIcon name={k} />
              </a>
            ))}
          </span>
          <a className="nav-lang" href={altHref} hrefLang={other}>
            <span className={locale === 'es' ? 'on' : ''}>ES</span>/<span className={locale === 'en' ? 'on' : ''}>EN</span>
          </a>
        </div>
      </nav>
      <div className="header-actions">
        <SoundButton onLabel={t.musicOn} offLabel={t.musicOff} />
        <a className="lang" href={altHref} hrefLang={other} aria-label={other === 'en' ? 'English' : 'Español'}>
          <span className={locale === 'es' ? 'on' : ''}>ES</span>/<span className={locale === 'en' ? 'on' : ''}>EN</span>
        </a>
        <button className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t.close : t.menu}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
