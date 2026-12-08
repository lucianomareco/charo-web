import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import localFont from 'next/font/local'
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
  const { site } = await getContent(locale)
  const palette = paletteVars(resolvePalette(site.palette))
  return (
    // The inline intro script adds classes to <html> before hydration.
    // The palette chosen in the admin arrives as CSS variables on <html>.
    <html lang={locale} className={nohemi.variable} style={palette as React.CSSProperties} suppressHydrationWarning>
      <body>
        {/* Arriving through the pink curtain (language switch / detail pages): keep it up until Motion reveals. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{sessionStorage.getItem('charo-curtain')==='1'&&document.documentElement.classList.add('curtain-enter')}catch(e){}`,
          }}
        />
        {children}
      </body>
    </html>
  )
}
