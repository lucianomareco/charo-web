import type { Locale } from './i18n'

// Detail pages hanging off the home screens, with a slug per language.
export const pageKeys = ['bio', 'zodiac', 'gallery'] as const
export type PageKey = (typeof pageKeys)[number]

const slugs: Record<Locale, Record<PageKey, string>> = {
  es: { bio: 'bio', zodiac: 'zodiac', gallery: 'galeria' },
  en: { bio: 'bio', zodiac: 'zodiac', gallery: 'gallery' },
}

export const slugOf = (locale: Locale, key: PageKey) => slugs[locale][key]

export const pageHref = (locale: Locale, key: PageKey) => `/${locale}/${slugs[locale][key]}`

export const keyFromSlug = (locale: Locale, slug: string): PageKey | null =>
  pageKeys.find((k) => slugs[locale][k] === slug) || null

// The career page was folded into the bio; its old addresses land on that part of the bio.
export const CAREER_ANCHOR = 'trayectoria'
export const careerHref = (locale: Locale) => `/${locale}/${slugs[locale].bio}#${CAREER_ANCHOR}`
export const oldCareerSlugs: Record<Locale, string> = { es: 'trayectoria', en: 'career' }
