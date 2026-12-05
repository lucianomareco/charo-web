import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Bodoni_Moda, IBM_Plex_Mono, Montserrat } from 'next/font/google'
import React from 'react'
import { getContent, media } from '@/lib/content'
import { isLocale, locales } from '@/lib/i18n'
import '../styles.css'

const display = Bodoni_Moda({ subsets: ['latin'], variable: '--font-display', style: ['normal', 'italic'] })
const sans = Montserrat({ subsets: ['latin'], variable: '--font-sans', weight: ['300', '400', '500', '600'] })
const mono = IBM_Plex_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400'] })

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
  return (
    // The inline intro script adds classes to <html> before hydration.
    <html lang={locale} className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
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
