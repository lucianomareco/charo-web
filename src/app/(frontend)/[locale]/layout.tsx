import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import localFont from 'next/font/local'
import { INTRO_SEEN_KEY } from '@/lib/intro'
import React from 'react'
import { getContent, media } from '@/lib/content'
import { isLocale, locales } from '@/lib/i18n'
import { paletteVars, resolvePalette } from '@/lib/palette'
import '../styles.css'

// Nohemi by Rajesh Rajput: freeware for personal and commercial use (see fonts/nohemi/Nohemi-EULA.pdf).
// The files are the designer's own web fonts, used unmodified.
const nohemi = localFont({
  variable: '--font-sans',
  display: 'swap',
  // Next's computed metric fallback comes out at ~24% size for Nohemi (4000 upm),
  // which shows tiny text while loading; a plain system fallback is safer.
  adjustFontFallback: false,
  fallback: ['system-ui', 'sans-serif'],
  src: [
    { path: '../../fonts/nohemi/Nohemi-Light.woff2', weight: '300', style: 'normal' },
    { path: '../../fonts/nohemi/Nohemi-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/nohemi/Nohemi-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../../fonts/nohemi/Nohemi-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
})

// The page runs under the phone's status bar (viewport-fit=cover), so the
// header's dark shade covers that strip too; Safari 26 otherwise shows the page
// scrolling behind the clock. The theme colour paints the browser chrome.
export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: '#0b0710',
}

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { site } = await getContent(locale)
  const og = media(site.seo?.image)
  const title = site.seo?.title || 'CHARO · DJ'
  return {
    title,
    description: site.seo?.description || undefined,
    alternates: { languages: { es: '/es', en: '/en' } },
    openGraph: { title, description: site.seo?.description || undefined, images: og?.url ? [og.url] : undefined },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { site, home } = await getContent(locale)
  const intro = home.intro?.enabled !== false
  const palette = paletteVars(resolvePalette(site.palette))
  return (
    // The inline intro script adds classes to <html> before hydration.
    // The palette chosen in the admin arrives as CSS variables on <html>.
    <html lang={locale} className={nohemi.variable} style={palette as React.CSSProperties} suppressHydrationWarning>
      <body>
        {/* A solid black band behind the phone's status bar. Safari 26 colours
            that strip from a fixed element with a solid background at the top
            of the page; the header's fading shade does not count, so without
            this the page shows through there once scrolling starts. */}
        <div className="top-tint" aria-hidden="true" />
        {/* Runs once, before the first paint (pages then change without a reload):
            arriving through the pink curtain keeps it up until Motion reveals, and on
            the home page the intro either plays or is skipped if already seen.
            On a language switch React re-renders it and logs a dev-only notice. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var d=document.documentElement;sessionStorage.getItem('charo-curtain')==='1'&&d.classList.add('curtain-enter');${
            intro
              ? `/^\\/(es|en)\\/?$/.test(location.pathname)&&(localStorage.getItem('${INTRO_SEEN_KEY}')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches?(d.classList.add('intro-skip'),setTimeout(function(){d.classList.add('hero-ready')},2500)):d.classList.add('intro-active'))`
              : ''
          }}catch(e){}` }} />
        {children}
      </body>
    </html>
  )
}
