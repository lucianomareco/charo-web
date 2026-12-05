'use client'

import { useEffect, useState } from 'react'
import type { Locale, UI } from '@/lib/i18n'

type Props = { locale: Locale; t: UI; logoUrl?: string | null }

export function Header({ locale, t, logoUrl }: Props) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const links = Object.entries(t.nav) as [string, string][]
  const other = locale === 'es' ? 'en' : 'es'

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <a href={`/${locale}`} className="brand" aria-label="CHARO">
        {logoUrl ? <img src={logoUrl} alt="CHARO" /> : <span>CHARO</span>}
      </a>
      <nav className="nav" aria-label="Main">
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <a className="lang" href={`/${other}`} hrefLang={other} aria-label={other === 'en' ? 'English' : 'Español'}>
          <span className={locale === 'es' ? 'on' : ''}>ES</span>/<span className={locale === 'en' ? 'on' : ''}>EN</span>
        </a>
        <button className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t.close : t.menu}>
          <span />
          <span />
          <em className="burger-label">{open ? t.close : t.menu}</em>
        </button>
        {/* Mobile pill: booking shortcut on the right. */}
        <a className="pill-cta" href="#contact" onClick={() => setOpen(false)}>
          {t.nav.contact}
        </a>
      </div>
    </header>
  )
}
